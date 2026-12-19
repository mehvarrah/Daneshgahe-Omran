import type {
  BoltDisassemblyOffsets,
  ConnectionCategoryDef,
  ConnectionCategoryId,
  ExplodeStages,
  SteelConnectionDef,
} from './types';

export const CONNECTION_CATEGORIES: ConnectionCategoryDef[] = [
  {
    id: 'moment',
    titleFa: 'الف) اتصالات خمشی تیر به ستون',
    titleEn: 'A) Beam-to-Column Moment Connections',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
  },
  {
    id: 'shear',
    titleFa: 'ب) اتصالات ساده و برشی',
    titleEn: 'B) Simple & Shear Connections',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
  },
  {
    id: 'bracing',
    titleFa: 'ج) اتصالات مهاربندی',
    titleEn: 'C) Bracing & Gusset Connections',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
  },
  {
    id: 'splice',
    titleFa: 'د) اتصالات وصله‌ای تیر و ستون',
    titleEn: 'D) Beam & Column Splices',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60',
  },
  {
    id: 'base',
    titleFa: 'هـ) صفحه ستون و اتصال به پی',
    titleEn: 'E) Column Base & Foundation',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700',
  },
];

export const STEEL_CONNECTIONS_CATALOG: SteelConnectionDef[] = [
  // =========================================================================
  // A. MOMENT CONNECTIONS (7 — including AISC 358 RBS Dogbone)
  // =========================================================================
  {
    id: 'extended-end-plate',
    cat: 'moment',
    codeRef: 'AISC 358 Ch. 6 (4E)',
    nameFa: 'اتصال گیردار با ورق انتهایی گسترده (4E)',
    nameEn: 'Extended End-Plate Moment Connection (4E)',
    steps: [
      {
        titleFa: 'نمایش تیر و ستون به‌صورت جداگانه',
        titleEn: 'Steel Column & Beam Ready for Fabrication',
        descFa: 'ستون و تیر فولادی (مقطع I نوردشده با انحنای k-zone واقعی) پیش از نصب قطعات اتصال و آماده برای مونتاژ مشاهده می‌شوند.',
        descEn: 'Wide-flange rolled W-shape column and beam with realistic k-zone root fillets prior to connection assembly.',
      },
      {
        titleFa: 'نزدیک شدن ورق انتهایی به انتهای تیر',
        titleEn: 'Positioning Extended End Plate at Beam End',
        descFa: 'ورق انتهایی گسترده (Extended End Plate) که ارتفاع آن از بال‌های تیر فراتر می‌رود، به انتهای تیر نزدیک و تراز می‌شود.',
        descEn: 'The extended end plate projecting beyond top and bottom beam flanges is aligned to the beam end.',
      },
      {
        titleFa: 'نمایش جوش کارخانه‌ای ورق انتهایی به تیر',
        titleEn: 'Shop CJP Flange & Fillet Web Welds',
        descFa: 'بال‌های تیر با جوش شیاری نفوذ کامل (CJP) و جان تیر با جوش گوشه دوطرفه در کارخانه به ورق انتهایی متصل می‌شوند.',
        descEn: 'Beam flanges receive full-penetration CJP groove welds and the web receives double-sided fillet welds in the shop.',
      },
      {
        titleFa: 'نزدیک شدن مجموعه تیر و ورق به ستون',
        titleEn: 'Erecting Prefabricated Beam Assembly to Column',
        descFa: 'مجموعه پیش‌ساخته تیر و ورق انتهایی در کارگاه به بال ستون نزدیک می‌شود تا در تراز طراحی قرار گیرد.',
        descEn: 'The shop-welded beam and end-plate subassembly is lifted and positioned flush against the column flange.',
      },
      {
        titleFa: 'نمایش سوراخ‌های پیچ و هم‌راستایی آن‌ها',
        titleEn: 'Bolt Hole Alignment Check',
        descFa: 'سوراخ‌های ایجادشده روی ورق انتهایی و بال ستون کاملاً هم‌محور و آماده جای‌گذاری پیچ‌ها هستند.',
        descEn: 'Drilled bolt holes on the extended end plate and column flange align concentrically for field bolting.',
      },
      {
        titleFa: 'قرارگیری پیچ‌ها و مهره‌های پرمقاومت',
        titleEn: 'Installing & Pretensioning High-Strength Bolts',
        descFa: 'پیچ‌های پرمقاومت (ASTM F3125 A490/A325) همراه با واشر سخت‌شده و مهره سنگین نصب و پیش‌تنیده می‌شوند.',
        descEn: 'Eight ASTM F3125 A490/A325 high-strength bolts with hardened washers and heavy hex nuts are pretensioned.',
      },
      {
        titleFa: 'نمایش اتصال خمشی کامل‌شده',
        titleEn: 'Completed Rigid Moment Connection',
        descFa: 'اتصال خمشی گیردار بدون نیاز به جوشکاری کارگاهی کامل شده و صلبیت خمشی بالایی فراهم می‌کند.',
        descEn: 'Field-bolted rigid moment joint completed with zero field welding and high rotational stiffness.',
      },
      {
        titleFa: 'مسیر انتقال نیرو و عملکرد سازه‌ای',
        titleEn: 'Moment Force-Couple & Shear Load Path',
        descFa: 'لنگر خمشی تیر به زوج نیروی کششی (بال بالا) و فشاری (بال پایین) تبدیل شده و از طریق ورق انتهایی و پیچ‌ها به ستون منتقل می‌شود.',
        descEn: 'Beam bending moment resolves into a flange tension/compression force couple transferred through the end plate and tension bolts.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های مجاور بال کششی تحت کشش مستقیم و اثر اهرمی (Prying Action) قرار می‌گیرند. پیچ‌های ناحیه فشاری در انتقال برش مشارکت دارند.',
      boltsEn: 'Tension-flange bolts resist direct tension plus prying action; compression-zone bolts assist in transferring vertical shear.',
      platesFa: 'ورق انتهایی در ناحیه کششی تحت خمش دوطرفه است و ضخامت آن باید برای جلوگیری از تسلیم زودرس و اثر اهرمی کافی باشد.',
      platesEn: 'The end plate undergoes two-way plate bending in the tension region; adequate thickness controls yield-line formation and prying.',
      weldsFa: 'جوش‌های CJP بال تیر به ورق انتهایی تمام ظرفیت کششی/فشاری بال را منتقل می‌کنند و کیفیت آن‌ها در رفتار لرزه‌ای حیاتی است.',
      weldsEn: 'Shop CJP flange welds transfer full flange capacity and require ultrasonic testing (UT) in seismic applications.',
    },
    guide: {
      componentsFa: 'ستون (W-Shape)، تیر (W-Shape)، ورق انتهایی گسترده، جوش‌های کارخانه‌ای (CJP در بال و Fillet در جان) و ۸ عدد پیچ پرمقاومت پیش‌تنیده.',
      componentsEn: 'W-shape column and beam, extended end plate, shop CJP flange and fillet web welds, and 8 pretensioned high-strength bolts.',
      applicationFa: 'قاب‌های خمشی فولادی برای انتقال هم‌زمان لنگر خمشی و نیروی برشی؛ از پیش تأییدشده در AISC 358 فصل ۶ برای IMF و SMF.',
      applicationEn: 'Steel moment frames transferring simultaneous moment and shear; prequalified in AISC 358 Chapter 6 for IMF and SMF.',
      seismicFa: 'در قاب خمشی معمولی (OMF) شکل‌پذیری محدود است؛ در قاب متوسط (IMF) چرخش ۰.۰۲ رادیان و در قاب ویژه (SMF) حداقل ۰.۰۴ رادیان با تشکیل مفصل پلاستیک در تیر الزامی است.',
      seismicEn: 'SMF systems require 0.04 rad interstory drift capacity (0.02 rad for IMF) with plastic hinging forced into the beam away from the end plate.',
      loadPathFa: 'لنگر M به زوج نیرو T=C=M/d تبدیل می‌شود. کشش T از جوش بال به ورق انتهایی و سپس به ۴ پیچ کششی و بال ستون می‌رود؛ فشار C از تماس ورق با بال ستون منتقل می‌شود.',
      loadPathEn: 'Moment resolves to T=C=M/d; tension passes via flange weld → end plate → 4 tension bolts → column flange; compression transfers by bearing.',
      prosConsFa: 'مزایا: حذف جوشکاری کارگاهی، سرعت نصب بالا، کنترل کیفیت عالی در کارخانه. محدودیت‌ها: حساسیت به تلرانس طول تیر و نیاز به کنترل اثر اهرمی.',
      prosConsEn: 'Pros: No field welding, rapid erection, shop-controlled weld quality. Cons: Tight beam-length tolerances and prying checks.',
      comparisonFa: 'نسبت به اتصال جوشی مستقیم (WUF-W) اجرای کارگاهی بسیار سریع‌تر و مطمئن‌تر دارد اما به ورق ضخیم‌تر و پیچ‌های پرمقاومت نیاز دارد.',
      comparisonEn: 'Faster and more reliable in the field than WUF-W, at the cost of thicker end plates and high-strength bolts.',
      executionFa: 'تمامی جوش‌ها در کارخانه با تست غیرمخرب (UT/MT) انجام شده و پیچ‌ها طبق AISC 360 بخش J3 پیش‌تنیده می‌شوند.',
      executionEn: 'Perform UT/MT inspection on shop CJP welds and pretension bolts per AISC 360 Section J3.',
      mistakesFa: 'استفاده از ورق انتهایی نازک بدون کنترل اثر اهرمی، نادیده گرفتن خمش موضعی بال ستون و عدم پیش‌تنیدگی کامل پیچ‌ها.',
      mistakesEn: 'Undersized end plate causing excessive prying, neglecting column flange local bending, or omitting full pretension.',
    },
  },
  {
    id: 'extended-end-plate-4-8',
    cat: 'moment',
    codeRef: 'AISC 358 (4E / 8ES)',
    hasVariantToggle: true,
    nameFa: 'اتصال ورق انتهایی ۴ پیچه و ۸ پیچه سخت‌شده',
    nameEn: '4-Bolt (4E) vs. 8-Bolt Stiffened (8ES) End-Plate',
    steps: [
      {
        titleFa: 'تیر و ستون پایه',
        titleEn: 'Heavy Column & Deep Beam Preparation',
        descFa: 'ستون و تیر سنگین فولادی برای مقایسه آرایش ۴ پیچه (4E) و ۸ پیچه سخت‌شده (8ES) آماده می‌شوند.',
        descEn: 'Heavy column and beam sections staged to compare 4-bolt unstiffened (4E) and 8-bolt stiffened (8ES) configurations.',
      },
      {
        titleFa: 'نصب ورق انتهایی گسترده',
        titleEn: 'Fitting Extended End Plate',
        descFa: 'ورق انتهایی گسترده در انتهای تیر قرار می‌گیرد. از دکمه بالای صفحه می‌توانید بین ۴ پیچه و ۸ پیچه سخت‌شده جابه‌جا شوید.',
        descEn: 'Extended end plate aligned to beam end; toggle between 4E and 8ES above without losing your view or explode state.',
      },
      {
        titleFa: 'سخت‌کننده‌های مثلثی بال (در مدل 8ES)',
        titleEn: 'Triangular Flange Stiffeners (8ES)',
        descFa: 'در آرایش ۸ پیچه (8ES)، ورق‌های سخت‌کننده مثلثی در امتداد جان تیر روی بخش گسترده ورق انتهایی قرار می‌گیرند تا خمش ورق را مهار کنند.',
        descEn: 'In the 8ES configuration, triangular stiffeners aligned with the beam web restrain end-plate bending beyond the flanges.',
      },
      {
        titleFa: 'جوشکاری کارخانه‌ای ورق و سخت‌کننده‌ها',
        titleEn: 'Shop Welding Plate & Stiffeners',
        descFa: 'بال‌های تیر، جان و سخت‌کننده‌ها با جوش‌های نفوذی و گوشه به ورق انتهایی متصل می‌شوند.',
        descEn: 'Beam flanges, web, and triangular stiffeners are shop-welded to the end plate.',
      },
      {
        titleFa: 'تراز کردن با بال ستون',
        titleEn: 'Aligning Bolt Holes to Column Flange',
        descFa: 'مجموعه تیر به ستون نزدیک شده و سوراخ‌های پیچ هم‌راستا می‌شوند.',
        descEn: 'Beam assembly aligns against the column flange with concentric bolt hole groups.',
      },
      {
        titleFa: 'نصب پیچ‌های پرمقاومت (۸ یا ۱۶ عدد)',
        titleEn: 'Installing 8 or 16 High-Strength Bolts',
        descFa: 'پیچ‌های پرمقاومت در اطراف بال‌های بالا و پایین نصب و پیش‌تنیده می‌شوند.',
        descEn: 'High-strength bolts (8 for 4E, 16 for 8ES) are installed and pretensioned around both flanges.',
      },
      {
        titleFa: 'اتصال کامل‌شده',
        titleEn: 'Completed 4E / 8ES Moment Joint',
        descFa: 'اتصال خمشی آماده بهره‌برداری برای بارهای خمشی و لرزه‌ای سنگین است.',
        descEn: 'High-capacity bolted moment connection ready for gravity and seismic demands.',
      },
      {
        titleFa: 'مسیر انتقال نیرو و نقش سخت‌کننده',
        titleEn: 'Load Path & Stiffener Contribution',
        descFa: 'سخت‌کننده مثلثی در مدل 8ES نیروی کششی را بین دو ردیف پیچ بیرونی توزیع کرده و اثر اهرمی را به شدت کاهش می‌دهد.',
        descEn: 'The 8ES triangular stiffener engages both outer bolt rows uniformly and shifts the plastic hinge beyond the stiffener toe.',
      },
    ],
    behavior: {
      boltsFa: 'در 8ES هشت پیچ در ناحیه کششی ظرفیت خمشی بسیار بالاتری نسبت به 4E ایجاد می‌کنند.',
      boltsEn: 'Eight tension bolts in 8ES nearly double moment transfer capacity compared to 4E for deep beams.',
      platesFa: 'سخت‌کننده‌های مثلثی مانع از خمش بیش‌ازحد بخش گسترده ورق انتهایی شده و رفتار ورق را صلب‌تر می‌کنند.',
      platesEn: 'Triangular stiffeners dramatically stiffen the extended plate projection and reduce required plate thickness.',
      weldsFa: 'جوش سخت‌کننده به بال تیر و ورق انتهایی باید پیوسته و بدون تمرکز تنش در نوک سخت‌کننده اجرا شود.',
      weldsEn: 'Stiffener-to-flange and stiffener-to-plate welds require smooth toe transitions to prevent fatigue/fracture.',
    },
    guide: {
      componentsFa: 'ستون، تیر، ورق انتهایی گسترده، سخت‌کننده‌های مثلثی (در 8ES)، جوش‌های کارخانه‌ای و ۸ یا ۱۶ عدد پیچ پرمقاومت.',
      componentsEn: 'Column, beam, extended end plate, triangular stiffeners (8ES), shop welds, and 8 or 16 pretensioned bolts.',
      applicationFa: 'مقایسه مستقیم ظرفیت خمشی؛ 4E برای تیرهای متوسط و 8ES برای تیرهای عمیق و لنگرهای بسیار بالا (AISC 358 فصل ۶).',
      applicationEn: 'Direct capacity comparison: 4E for medium beams, 8ES for deep beams and heavy seismic moments (AISC 358 Ch. 6).',
      seismicFa: 'در قاب‌های SMF سخت‌کننده‌ها کمک می‌کنند مفصل پلاستیک پس از نوک سخت‌کننده درون تیر شکل بگیرد.',
      seismicEn: 'In SMFs, stiffeners shift plastic hinge formation safely away from the column face past the stiffener toe.',
      loadPathFa: 'لنگر خمشی به زوج نیروی بزرگ در بال‌ها تبدیل شده و از طریق بال و سخت‌کننده‌ها به پیچ‌های کششی و بال ستون منتقل می‌شود.',
      loadPathEn: 'Flange tension splits through the flange and stiffener into the 8 tension bolts and column flange.',
      prosConsFa: 'مزایا: ظرفیت خمشی بسیار بالا بدون جوش کارگاهی. محدودیت‌ها: در 8ES نیاز به ستون با بال پهن‌تر و هزینه ساخت بیشتر است.',
      prosConsEn: 'Pros: Very high field-bolted moment capacity. Cons: 8ES requires wider column flanges and added shop fabrication.',
      comparisonFa: 'نسبت به 4E، مدل 8ES برای تیرهای عمیق‌تر کاربرد دارد و به دلیل سخت‌کننده، ضخامت ورق انتهایی بهینه‌تری دارد.',
      comparisonEn: 'Compared to 4E, 8ES handles much deeper beams with thinner end plates thanks to stiffener action.',
      executionFa: 'تراش و جوشکاری دقیق نوک سخت‌کننده روی بال تیر برای جلوگیری از ترک خستگی ضروری است.',
      executionEn: 'Careful welding and grinding at the stiffener-to-beam flange toe avoids stress risers.',
      mistakesFa: 'حذف سخت‌کننده در آرایش ۸ پیچه یا عدم رعایت فاصله حداقل بین پیچ‌ها برای آچارخور.',
      mistakesEn: 'Omitting stiffeners in an 8-bolt layout or violating wrench clearance spacing around bolts.',
    },
  },
  {
    id: 'rbs-dogbone',
    cat: 'moment',
    codeRef: 'AISC 358 Ch. 5 (RBS)',
    nameFa: 'اتصال خمشی با مقطع کاهش‌یافته (RBS / Dogbone)',
    nameEn: 'Reduced Beam Section Moment Connection (RBS Dogbone)',
    steps: [
      {
        titleFa: 'ستون و تیر با برش قوسی بال (فیوز لرزه‌ای)',
        titleEn: 'Column & Beam with Radiused RBS Flange Cutouts',
        descFa: 'در فاصله طراحی‌شده از بر ستون، بخشی از عرض بال‌های بالا و پایین تیر با قوس دایره‌ای برش می‌خورد تا مفصل پلاستیک کنترل‌شده تشکیل شود.',
        descEn: 'Circular-arc flange cutouts are machined at a prescribed offset from the column face to create a ductile seismic fuse.',
      },
      {
        titleFa: 'نصب ورق‌های پیوستگی و ورق برشی جان',
        titleEn: 'Column Continuity Plates & Web Shear Tab',
        descFa: 'ورق‌های پیوستگی درون ستون هم‌تراز با بال‌های تیر و ورق برشی جان روی بال ستون در کارخانه نصب می‌شوند.',
        descEn: 'Column continuity plates and the erection web shear tab are shop-welded to the column.',
      },
      {
        titleFa: 'تراز کردن تیر و بستن پیچ‌های مونتاژ',
        titleEn: 'Beam Erection & Shear Tab Erection Bolts',
        descFa: 'تیر RBS کنار ورق برشی تراز شده و با پیچ‌های مونتاژ موقت در موقعیت دقیق نگه داشته می‌شود.',
        descEn: 'The RBS beam aligns against the shear tab and is held in place with temporary erection bolts.',
      },
      {
        titleFa: 'اجرای جوش‌های نفوذ کامل CJP بال و جان',
        titleEn: 'Demand-Critical CJP Flange & Web Welds',
        descFa: 'بال‌ها و جان تیر با جوش CJP (الکترود با چقرمگی بالا) به بال ستون جوش داده می‌شوند.',
        descEn: 'Beam flanges and web receive demand-critical CJP welds to the column flange.',
      },
      {
        titleFa: 'اتصال لرزه‌ای RBS تکمیل‌شده',
        titleEn: 'Completed AISC 358 RBS Seismic Connection',
        descFa: 'اتصال ویژه قاب خمشی RBS آماده است؛ کاهش عرض بال‌ها تنش روی جوش ستون را محدود می‌کند.',
        descEn: 'Completed SMF connection protecting the CJP column-face welds via intentional flange reduction.',
      },
      {
        titleFa: 'تشکیل مفصل پلاستیک دور از بر ستون',
        titleEn: 'Protected Plastic Hinge Force Flow',
        descFa: 'در زلزله شدید، ناحیه کاهش‌یافته (فیوز) تسلیم شده و انرژی را جذب می‌کند و از شکست ترد جوش بال ستون جلوگیری می‌نماید.',
        descEn: 'Under severe seismic sway, yielding concentrates safely inside the RBS cutout rather than at the column weld.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های ورق برشی صرفاً برای نصب کارگاهی هستند و انتقال برش نهایی با جوش جان تکمیل می‌شود.',
      boltsEn: 'Shear tab bolts serve for erection while the CJP web weld carries seismic shear and web moment.',
      platesFa: 'ورق‌های پیوستگی ستون از خمش موضعی بال ستون و تغییرشکل چشمه اتصال تحت لنگر بیشینه RBS محافظت می‌کنند.',
      platesEn: 'Continuity plates prevent local column flange bending under probable maximum RBS moment.',
      weldsFa: 'کاهش عرض بال‌ها (حداکثر ۵۰٪) تقاضای کششی روی جوش CJP ستون را محدود کرده و چرخش بالای ۰.۰۴ رادیان را ممکن می‌سازد.',
      weldsEn: 'Up to 50% flange width reduction caps demand on the CJP weld, enabling > 0.04 rad ductile drift.',
    },
    guide: {
      componentsFa: 'ستون، تیر با برش قوسی RBS در بال‌های بالا و پایین، ورق‌های پیوستگی ستون، ورق برشی جان، پیچ‌های مونتاژ و جوش‌های CJP.',
      componentsEn: 'Column, beam with radiused top/bottom flange cutouts, continuity plates, shear tab, erection bolts, and CJP welds.',
      applicationFa: 'پرکاربردترین اتصال قاب خمشی ویژه (SMF) در ایران و آمریکا طبق AISC 358 فصل ۵ و مبحث دهم.',
      applicationEn: 'The most widely used prequalified SMF seismic connection per AISC 358 Chapter 5.',
      seismicFa: 'ناحیه RBS به‌عنوان «ناحیه محافظت‌شده» (Protected Zone) معرفی می‌شود؛ هیچ‌گونه جوش، گل‌میخ یا سوراخ‌کاری در آن مجاز نیست.',
      seismicEn: 'The RBS region is a strict Protected Zone under AISC 341—no welds, studs, or attachments are permitted there.',
      loadPathFa: 'لنگر خمشی در ناحیه RBS محدود به M_pr شده، به جوش‌های CJP ستون منتقل و از طریق ورق‌های پیوستگی در چشمه اتصال پخش می‌شود.',
      loadPathEn: 'Beam moment caps at M_pr inside the RBS fuse, transferring safely through CJP welds and continuity plates.',
      prosConsFa: 'مزایا: شکل‌پذیری فوق‌العاده، کاهش تقاضای چشمه اتصال و ورق پیوستگی. محدودیت‌ها: کاهش جزئی سختی الاستیک قاب (حدود ۵ تا ۷ درصد) و نیاز به برش CNC/سنگ‌زنی دقیق.',
      prosConsEn: 'Pros: Exceptional ductility and lower column/panel-zone demand. Cons: ~5–7% elastic stiffness reduction and strict surface grinding.',
      comparisonFa: 'نسبت به WUF-W ایمنی بسیار بیشتری در برابر شکست ترد جوش بال دارد و در تیرهای عمیق اقتصادی‌تر است.',
      comparisonEn: 'Significantly reduces brittle flange-weld fracture risk compared to WUF-W, especially on deep beams.',
      executionFa: 'زبری سطح برش قوسی باید به ۱۰۰۰ میکروینچ یا بهتر سنگ‌زنی شود تا هیچ شیار عرضی باقی نماند.',
      executionEn: 'Cutout surfaces must be ground longitudinally to <= 1000 micro-inch roughness with zero nicks.',
      mistakesFa: 'جوش دادن گل‌میخ برشی یا شاسی نما داخل ناحیه محافظت‌شده RBS یا اجرای برش گوشه‌دار به جای قوس نرم.',
      mistakesEn: 'Attaching deck studs/clips inside the RBS protected zone or cutting sharp corners instead of smooth arcs.',
    },
  },
  {
    id: 'flange-plate',
    cat: 'moment',
    codeRef: 'AISC 358 Ch. 7 (BFP)',
    nameFa: 'اتصال با ورق‌های بال و جان (BFP)',
    nameEn: 'Bolted Flange Plate Moment Connection (BFP)',
    steps: [
      {
        titleFa: 'ستون و تیر در وضعیت اولیه',
        titleEn: 'Column & Beam with Standard Setback',
        descFa: 'ستون و تیر با فاصله اجرایی مناسب (Setback) آماده نصب ورق‌های اتصال هستند.',
        descEn: 'Column and beam positioned with erection setback prior to flange plate installation.',
      },
      {
        titleFa: 'نصب ورق‌های بال و ورق برشی جان روی ستون',
        titleEn: 'Shop Positioning Flange Plates & Shear Tab',
        descFa: 'ورق‌های بال بالا و پایین و ورق برشی جان در کارخانه روی بال ستون قرار می‌گیرند.',
        descEn: 'Top/bottom flange plates and web shear tab are aligned on the column flange in the shop.',
      },
      {
        titleFa: 'جوشکاری CJP ورق‌های بال به ستون',
        titleEn: 'Shop CJP Flange-Plate & Shear-Tab Welds',
        descFa: 'ورق‌های بال با جوش شیاری نفوذ کامل (CJP) و ورق جان با جوش گوشه دوطرفه به ستون جوش می‌شوند.',
        descEn: 'Flange plates receive shop CJP welds and the shear tab receives double-sided fillet welds.',
      },
      {
        titleFa: 'جاگذاری تیر بین ورق‌های بال',
        titleEn: 'Inserting Beam Between Flange Plates',
        descFa: 'تیر در کارگاه بین ورق‌های بال بالا و پایین و در کنار ورق برشی جان قرار می‌گیرد.',
        descEn: 'Beam slides in the field between the top and bottom shop-welded flange plates.',
      },
      {
        titleFa: 'هم‌راستایی سوراخ‌های پیچ',
        titleEn: 'Aligning Flange & Web Bolt Holes',
        descFa: 'سوراخ‌های روی بال‌ها و جان تیر با ورق‌های اتصال تراز می‌شوند.',
        descEn: 'Flange and web holes align with the plates for high-strength bolting.',
      },
      {
        titleFa: 'نصب پیچ‌های برشی بال و جان',
        titleEn: 'Installing Flange & Web Shear Bolts',
        descFa: 'پیچ‌های پرمقاومت بال‌ها (انتقال لنگر) و جان (انتقال برش) نصب و سفت می‌شوند.',
        descEn: 'High-strength bolts connect both flanges and web with zero field welding.',
      },
      {
        titleFa: 'اتصال BFP کامل‌شده',
        titleEn: 'Completed BFP Moment Joint',
        descFa: 'اتصال پیچی-جوشی BFP بدون جوشکاری کارگاهی کامل شده است.',
        descEn: 'Field-bolted BFP moment connection fully assembled.',
      },
      {
        titleFa: 'مسیر انتقال نیرو (تفکیک لنگر و برش)',
        titleEn: 'Separated Moment & Shear Load Paths',
        descFa: 'لنگر از طریق برش پیچ‌های بال به ورق‌های بال و ستون، و نیروی برشی از طریق ورق جان منتقل می‌شود.',
        descEn: 'Moment transfers via bolt shear into the flange plates; vertical shear transfers through the web tab.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های بال تحت برش یک‌طرفه قرار می‌گیرند تا نیروی کششی و فشاری ناشی از لنگر را از بال تیر به ورق بال منتقل کنند.',
      boltsEn: 'Flange bolts operate in single shear transferring tension/compression forces from beam flanges into the flange plates.',
      platesFa: 'ورق بال بالایی تحت کشش محوری و ورق بال پایینی تحت فشار محوری است؛ ورق جان تنها نیروی برشی تیر را حمل می‌کند.',
      platesEn: 'Top and bottom plates carry axial tension/compression while the shear tab carries beam gravity shear.',
      weldsFa: 'جوش CJP بین ورق بال و ستون حیاتی‌ترین نقطه اتصال است و تمام نیروی محوری بال را به ستون تحویل می‌دهد.',
      weldsEn: 'Shop CJP welds between flange plates and column carry the full axial flange force.',
    },
    guide: {
      componentsFa: 'ستون، تیر، ورق‌های بال بالا و پایین، ورق برشی جان، جوش‌های کارخانه‌ای به ستون و پیچ‌های پرمقاومت.',
      componentsEn: 'Column, beam, top/bottom flange plates, shear tab, shop CJP/fillet welds, and high-strength bolts.',
      applicationFa: 'یکی از رایج‌ترین اتصالات خمشی؛ تأییدشده در AISC 358 فصل ۷ برای IMF و SMF.',
      applicationEn: 'Widely adopted prequalified moment connection in AISC 358 Chapter 7 for IMF and SMF.',
      seismicFa: 'در قاب‌های SMF و IMF، لغزش کنترل‌شده پیچ‌ها و تسلیم تیر در خارج از انتهای ورق بال باعث جذب انرژی لرزه‌ای می‌شود.',
      seismicEn: 'Controlled bolt slip and beam yielding past the flange-plate end provide dependable seismic energy dissipation.',
      loadPathFa: 'نیروی کششی و فشاری بال تیر → برش پیچ‌ها → ورق‌های بال → جوش CJP → بال ستون.',
      loadPathEn: 'Beam flange force → flange bolt shear → flange plates → shop CJP weld → column flange.',
      prosConsFa: 'مزایا: حذف جوشکاری کارگاهی و تلرانس اجرایی بهتر نسبت به ورق انتهایی. محدودیت‌ها: تعداد زیاد پیچ در بال‌ها و نیاز احتمالی به شیم‌گذاری.',
      prosConsEn: 'Pros: Zero field welding and forgiving beam-length tolerances. Cons: Many flange bolts and possible finger shims.',
      comparisonFa: 'برخلاف ورق انتهایی که پیچ‌ها در کشش هستند، در BFP پیچ‌های بال تحت برش عمل می‌کنند.',
      comparisonEn: 'Unlike end-plate joints where bolts act in tension, BFP flange bolts work in shear.',
      executionFa: 'استفاده از ورق‌های پرکننده (Finger Shims) در صورت تفاوت عمق نورد تیر ضروری است.',
      executionEn: 'Provide finger shims when rolled beam depth tolerances create gaps under the top plate.',
      mistakesFa: 'کاهش بیش‌ازحد سطح مقطع خالص بال تیر در اثر سوراخ‌کاری و عدم کنترل گسیختگی برشی-بلوکی.',
      mistakesEn: 'Excessive net-section flange fracture from bolt holes or neglecting block shear.',
    },
  },
  {
    id: 'direct-welded',
    cat: 'moment',
    codeRef: 'AISC 358 Ch. 8 (WUF-W)',
    nameFa: 'اتصال جوشی مستقیم تیر به ستون (WUF-W)',
    nameEn: 'Welded Unreinforced Flange - Welded Web (WUF-W)',
    steps: [
      {
        titleFa: 'تیر و ستون با آماده‌سازی لبه',
        titleEn: 'Column & Beveled Beam Preparation',
        descFa: 'بال‌های تیر دارای پخ برای جوش نفوذ کامل و سوراخ دسترسی جوش (Weld Access Hole) در جان هستند.',
        descEn: 'Beam flanges are beveled for CJP groove welding with engineered weld access holes in the web.',
      },
      {
        titleFa: 'نصب ورق برشی کمکی (Shear Tab)',
        titleEn: 'Shop-Welded Web Shear Tab',
        descFa: 'ورق برشی جان در کارخانه به بال ستون جوش شده تا تیر هنگام نصب کارگاهی روی آن مهار شود.',
        descEn: 'A web shear tab is shop-welded to the column flange to support the beam during erection.',
      },
      {
        titleFa: 'نزدیک شدن تیر و نصب پیچ‌های مونتاژ جان',
        titleEn: 'Beam Alignment & Erection Bolting',
        descFa: 'تیر به ستون نزدیک شده و با پیچ‌های مونتاژ روی ورق برشی جان تراز و مهار می‌گردد.',
        descEn: 'The beam aligns against the shear tab and is pinned with erection bolts prior to field welding.',
      },
      {
        titleFa: 'قرارگیری تسمه‌های پشت‌بند (Backing Bars)',
        titleEn: 'Steel Backing Bars for CJP Welds',
        descFa: 'تسمه‌های پشت‌بند فولادی زیر بال‌های تیر برای اجرای جوش شیاری CJP نصب می‌شوند.',
        descEn: 'Steel backing bars support the molten weld pool during full-penetration groove welding.',
      },
      {
        titleFa: 'اجرای جوش CJP بال‌ها و جوش جان',
        titleEn: 'Field CJP Flange & Web Welding',
        descFa: 'بال‌های تیر با جوش نفوذ کامل (CJP) و جان تیر به ورق برشی/ستون با جوش کامل متصل می‌شوند.',
        descEn: 'Full-penetration CJP flange welds and welded web seams complete the rigid load path.',
      },
      {
        titleFa: 'بازرسی غیرمخرب و تکمیل اتصال',
        titleEn: 'NDT Inspection & Completed WUF-W Joint',
        descFa: 'پس از تست اولتراسونیک (UT) و اصلاح تسمه پشت‌بند پایینی، اتصال کاملاً گیردار WUF-W آماده است.',
        descEn: 'Following UT inspection and bottom backing-bar removal/reinforcement, the rigid WUF-W joint is complete.',
      },
      {
        titleFa: 'مسیر انتقال مستقیم نیرو',
        titleEn: 'Direct Continuous Moment Transfer',
        descFa: 'تنش‌های کششی و فشاری بال تیر به‌صورت مستقیم و پیوسته از طریق جوش CJP وارد بال ستون می‌شوند.',
        descEn: 'Tension and compression stresses flow directly from beam flanges through CJP welds into the column.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های روی ورق برشی عمدتاً نقش مونتاژ کارگاهی دارند و انتقال برش نهایی با جوش جان تکمیل می‌شود.',
      boltsEn: 'Shear tab bolts primarily serve for field erection while the CJP web weld carries gravity and seismic shear.',
      platesFa: 'ورق برشی جان و تسمه‌های پشت‌بند به شکل‌گیری جوش سالم و انتقال برش کمک می‌کنند.',
      platesEn: 'The shear tab and backing bars ensure sound weld root fusion and web continuity.',
      weldsFa: 'جوش‌های CJP بال‌ها کل لنگر خمشی را منتقل می‌کنند؛ الکترود با چقرمگی بالا (Demand Critical) در طراحی لرزه‌ای الزامی است.',
      weldsEn: 'Demand-critical CJP flange welds carry the full moment and require Charpy V-notch tough filler metal.',
    },
    guide: {
      componentsFa: 'ستون، تیر با سوراخ دسترسی جوش، جوش‌های CJP در بال‌ها، تسمه‌های پشت‌بند، ورق برشی جان، پیچ‌های مونتاژ و جوش جان.',
      componentsEn: 'Column, beveled beam, CJP flange welds, backing bars, shear tab, erection bolts, and web welds.',
      applicationFa: 'قاب‌های خمشی با نیاز به صلبیت بالا و فضای محدود (تأییدشده در AISC 358 فصل ۸ برای SMF و IMF).',
      applicationEn: 'High-stiffness moment frames with tight architectural clearances (AISC 358 Chapter 8).',
      seismicFa: 'پس از زلزله ۱۹۹۴ نورث‌ریج، برداشتن پشت‌بند بال پایین و اجرای پاس گوشه تقویتی و هندسه ویژه سوراخ دسترسی جوش الزامی شد.',
      seismicEn: 'Post-1994 Northridge detailing mandates bottom backing-bar removal, root backgouging, and special access hole geometry.',
      loadPathFa: 'انتقال مستقیم لنگر خمشی از بال‌های تیر به بال ستون از طریق جوش CJP و انتقال برش از طریق جان جوش‌شده.',
      loadPathEn: 'Direct moment transfer through CJP flange welds and shear transfer through the welded web.',
      prosConsFa: 'مزایا: انتقال مستقیم نیرو و ظاهر تمیز. محدودیت‌ها: جوشکاری کارگاهی بسیار حساس و بازرسی غیرمخرب هزینه‌بر.',
      prosConsEn: 'Pros: Direct load path and clean profile. Cons: Sensitive field welding and costly UT inspection.',
      comparisonFa: 'نسبت به اتصالات پیچی سرعت نصب کارگاهی کمتر و وابستگی به مهارت جوشکار بسیار بیشتر است.',
      comparisonEn: 'Slower field erection and higher dependence on field welder qualification than bolted moment joints.',
      executionFa: 'برداشتن تسمه پشت‌بند بال پایین و سنگ‌زنی ریشه جوش در قاب SMF طبق AISC 341 الزامی است.',
      executionEn: 'Remove bottom backing bar, backgouge, and apply reinforcing fillet weld per AWS D1.8.',
      mistakesFa: 'باقی گذاشتن تسمه پشت‌بند بال پایین در قاب لرزه‌ای و استفاده از الکترود معمولی بدون چقرمگی ضربه‌ای.',
      mistakesEn: 'Leaving the bottom backing bar in place (notch defect) or using non-demand-critical electrodes.',
    },
  },
  {
    id: 'continuity-plate',
    cat: 'moment',
    codeRef: 'AISC 360 Sec. J10',
    nameFa: 'اتصال خمشی با ورق پیوستگی ستون',
    nameEn: 'Moment Connection with Column Continuity Plates',
    steps: [
      {
        titleFa: 'ستون و تیر در اتصال خمشی',
        titleEn: 'Concentrated Flange Forces on Column',
        descFa: 'نیروهای متمرکز کششی و فشاری بال تیر به بال ستون وارد می‌شوند که می‌تواند باعث خمش موضعی بال یا لهیدگی جان ستون شود.',
        descEn: 'Concentrated beam flange tension and compression can cause column flange local bending or web crippling.',
      },
      {
        titleFa: 'نصب ورق‌های پیوستگی بالا و پایین (گوشه پخ‌خورده)',
        titleEn: 'Installing Clipped Continuity Plates',
        descFa: 'ورق‌های پیوستگی با گوشه‌های داخلی پخ‌خورده (Clipped برای عبور از k-zone) هم‌تراز با بال‌های تیر درون جان ستون قرار می‌گیرند.',
        descEn: 'Clipped horizontal continuity plates clear the column k-area fillets and align directly with beam flanges.',
      },
      {
        titleFa: 'جوشکاری ورق‌های پیوستگی به بال و جان ستون',
        titleEn: 'Welding Continuity Plates to Flanges & Web',
        descFa: 'ورق‌های پیوستگی با جوش CJP به بال‌های ستون و با جوش گوشه دوطرفه به جان ستون متصل می‌شوند.',
        descEn: 'Continuity plates weld to column flanges with CJP welds and to the column web with double-sided fillet welds.',
      },
      {
        titleFa: 'نزدیک شدن تیر به بال ستون',
        titleEn: 'Aligning Beam Flanges to Continuity Plates',
        descFa: 'تیر به بال ستون نزدیک شده و دقیقاً در تراز ورق‌های پیوستگی قرار می‌گیرد.',
        descEn: 'The moment beam aligns directly opposite the column continuity plates.',
      },
      {
        titleFa: 'تکمیل اتصال خمشی تقویت‌شده',
        titleEn: 'Completed Stiffened Column Joint',
        descFa: 'مسیر پیوسته انتقال نیروی بال‌های تیر به درون ستون برقرار شده است.',
        descEn: 'Continuous load path through the column cross-section is established.',
      },
      {
        titleFa: 'مسیر انتقال نیرو درون چشمه اتصال',
        titleEn: 'Force Distribution into Column Web',
        descFa: 'نیروی متمرکز بال تیر بدون تغییرشکل موضعی بال ستون، از طریق ورق پیوستگی به جان ستون و بال مقابل توزیع می‌شود.',
        descEn: 'Concentrated flange forces spread evenly into the column web without local flange bending.',
      },
    ],
    behavior: {
      boltsFa: 'اتصال تیر می‌تواند جوشی یا پیچی باشد؛ تمرکز این مدل بر تقویت موضعی ستون است.',
      boltsEn: 'Applicable to both welded and bolted moment frames whenever column local limit states govern.',
      platesFa: 'ورق‌های پیوستگی از خمش موضعی بال ستون (FLB)، تسلیم موضعی جان (WLY) و لهیدگی جان ستون جلوگیری می‌کنند.',
      platesEn: 'Prevent flange local bending (J10.1), web local yielding (J10.2), and web crippling (J10.3).',
      weldsFa: 'گوشه‌های ورق پیوستگی برای پرهیز از جوشکاری در ناحیه ترد k-area ستون پخ‌زنی (Clipped) می‌شوند.',
      weldsEn: 'Corner clips keep welds clear of the brittle cold-worked rotary-straightened k-area.',
    },
    guide: {
      componentsFa: 'ستون، تیر، دو جفت ورق پیوستگی افقی با گوشه پخ‌خورده و جوش‌های اتصال به بال و جان ستون.',
      componentsEn: 'Column, beam, two pairs of clipped horizontal continuity plates, and flange/web welds.',
      applicationFa: 'زمانی که ضخامت بال ستون برای جلوگیری از خمش موضعی کافی نباشد (AISC 360 بخش J10 و AISC 341).',
      applicationEn: 'Required whenever column flange or web local strength under AISC 360 J10 is exceeded.',
      seismicFa: 'در قاب‌های خمشی ویژه (SMF) وجود ورق پیوستگی در اغلب موارد الزامی است مگر آنکه ضخامت بال ستون از حد آیین‌نامه‌ای بزرگ‌تر باشد.',
      seismicEn: 'Mandatory in most SMF joints per AISC 341 unless column flange thickness exceeds seismic thresholds.',
      loadPathFa: 'نیروی متمرکز بال تیر → بال ستون → ورق پیوستگی → توزیع یکنواخت در جان ستون و چشمه اتصال.',
      loadPathEn: 'Beam flange force → column flange → continuity plates → column web & panel zone.',
      prosConsFa: 'مزایا: جلوگیری از گسیختگی موضعی ستون و افزایش شکل‌پذیری. محدودیت‌ها: افزایش هزینه ساخت کارخانه‌ای ستون.',
      prosConsEn: 'Pros: Prevents local column distress and boosts joint ductility. Cons: Added shop fabrication labor.',
      comparisonFa: 'ورق پیوستگی برای نیروهای متمرکز بال تیر (افقی) است، در حالی که ورق مضاعف برای برش چشمه اتصال (عمودی) به کار می‌رود.',
      comparisonEn: 'Continuity plates resist horizontal flange forces; doubler plates resist vertical/horizontal panel-zone shear.',
      executionFa: 'پخ‌زنی گوشه‌های داخلی ورق پیوستگی برای پرهیز از جوشکاری در ناحیه k-area حیاتی است.',
      executionEn: 'Clip inner corners generously beyond k1/kdet to avoid welding inside the k-area.',
      mistakesFa: 'هم‌تراز نبودن ورق پیوستگی با بال تیر و جوشکاری مستقیم روی انحنای k-area ستون.',
      mistakesEn: 'Misaligning plates with beam flanges or terminating welds inside the k-area fillet.',
    },
  },
  {
    id: 'doubler-plate',
    cat: 'moment',
    codeRef: 'AISC 360 Sec. J10.6',
    nameFa: 'اتصال با ورق مضاعف جان ستون (چشمه اتصال)',
    nameEn: 'Column Web Doubler Plate (Panel Zone)',
    steps: [
      {
        titleFa: 'چشمه اتصال ستون تحت برش زیاد',
        titleEn: 'High Shear Demand in Column Panel Zone',
        descFa: 'ناحیه بین بال‌های تیر در جان ستون (چشمه اتصال / Panel Zone) تحت نیروی برشی بسیار بزرگی قرار می‌گیرد.',
        descEn: 'Opposite top/bottom beam flange forces induce intense pure shear inside the column panel zone.',
      },
      {
        titleFa: 'نصب ورق‌های پیوستگی افقی',
        titleEn: 'Installing Top & Bottom Continuity Plates',
        descFa: 'ورق‌های پیوستگی در تراز بال‌های تیر نصب می‌شوند تا مرز بالا و پایین چشمه اتصال را شکل دهند.',
        descEn: 'Continuity plates frame the upper and lower boundaries of the panel zone.',
      },
      {
        titleFa: 'قرارگیری ورق مضاعف روی جان ستون',
        titleEn: 'Fitting Column Web Doubler Plate',
        descFa: 'ورق مضاعف جان (Web Doubler Plate) به موازات جان ستون درون چشمه اتصال قرار می‌گیرد.',
        descEn: 'A vertical web doubler plate is fitted flush against the column web inside the panel zone.',
      },
      {
        titleFa: 'جوشکاری پیرامونی ورق مضاعف',
        titleEn: 'Perimeter Welding Doubler Plate',
        descFa: 'ورق مضاعف با جوش پیوسته در هر چهار لبه به بال‌های ستون و ورق‌های پیوستگی جوش داده می‌شود.',
        descEn: 'Continuous perimeter welds join all four edges of the doubler plate to column flanges and continuity plates.',
      },
      {
        titleFa: 'اتصال تیر به ستون تقویت‌شده',
        titleEn: 'Connecting Beam to Reinforced Panel Zone',
        descFa: 'تیر به بال ستون متصل شده و مجموعه چشمه اتصال تقویت‌شده تکمیل می‌گردد.',
        descEn: 'The moment beam connects to the strengthened panel-zone assembly.',
      },
      {
        titleFa: 'مقاومت در برابر تغییرشکل برشی چشمه',
        titleEn: 'Balanced Panel-Zone Shear Resistance',
        descFa: 'ورق مضاعف از تسلیم و کمانش برشی بیش‌ازحد چشمه اتصال جلوگیری می‌کند.',
        descEn: 'Shared shear between column web and doubler plate prevents excessive panel-zone distortion.',
      },
    ],
    behavior: {
      boltsFa: 'نیروهای متضاد بال بالا و پایین تیر باعث ایجاد برش خالص بسیار زیاد در چشمه اتصال می‌شوند.',
      boltsEn: 'Opposite flange tension/compression creates high panel-zone shear proportional to ΣM / db.',
      platesFa: 'ورق مضاعف مستقیماً به ضخامت جان ستون اضافه شده و ظرفیت برشی چشمه اتصال (AISC 360 J10.6) را بالا می‌برد.',
      platesEn: 'Doubler thickness adds directly to column web thickness t_w in AISC 360 Section J10.6.',
      weldsFa: 'جوش‌های اتصال ورق مضاعف به بال ستون باید قادر به انتقال سهم برش ورق مضاعف باشند.',
      weldsEn: 'Vertical edge welds to column flanges must develop the full shear capacity share of the doubler plate.',
    },
    guide: {
      componentsFa: 'ستون، تیر، ورق مضاعف جان ستون، ورق‌های پیوستگی و جوش‌های محیطی چهارلبه.',
      componentsEn: 'Column, beam, vertical web doubler plate, continuity plates, and four-sided perimeter welds.',
      applicationFa: 'تأمین مقاومت برشی چشمه اتصال در قاب‌های خمشی با تیرهای عمیق یا ستون‌های با جان نازک.',
      applicationEn: 'Reinforcing weak panel zones in moment frames with deep beams or light column webs.',
      seismicFa: 'در قاب‌های SMF تغییرشکل برشی کنترل‌شده مطلوب است، اما تسلیم بیش‌ازحد باعث شکست جوش بال تیر می‌شود؛ لذا ورق مضاعف رایج است.',
      seismicEn: 'In SMFs, excessive panel-zone kinking fractures beam flange welds; doubler plates balance yielding.',
      loadPathFa: 'زوج نیروهای متضاد بال بالا و پایین تیر → برش افقی بزرگ در چشمه اتصال → تحمل مشترک توسط جان ستون و ورق مضاعف.',
      loadPathEn: 'Opposing flange couple → horizontal panel-zone shear → shared by column web and doubler plate.',
      prosConsFa: 'مزایا: افزایش چشمگیر مقاومت برشی بدون بزرگ کردن کل مقطع ستون. محدودیت‌ها: جوشکاری سنگین کارخانه‌ای.',
      prosConsEn: 'Pros: Boosts joint shear strength without upsizing the full column shaft. Cons: Heavy shop welding.',
      comparisonFa: 'برخلاف ورق پیوستگی (افقی)، ورق مضاعف به‌صورت عمودی و موازی با جان ستون نصب می‌شود.',
      comparisonEn: 'Installed vertically parallel to the column web, complementing horizontal continuity plates.',
      executionFa: 'در صورت لاغر بودن ورق مضاعف، اجرای جوش کام (Plug Weld) به جان ستون برای جلوگیری از کمانش موضعی لازم است.',
      executionEn: 'Add plug welds when plate slenderness h/t exceeds AISC 341 stability limits.',
      mistakesFa: 'قطع کردن ورق مضاعف دقیقاً در لبه ورق پیوستگی بدون انتقال مناسب تنش یا عدم جوشکاری به بال ستون.',
      mistakesEn: 'Failing to weld doubler edges to column flanges or terminating abruptly without force transfer.',
    },
  },

  // =========================================================================
  // B. SIMPLE & SHEAR CONNECTIONS (4)
  // =========================================================================
  {
    id: 'shear-angle',
    cat: 'shear',
    codeRef: 'AISC Manual Part 10 (2L)',
    nameFa: 'اتصال نبشی جان جفت',
    nameEn: 'Double Clip Angle Shear Connection',
    steps: [
      {
        titleFa: 'ستون و تیر با فاصله آزاد',
        titleEn: 'Column & Beam with Rotation Setback',
        descFa: 'بین انتهای تیر و بال ستون فاصله خالی (Setback) در نظر گرفته می‌شود تا تیر آزادانه دوران مفصلی انجام دهد.',
        descEn: 'Clear setback between beam end and column flange permits simple-span end rotation.',
      },
      {
        titleFa: 'قرارگیری دو نبشی در دو طرف جان تیر',
        titleEn: 'Positioning Symmetric Double Clip Angles',
        descFa: 'دو عدد نبشی فولادی به‌صورت قرینه در دو طرف جان تیر قرار می‌گیرند.',
        descEn: 'Symmetric steel angles sandwich the beam web on both sides.',
      },
      {
        titleFa: 'نصب پیچ‌های جان تیر (برش دوطرفه)',
        titleEn: 'Installing Double-Shear Web Bolts',
        descFa: 'پیچ‌های اتصال جان تیر از هر دو نبشی و جان تیر عبور کرده و ظرفیت برشی دوطرفه ایجاد می‌کنند.',
        descEn: 'Web bolts pass through both angle legs and the beam web in double shear.',
      },
      {
        titleFa: 'نصب پیچ‌های بال ستون',
        titleEn: 'Installing Column Flange Bolts',
        descFa: 'بال آزاد نبشی‌ها با پیچ‌های پرمقاومت به بال ستون متصل می‌شود.',
        descEn: 'Outstanding angle legs bolt symmetrically to the column flange.',
      },
      {
        titleFa: 'اتصال ساده نبشی جان کامل‌شده',
        titleEn: 'Completed Double-Angle Shear Joint',
        descFa: 'اتصال برشی انعطاف‌پذیر آماده انتقال بارهای ثقلی است.',
        descEn: 'Flexible gravity shear connection ready for service.',
      },
      {
        titleFa: 'عملکرد مفصلی و مسیر برش',
        titleEn: 'Pinned Rotation & Shear Load Path',
        descFa: 'نیروی برشی V از جان تیر به نبشی‌ها و سپس به ستون منتقل می‌شود؛ بال‌های تیر آزاد هستند.',
        descEn: 'Vertical shear transfers from beam web → double-shear bolts → angles → column flange.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های جان تیر تحت برش دوطرفه (Double Shear) و پیچ‌های بال ستون تحت برش یک‌طرفه هستند.',
      boltsEn: 'Web bolts act in double shear; outstanding column-flange bolts act in single shear.',
      platesFa: 'نبشی‌ها باید به اندازه کافی نازک باشند تا هنگام دوران ساده تیر تسلیم موضعی نرم انجام داده و لنگر ایجاد نکنند.',
      platesEn: 'Thin angle legs flex smoothly to accommodate simple-beam end rotation without restraining moment.',
      weldsFa: 'این مدل کاملاً پیچی است؛ در نسخه پیچی-جوشی، نبشی‌ها در کارخانه به تیر یا ستون جوش می‌شوند.',
      weldsEn: 'All-bolted configuration shown; shop-welded/field-bolted hybrids are also common.',
    },
    guide: {
      componentsFa: 'ستون، تیر، دو عدد نبشی جان، پیچ‌های جان تیر و پیچ‌های بال ستون.',
      componentsEn: 'Column, beam, double clip angles (2L), double-shear web bolts, and column flange bolts.',
      applicationFa: 'اتصالات ساده در قاب‌های مهاربندی‌شده یا تیرهای فرعی (AISC Manual Part 10).',
      applicationEn: 'Classic simple gravity connection in braced frames and floor framing (AISC Manual Part 10).',
      seismicFa: 'اتصال ساده باید ظرفیت دوران کافی (حداقل ۰.۰۳ رادیان) بدون شکست پیچ‌ها داشته باشد.',
      seismicEn: 'Must sustain at least 0.03 rad seismic rotation without bolt fracture or binding.',
      loadPathFa: 'برش عمودی V از جان تیر → برش دوطرفه پیچ‌های جان → دو نبشی → پیچ‌های ستون → بال ستون.',
      loadPathEn: 'Beam web shear V → double-shear web bolts → two angles → column flange bolts → column.',
      prosConsFa: 'مزایا: ظرفیت برشی بالا (برش دوطرفه)، انعطاف‌پذیری دورانی عالی. محدودیت‌ها: قطعات و پیچ‌های بیشتر نسبت به ورق برشی.',
      prosConsEn: 'Pros: High double-shear capacity, zero out-of-plane eccentricity. Cons: More pieces and bolts than a shear tab.',
      comparisonFa: 'نسبت به ورق برشی تک، ظرفیت برشی بیشتری دارد و خروج از مرکزیت جانبی ایجاد نمی‌کند.',
      comparisonEn: 'Provides symmetric concentric shear transfer compared to a one-sided single-plate shear tab.',
      executionFa: 'رعایت فاصله آزاد انتهای تیر تا ستون برای جلوگیری از تماس بال پایینی تیر هنگام دوران ضروری است.',
      executionEn: 'Maintain beam-end setback so the bottom flange never binds on the column during rotation.',
      mistakesFa: 'استفاده از نبشی‌های بیش‌ازحد ضخیم که باعث ایجاد لنگر ناخواسته می‌شود.',
      mistakesEn: 'Using overly thick angles that introduce unintended partial moment fixity.',
    },
  },
  {
    id: 'shear-tab',
    cat: 'shear',
    codeRef: 'AISC Manual Part 10 (Single Plate)',
    nameFa: 'اتصال ورق برشی (Shear Tab)',
    nameEn: 'Single-Plate Shear Connection (Shear Tab)',
    steps: [
      {
        titleFa: 'ستون و تیر آماده نصب',
        titleEn: 'Column & Beam with Standard Clearance',
        descFa: 'تیر با فاصله استاندارد از ستون قرار دارد تا آزادی دوران مفصلی حفظ شود.',
        descEn: 'Beam positioned with clear setback from column flange for pinned rotation.',
      },
      {
        titleFa: 'قرارگیری تک‌ورق برشی روی ستون',
        titleEn: 'Positioning Single-Plate Shear Tab',
        descFa: 'یک ورق فولادی ساده (Shear Tab) در تراز جان تیر روی بال ستون قرار می‌گیرد.',
        descEn: 'A single vertical steel plate aligns with the beam web plane on the column flange.',
      },
      {
        titleFa: 'جوشکاری کارخانه‌ای دوطرفه ورق به ستون',
        titleEn: 'Double-Sided Shop Fillet Welds',
        descFa: 'ورق برشی با دو خط جوش گوشه قرینه در کارخانه به بال ستون جوش داده می‌شود.',
        descEn: 'Symmetric double-sided fillet welds secure the shear tab to the column flange in the shop.',
      },
      {
        titleFa: 'جاگذاری جان تیر کنار ورق برشی',
        titleEn: 'Swinging Beam into Place',
        descFa: 'در کارگاه، تیر به‌سادگی در کنار ورق برشی قرار می‌گیرد و سوراخ‌ها تراز می‌شوند.',
        descEn: 'In the field, the beam drops directly beside the shear tab for fast alignment.',
      },
      {
        titleFa: 'نصب پیچ‌های برشی جان',
        titleEn: 'Installing Single-Shear Web Bolts',
        descFa: 'پیچ‌ها از جان تیر و ورق برشی عبور کرده و بسته می‌شوند.',
        descEn: 'A single vertical row of high-strength bolts fastens the beam web to the tab.',
      },
      {
        titleFa: 'اتصال ورق برشی کامل‌شده',
        titleEn: 'Completed Single-Plate Connection',
        descFa: 'سریع‌ترین و اقتصادی‌ترین اتصال ساده فولادی تکمیل شد.',
        descEn: 'Economical and rapidly erected simple shear connection complete.',
      },
      {
        titleFa: 'مسیر انتقال نیروی برشی',
        titleEn: 'Shear Load Path & Ductility Check',
        descFa: 'نیروی برشی از جان تیر از طریق برش یک‌طرفه پیچ‌ها به ورق برشی و از طریق جوش گوشه دوطرفه به ستون منتقل می‌شود.',
        descEn: 'Shear flows from beam web → single-shear bolts → shear tab → double fillet weld → column.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌ها تحت برش یک‌طرفه همراه با لنگر خروج از مرکزیت جزئی (e) قرار می‌گیرند.',
      boltsEn: 'Bolts carry single shear combined with small connection eccentricity.',
      platesFa: 'ورق برشی باید نسبت به قطر پیچ انعطاف‌پذیر باشد تا هنگام دوران تیر تسلیم موضعی نرم رخ دهد.',
      platesEn: 'Plate thickness is capped relative to bolt diameter (t_p <= d_b/2 + 1/16 in) to ensure ductile bearing/rotation.',
      weldsFa: 'جوش گوشه دوطرفه اتصال ورق به ستون تحت برش مستقیم و لنگر خروج از مرکزیت کوچک است.',
      weldsEn: 'Double-sided fillet welds sized to develop plate shear/bending capacity (w >= 5/8 t_p).',
    },
    guide: {
      componentsFa: 'ستون، تیر، تک‌ورق برشی، جوش گوشه دوطرفه به ستون و یک ستون پیچ در جان تیر.',
      componentsEn: 'Column, beam, single shear plate, double-sided fillet welds, and vertical bolt row.',
      applicationFa: 'محبوب‌ترین اتصال ساده در ساختمان‌های فولادی مدرن به دلیل سرعت فوق‌العاده نصب.',
      applicationEn: 'Most popular modern simple beam connection due to low fabrication cost and fast erection.',
      seismicFa: 'آیین‌نامه AISC ضخامت ورق را محدود کرده تا ورق پیش از شکست ترد پیچ یا جوش تسلیم شود.',
      seismicEn: 'AISC limits plate thickness so ductile plate yielding precedes brittle bolt shear or weld rupture.',
      loadPathFa: 'برش عمودی V از جان تیر → پیچ‌ها (برش یک‌طرفه) → ورق برشی → جوش گوشه دوطرفه → ستون.',
      loadPathEn: 'Beam shear V → single-shear bolts → shear tab → double-sided fillet welds → column.',
      prosConsFa: 'مزایا: بسیار اقتصادی، نصب کارگاهی سریع و ایمن. محدودیت‌ها: ظرفیت برشی محدودتر نسبت به نبشی جفت.',
      prosConsEn: 'Pros: Minimal material, fast erection. Cons: Lower capacity than double angles for heavy reactions.',
      comparisonFa: 'ساده‌تر و ارزان‌تر از نبشی جان جفت است.',
      comparisonEn: 'Simpler and less expensive than double clip angles, though single-shear.',
      executionFa: 'طول ورق برشی معمولاً بین ۰.۵ تا ۰.۷۵ ارتفاع آزاد جان تیر انتخاب می‌شود.',
      executionEn: 'Plate depth is typically 0.5T to 0.75T of the clear beam web height.',
      mistakesFa: 'استفاده از ورق بیش‌ازحد ضخیم یا جوش ضعیف‌تر از ظرفیت تسلیم ورق.',
      mistakesEn: 'Over-thick plate preventing rotation or undersized fillet welds failing before plate yield.',
    },
  },
  {
    id: 'simple-end-plate',
    cat: 'shear',
    codeRef: 'AISC Manual Part 10 (Shear EP)',
    nameFa: 'اتصال ورق انتهایی ساده (برشی)',
    nameEn: 'Simple / Partial-Depth Shear End-Plate',
    steps: [
      {
        titleFa: 'ستون و تیر با برش طول دقیق',
        titleEn: 'Column & Precision-Cut Beam',
        descFa: 'تیر در طول دقیق بین دو ستون برش خورده است.',
        descEn: 'Beam is cut to tight length tolerance between column faces.',
      },
      {
        titleFa: 'قرارگیری ورق انتهایی کوتاه روی جان تیر',
        titleEn: 'Fitting Partial-Depth Shear End Plate',
        descFa: 'ورق انتهایی نازک و کوتاه فقط در محدوده جان تیر قرار می‌گیرد و به بال‌های تیر متصل نمی‌شود.',
        descEn: 'A thin partial-depth end plate aligns along the beam web only, clear of both flanges.',
      },
      {
        titleFa: 'جوشکاری ورق به جان تیر',
        titleEn: 'Shop Web Fillet Welds',
        descFa: 'ورق انتهایی در کارخانه با جوش گوشه دوطرفه به جان تیر جوش داده می‌شود.',
        descEn: 'Double-sided fillet welds attach the plate to the beam web in the shop.',
      },
      {
        titleFa: 'نصب پیچ‌های اتصال به ستون',
        titleEn: 'Installing Column Flange Shear Bolts',
        descFa: 'پیچ‌ها از ورق انتهایی و بال ستون عبور کرده و بسته می‌شوند.',
        descEn: 'Two vertical columns of bolts fasten the shear end plate directly to the column flange.',
      },
      {
        titleFa: 'اتصال ورق انتهایی ساده کامل‌شده',
        titleEn: 'Completed Simple End-Plate Joint',
        descFa: 'اتصال ساده و تمیز بدون بیرون‌زدگی از بال‌های تیر آماده است.',
        descEn: 'Clean, compact pinned shear connection without flange projections.',
      },
      {
        titleFa: 'عملکرد مفصلی و مسیر برش',
        titleEn: 'Flexible Plate Bending & Shear Path',
        descFa: 'به دلیل نازک بودن ورق و عدم اتصال به بال‌ها، تیر آزادانه دوران کرده و فقط نیروی برشی منتقل می‌شود.',
        descEn: 'Thin plate flexes out of plane for simple rotation while transmitting vertical shear to the column.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌ها نیروی برشی را به بال ستون منتقل می‌کنند و کشش ناچیزی در دوران‌های کوچک تجربه می‌کنند.',
      boltsEn: 'Bolts resist vertical shear with minimal incidental tension during beam rotation.',
      platesFa: 'ضخامت ورق انتهایی ساده طبق AISC Manual معمولاً بین ۶ تا ۱۰ میلی‌متر محدود می‌شود تا رفتار مفصلی حفظ شود.',
      platesEn: 'Plate thickness is kept between 1/4 in and 3/8 in (6–10 mm) per AISC Part 10 to preserve pin flexibility.',
      weldsFa: 'جوش گوشه دوطرفه فقط در امتداد جان تیر اجرا می‌شود و هرگز نباید به بال‌های تیر امتداد یابد.',
      weldsEn: 'Double fillet welds run strictly along the web—never wrap onto the beam flanges.',
    },
    guide: {
      componentsFa: 'ستون، تیر، ورق انتهایی کوتاه و نازک، جوش گوشه جان و دو ردیف پیچ.',
      componentsEn: 'Column, beam, thin partial-depth end plate, web fillet welds, and 6 bolts.',
      applicationFa: 'اتصالات ساده با نیاز به نصب سریع و بدون نیاز به سوراخ‌کاری جان تیر.',
      applicationEn: 'Simple beam connections eliminating beam-web punching/drilling.',
      seismicFa: 'ورق نازک با تغییرشکل خارج از صفحه، اجازه دوران مفصلی تیر را فراهم می‌کند.',
      seismicEn: 'Out-of-plane plate flexing accommodates beam-end rotation safely.',
      loadPathFa: 'برش جان تیر → جوش گوشه → ورق انتهایی → پیچ‌ها → بال ستون.',
      loadPathEn: 'Beam web shear → web fillet welds → thin end plate → column bolts → column.',
      prosConsFa: 'مزایا: حذف سوراخ‌کاری جان تیر، نصب سریع. محدودیت‌ها: حساسیت شدید به تلرانس طول تیر.',
      prosConsEn: 'Pros: No beam web holes, rapid bolting. Cons: Sensitive to beam fabrication length tolerances.',
      comparisonFa: 'برخلاف ورق انتهایی خمشی (4E)، این ورق کوتاه و نازک است و به بال‌های تیر متصل نمی‌شود.',
      comparisonEn: 'Unlike moment end plates (4E), this plate is thin, partial-depth, and detached from flanges.',
      executionFa: 'ورق‌های پرکننده (Shims) برای جبران تلرانس طول تیر در کارگاه آماده می‌شوند.',
      executionEn: 'Keep slotted finger shims available on site for minor span tolerance adjustments.',
      mistakesFa: 'جوش دادن ورق انتهایی ساده به بال‌های تیر که ناخواسته آن را نیمه‌صلب می‌کند.',
      mistakesEn: 'Welding the shear end plate to the beam flanges, unintentionally creating moment restraint.',
    },
  },
  {
    id: 'seat-connection',
    cat: 'shear',
    codeRef: 'AISC Manual Part 10 (Stiffened Seat)',
    nameFa: 'اتصال با ورق نشیمن سخت‌شده',
    nameEn: 'Stiffened Seated Beam Connection',
    steps: [
      {
        titleFa: 'ستون و تیر در وضعیت نصب',
        titleEn: 'Column Ready for Seated Erection',
        descFa: 'این اتصال به تیر اجازه می‌دهد هنگام نصب کارگاهی به‌راحتی و با ایمنی بالا روی نشیمن تکیه کند.',
        descEn: 'Seated connections provide an immediate, safe erection ledge for crane-lifted beams.',
      },
      {
        titleFa: 'نصب نبشی نشیمن و سخت‌کننده زیرین',
        titleEn: 'Shop Seat Angle & Vertical Stiffener',
        descFa: 'نبشی نشیمن به همراه ورق سخت‌کننده عمودی زیرین در کارخانه روی بال ستون قرار می‌گیرد.',
        descEn: 'A heavy seat angle reinforced by a vertical triangular stiffener aligns on the column flange.',
      },
      {
        titleFa: 'جوشکاری دوطرفه نشیمن و سخت‌کننده به ستون',
        titleEn: 'Shop Welding Seat & Stiffener',
        descFa: 'نشیمن و سخت‌کننده با جوش گوشه دوطرفه به بال ستون جوش داده می‌شوند تا کل نیروی برشی تیر را تحمل کنند.',
        descEn: 'Symmetric double-sided fillet welds anchor the seat and stiffener to resist heavy beam reactions.',
      },
      {
        titleFa: 'نشستن بال پایینی تیر و بستن پیچ‌های نشیمن',
        titleEn: 'Seating Beam & Bottom-Flange Bolts',
        descFa: 'تیر روی بال افقی نبشی نشیمن قرار گرفته و با پیچ‌های نگهدارنده به نشیمن بسته می‌شود.',
        descEn: 'The beam lands on the horizontal seat leg and is secured with bottom-flange erection bolts.',
      },
      {
        titleFa: 'نصب نبشی نگهدارنده بالایی (Top Angle)',
        titleEn: 'Installing Top Stabilizing Clip Angle',
        descFa: 'یک نبشی سبک در بالای بال بالایی تیر نصب می‌شود تا صرفاً از واژگونی جانبی تیر جلوگیری کند.',
        descEn: 'A light top clip angle provides lateral stability to the top flange without moment fixity.',
      },
      {
        titleFa: 'مسیر انتقال برش از طریق نشیمن',
        titleEn: 'Direct Bearing Shear Path',
        descFa: 'تقریباً ۱۰۰٪ نیروی برشی از بال پایینی تیر به نشیمن و سخت‌کننده و سپس به ستون منتقل می‌شود.',
        descEn: 'Nearly 100% of vertical shear transfers by bearing from the bottom flange into the stiffened seat.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های پایینی تیر را روی نشیمن تثبیت می‌کنند و پیچ‌های نبشی بالایی صرفاً مهار جانبی بال فشاری را تأمین می‌کنند.',
      boltsEn: 'Bottom bolts secure beam alignment on the seat; top-angle bolts solely brace the top flange laterally.',
      platesFa: 'نبشی نشیمن و سخت‌کننده زیرین کل واکنش تکیه‌گاهی را تحمل می‌کنند؛ نبشی بالایی بسیار نازک انتخاب می‌شود.',
      platesEn: 'The stiffened seat carries full bearing shear; the top angle stays thin to permit pinned rotation.',
      weldsFa: 'جوش‌های دوطرفه اتصال نشیمن و سخت‌کننده به ستون تحت برش مستقیم و لنگر خروج از مرکزیت هستند.',
      weldsEn: 'Double-sided welds resist combined vertical shear and seat bearing eccentricity.',
    },
    guide: {
      componentsFa: 'ستون، تیر، نبشی نشیمن پایینی، سخت‌کننده عمودی، جوش دوطرفه، پیچ‌های بال پایینی و نبشی مهار جانبی بالایی.',
      componentsEn: 'Column, beam, stiffened seat angle, double-sided welds, bottom bolts, and thin top stabilizing angle.',
      applicationFa: 'اتصالات ساده با ایمنی نصب بسیار بالا یا زمانی که تیر به جان ستون متصل می‌شود.',
      applicationEn: 'Heavy simple beam reactions and column-web connections prioritizing safe crane erection.',
      seismicFa: 'نبشی بالایی باید نازک باشد تا هنگام دوران تیر تسلیم شود و اتصال را خمشی نکند.',
      seismicEn: 'Keep the top clip angle flexible so it yields under end rotation without restraining the beam.',
      loadPathFa: 'نیروی برشی V از بال پایینی تیر → تکیه‌گاه نشیمن و سخت‌کننده → جوش دوطرفه نشیمن → ستون.',
      loadPathEn: 'Beam bottom flange bearing → stiffened seat → double fillet welds → column.',
      prosConsFa: 'مزایا: ایمنی و سرعت بسیار بالا هنگام نصب تیر با جرثقیل. محدودیت‌ها: اشغال فضای معماری زیر تیر.',
      prosConsEn: 'Pros: High erection safety and heavy reaction capacity. Cons: Architectural headroom below beam.',
      comparisonFa: 'برخلاف نبشی جان و ورق برشی، کل بار از طریق تکیه‌گاه زیر بال پایینی منتقل می‌شود.',
      comparisonEn: 'Transfers shear through bottom-flange bearing rather than web bolts.',
      executionFa: 'کنترل تسلیم موضعی و لهیدگی جان تیر روی نشیمن (AISC J10.2 / J10.3) الزامی است.',
      executionEn: 'Check beam web local yielding and web crippling over the seat bearing length.',
      mistakesFa: 'استفاده از نبشی بالایی ضخیم که باعث ایجاد رفتار نیمه‌صلب ناخواسته می‌شود.',
      mistakesEn: 'Installing a stiff top angle that induces unintended moment transfer.',
    },
  },

  // =========================================================================
  // C. BRACING CONNECTIONS (4)
  // =========================================================================
  {
    id: 'brace-to-gusset',
    cat: 'bracing',
    codeRef: 'AISC 341 / Whitmore',
    nameFa: 'اتصال مهاربند به ورق گاست',
    nameEn: 'Diagonal Brace to Gusset Plate Connection',
    steps: [
      {
        titleFa: 'تیر قاب و عضو مهاربند',
        titleEn: 'Braced Frame Beam & Diagonal Brace',
        descFa: 'عضو مهاربند قطری برای انتقال نیروی محوری به تیر قاب آماده می‌شود.',
        descEn: 'Braced frame beam positioned to receive axial brace demands.',
      },
      {
        titleFa: 'قرارگیری ورق گاست روی بال تیر',
        titleEn: 'Positioning Gusset Plate on Beam Flange',
        descFa: 'ورق گاست (Gusset Plate) در امتداد محور مهاربند روی بال تیر قرار می‌گیرد.',
        descEn: 'Gusset plate aligns vertically in the frame plane atop the beam flange.',
      },
      {
        titleFa: 'جوشکاری ورق گاست به بال تیر',
        titleEn: 'Double-Sided Gusset-to-Beam Welds',
        descFa: 'لبه زیرین ورق گاست با جوش گوشه دوطرفه به بال تیر جوش داده می‌شود.',
        descEn: 'Double-sided fillet welds connect the gusset base to the beam top flange.',
      },
      {
        titleFa: 'نزدیک شدن مهاربند در امتداد خط کار',
        titleEn: 'Aligning Diagonal HSS Brace on Work Line',
        descFa: 'عضو مهاربند (HSS) در امتداد خط کار روی ورق گاست قرار می‌گیرد.',
        descEn: 'Diagonal HSS brace centers directly along the connection work line.',
      },
      {
        titleFa: 'نصب ورق‌های اتصال و پیچ‌های مهاربند',
        titleEn: 'Installing Splice Plates & Brace Bolts',
        descFa: 'ورق‌های اتصال و پیچ‌های پرمقاومت نیروی محوری مهاربند را به گاست منتقل می‌کنند.',
        descEn: 'Double splice plates and high-strength bolts transfer axial brace load in double shear.',
      },
      {
        titleFa: 'مسیر انتقال نیروی محوری (بخش ویتمور)',
        titleEn: 'Whitmore Section Axial Load Dispersion',
        descFa: 'نیروی محوری مهاربند در زاویه ۳۰ درجه (عرض مؤثر ویتمور) در ورق گاست پخش شده و به بال تیر می‌رسد.',
        descEn: 'Axial brace load disperses at 30° (Whitmore width) through the gusset into the beam.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های مهاربند تحت برش دوطرفه ناشی از نیروی محوری کششی یا فشاری مهاربند قرار دارند.',
      boltsEn: 'Brace bolts act in double shear under reversing tension and compression cycles.',
      platesFa: 'ورق گاست تحت کشش، فشار و کمانش خارج از صفحه در عرض مؤثر ویتمور (Whitmore Section) کنترل می‌شود.',
      platesEn: 'Gusset plate is checked for Whitmore yielding, block shear, and out-of-plane buckling.',
      weldsFa: 'جوش اتصال گاست به تیر تحت برش افقی و کشش/فشار عمودی ناشی از تجزیه نیروی مهاربند است.',
      weldsEn: 'Gusset-to-beam welds resist combined horizontal shear and vertical tension/compression.',
    },
    guide: {
      componentsFa: 'تیر قاب، ورق گاست، عضو مهاربند قطری، ورق‌های اتصال/پیچ‌ها و جوش گاست به تیر.',
      componentsEn: 'Frame beam, gusset plate, diagonal HSS brace, double splice plates, bolts, and beam welds.',
      applicationFa: 'قاب‌های مهاربندی شورون (V یا هشتی) و مهاربندی‌های همگرا (OCBF / SCBF).',
      applicationEn: 'Chevron (V / Inverted-V) and concentrically braced frames (OCBF / SCBF).',
      seismicFa: 'در قاب مهاربندی ویژه (SCBF) رعایت فاصله آزاد 2t برای تشکیل مفصل پلاستیک خارج از صفحه روی ورق گاست الزامی است.',
      seismicEn: 'SCBF detailing mandates a 2t linear clearance zone on the gusset for ductile out-of-plane brace buckling.',
      loadPathFa: 'نیروی محوری P مهاربند → پیچ‌ها → ورق گاست (عرض ویتمور) → جوش گاست → تیر.',
      loadPathEn: 'Axial brace force P → double-shear bolts → Whitmore gusset zone → fillet welds → beam.',
      prosConsFa: 'مزایا: انتقال مؤثر نیروی جانبی و سختی بالا. محدودیت‌ها: نیاز به کنترل گسیختگی برشی-بلوکی و کمانش گاست.',
      prosConsEn: 'Pros: High lateral stiffness and efficient axial transfer. Cons: Requires Whitmore and block-shear checks.',
      comparisonFa: 'در اتصال صرفاً به تیر (مانند مهاربند شورون)، تیر باید برای نیروی نامتعادل عمودی پس از کمانش مهاربند فشاری طراحی شود.',
      comparisonEn: 'In chevron frames, the beam must resist unbalanced vertical load after compression brace buckling.',
      executionFa: 'کنترل هم‌راستایی محور مهاربند با مرکز هندسی پیچ‌ها برای حذف خروج از مرکزیت ضروری است.',
      executionEn: 'Align brace centroid with bolt-group centroid to prevent shear-lag and bending.',
      mistakesFa: 'نادیده گرفتن فاصله آزاد 2t که منجر به پارگی جوش گاست در زلزله می‌شود.',
      mistakesEn: 'Omitting the 2t hinge-zone clearance, causing brittle gusset-weld tearing during buckling.',
    },
  },
  {
    id: 'x-bracing',
    cat: 'bracing',
    codeRef: 'AISC 341 (X-Bracing)',
    nameFa: 'اتصال مهاربند ضربدری (X-Bracing)',
    nameEn: 'X-Bracing Mid-Intersection & Center Gusset',
    steps: [
      {
        titleFa: 'عضو مهاربند قطری پیوسته',
        titleEn: 'Continuous Diagonal Brace Member',
        descFa: 'یکی از دو قطر مهاربند ضربدری به‌صورت یکپارچه و پیوسته از محل تقاطع عبور می‌کند.',
        descEn: 'One diagonal runs continuously through the mid-bay intersection.',
      },
      {
        titleFa: 'قطعات مهاربند قطری دوم (منقطع)',
        titleEn: 'Interrupted Second Diagonal Segments',
        descFa: 'مهاربند قطری دوم در محل تقاطع به دو بخش تقسیم می‌شود تا بدون تداخل هندسی متصل شود.',
        descEn: 'The crossing diagonal is split cleanly at the intersection to stay coplanar.',
      },
      {
        titleFa: 'قرارگیری ورق‌های وصله مرکزی',
        titleEn: 'Double Center Intersection Plates',
        descFa: 'دو ورق وصله مرکزی در جلو و پشت محل تقاطع قرار می‌گیرند.',
        descEn: 'Twin diamond gusset splice plates sandwich both diagonals front and back.',
      },
      {
        titleFa: 'نصب پیچ‌های اتصال هر دو قطر',
        titleEn: 'Installing Center Splice Bolts',
        descFa: 'پیچ‌های پرمقاومت هر دو عضو قطری را از طریق ورق‌های وصله به یکدیگر متصل می‌کنند.',
        descEn: 'High-strength bolts restore full axial continuity across the interrupted brace.',
      },
      {
        titleFa: 'اتصال ضربدری کامل‌شده',
        titleEn: 'Completed X-Bracing Intersection',
        descFa: 'اتصال میانی طول مؤثر کمانش مهاربند فشاری را به نصف کاهش می‌دهد.',
        descEn: 'Mid-span bracing halves the effective buckling length KL of the compression diagonal.',
      },
      {
        titleFa: 'عملکرد متقابل کشش و فشار',
        titleEn: 'Opposing Tension/Compression Bracing Action',
        descFa: 'یک قطر در کشش و قطر دیگر در فشار قرار می‌گیرد؛ قطر کششی نقطه تقاطع را مهار کرده و طول کمانش قطر فشاری را نصف می‌کند.',
        descEn: 'The tension diagonal braces the center node laterally, stabilizing the compression diagonal.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های مهاربند منقطع تمام نیروی محوری آن را از طریق برش دوطرفه به ورق‌های وصله منتقل می‌کنند.',
      boltsEn: 'Splice bolts develop the full expected axial strength of the interrupted brace in double shear.',
      platesFa: 'ورق‌های وصله مرکزی پیوستگی محوری عضو منقطع را برقرار کرده و اتصال دو قطر را تأمین می‌کنند.',
      platesEn: 'Double splice plates bridge axial force smoothly across the continuous member.',
      weldsFa: 'مدل پیچی نیاز به جوشکاری در ارتفاع را حذف می‌کند.',
      weldsEn: 'All-bolted center splice eliminates overhead field welding at mid-bay height.',
    },
    guide: {
      componentsFa: 'عضو قطری پیوسته، دو قطعه عضو قطری منقطع، دو ورق وصله مرکزی و پیچ‌های پرمقاومت.',
      componentsEn: 'Continuous brace, two interrupted brace segments, two center gusset plates, and bolts.',
      applicationFa: 'مهاربندی‌های ضربدری در قاب‌های فولادی و بادبندهای سقفی.',
      applicationEn: 'Multi-story X-braced seismic frames and industrial roof/wall bracing.',
      seismicFa: 'در قاب‌های SCBF اتصال میانی باید ظرفیت انتقال نیروی کششی و فشاری مورد انتظار مهاربند منقطع را داشته باشد.',
      seismicEn: 'In SCBFs, the mid-splice must resist expected brace yield tension and flexural buckling demands.',
      loadPathFa: 'نیروی عضو پیوسته مستقیم عبور می‌کند؛ نیروی عضو منقطع از طریق پیچ‌ها و ورق‌های وصله به نیمه مقابل منتقل می‌شود.',
      loadPathEn: 'Continuous brace runs straight through; interrupted brace bridges across via double splice plates.',
      prosConsFa: 'مزایا: نصف شدن طول کمانش مهاربند فشاری و رفتار متقارن در زلزله. محدودیت‌ها: نیاز به دقت برش در مرکز دهانه.',
      prosConsEn: 'Pros: Halves compression KL and gives symmetric lateral response. Cons: Precision mid-span fit-up.',
      comparisonFa: 'نسبت به مهاربند قطری تک، سختی و ظرفیت فشاری بسیار بیشتری دارد.',
      comparisonEn: 'Much higher buckling capacity and lateral stiffness than single-diagonal bracing.',
      executionFa: 'ضخامت ورق‌های وصله باید حداقل معادل ظرفیت کششی مورد انتظار عضو منقطع باشد.',
      executionEn: 'Size splice plates for full expected brace tension and out-of-plane bending.',
      mistakesFa: 'اتصال ضعیف عضو منقطع با تعداد پیچ ناکافی یا عدم رعایت تقارن ورق‌های وصله.',
      mistakesEn: 'Under-bolting the interrupted brace or using an eccentric single-sided plate.',
    },
  },
  {
    id: 'gusset-beam-column',
    cat: 'bracing',
    codeRef: 'AISC Manual Part 13 (UFM)',
    nameFa: 'اتصال مهاربند به تیر و ستون (گوشه)',
    nameEn: 'Beam-Column-Brace Corner Gusset (UFM)',
    steps: [
      {
        titleFa: 'تلاقی تیر و ستون در قاب مهاربندی‌شده',
        titleEn: 'Beam-Column Node in Braced Frame',
        descFa: 'ستون و تیر در گره قاب مهاربندی همگرا (CBF) به یکدیگر متصل هستند.',
        descEn: 'Column and collector beam meet at the corner work point of a CBF bay.',
      },
      {
        titleFa: 'نصب ورق گاست گوشه',
        titleEn: 'Positioning Corner Gusset Plate',
        descFa: 'ورق گاست در گوشه تلاقی تیر و ستون قرار می‌گیرد تا نیروی محوری مهاربند را به هر دو عضو توزیع کند.',
        descEn: 'Corner gusset fits snugly in the beam-column corner to split axial load.',
      },
      {
        titleFa: 'جوشکاری دوطرفه ورق گاست به تیر و ستون',
        titleEn: 'Double-Sided UFM Fillet Welds',
        descFa: 'لبه‌های ورق گاست با جوش گوشه دوطرفه به بال ستون و بال تیر متصل می‌شوند (روش نیروی یکنواخت UFM).',
        descEn: 'Double-sided fillet welds connect both gusset interfaces per the Uniform Force Method (UFM).',
      },
      {
        titleFa: 'نزدیک شدن عضو مهاربند قطری',
        titleEn: 'Aligning Brace on Work Point',
        descFa: 'عضو مهاربند قطری در امتداد خط کار (Work Point) به سمت ورق گاست هدایت می‌شود.',
        descEn: 'Diagonal HSS brace aligns precisely toward the beam-column work point.',
      },
      {
        titleFa: 'نصب ورق‌های اتصال و پیچ‌های مهاربند',
        titleEn: 'Installing Brace Splice Plates & Bolts',
        descFa: 'ورق‌های اتصال و پیچ‌های پرمقاومت، مهاربند را به ورق گاست متصل می‌کنند.',
        descEn: 'Double splice plates and bolts secure the brace to the gusset.',
      },
      {
        titleFa: 'مسیر انتقال نیروی محوری مهاربند',
        titleEn: 'UFM Force Decomposition into Beam & Column',
        descFa: 'نیروی محوری مهاربند از طریق پیچ‌ها به ورق گاست و سپس به مؤلفه‌های افقی (تیر) و عمودی (ستون) تجزیه می‌شود.',
        descEn: 'Brace axial force resolves into equilibrium horizontal/vertical interface forces on beam and column.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های اتصال مهاربند تحت برش دوطرفه ناشی از نیروی محوری مهاربند هستند.',
      boltsEn: 'Brace bolts act in double shear transferring full axial tension/compression.',
      platesFa: 'ورق گاست تحت کشش/فشار، برش و کمانش خارج از صفحه قرار می‌گیرد.',
      platesEn: 'Corner gusset resists combined axial dispersion, interface shear, and out-of-plane buckling.',
      weldsFa: 'جوش‌های دوطرفه گاست به تیر و ستون بر اساس روش نیروی یکنواخت (UFM) در AISC Manual طراحی می‌شوند.',
      weldsEn: 'Double-sided interface welds are designed via AISC Uniform Force Method to eliminate interface moments.',
    },
    guide: {
      componentsFa: 'ستون، تیر، ورق گاست گوشه، عضو مهاربند قطری، ورق‌های اتصال/پیچ‌ها و جوش‌های دوطرفه UFM.',
      componentsEn: 'Column, beam, corner gusset, diagonal brace, splice plates, bolts, and UFM double fillet welds.',
      applicationFa: 'سیستم‌های قاب مهاربندی همگرای معمولی (OCBF) و ویژه (SCBF).',
      applicationEn: 'Primary corner joint in OCBF and SCBF lateral load-resisting systems.',
      seismicFa: 'در SCBF رعایت خط آزاد خمش خطی (2t) یا بیضوی (8t) روی ورق گاست برای کمانش نرم مهاربند الزامی است.',
      seismicEn: 'SCBF requires either 2t linear or 8t elliptical clearance fold line for ductile out-of-plane buckling.',
      loadPathFa: 'نیروی محوری مهاربند → پیچ‌ها → ورق گاست → تجزیه به برش و نیروی محوری در لبه‌های تیر و ستون.',
      loadPathEn: 'Brace axial force → bolts → gusset → UFM interface forces into beam and column.',
      prosConsFa: 'مزایا: سختی جانبی بسیار بالا و طراحی اقتصادی. محدودیت‌ها: اشغال فضای معماری در گوشه‌ها.',
      prosConsEn: 'Pros: Very high stiffness and economical steel tonnage. Cons: Architectural space in frame corners.',
      comparisonFa: 'در اتصال گوشه، هم تیر و هم ستون در دریافت نیروی گاست مشارکت دارند که ابعاد جوش را بهینه می‌کند.',
      comparisonEn: 'Sharing load between beam and column optimizes gusset size and weld lengths.',
      executionFa: 'تقاطع محورهای مرکزی تیر، ستون و مهاربند در یک نقطه (Work Point) از لنگرهای خروج از مرکزیت جلوگیری می‌کند.',
      executionEn: 'Intersect member centerlines at a common work point to eliminate unintended joint moments.',
      mistakesFa: 'عدم رعایت فاصله آزاد 2t و عدم کنترل نیروی محوری اضافی در اتصال تیر به ستون.',
      mistakesEn: 'Ignoring 2t/8t clearance or omitting the UFM horizontal transfer force at the beam-to-column connection.',
    },
  },
  {
    id: 'gusset-bolted-welded',
    cat: 'bracing',
    codeRef: 'AISC 360 Sec. J1.8 (Hybrid)',
    nameFa: 'اتصال ورق گاست با پیچ و جوش ترکیبی',
    nameEn: 'Hybrid Bolted-to-Column & Welded-to-Beam Gusset',
    steps: [
      {
        titleFa: 'ستون، تیر و آماده شدن گره',
        titleEn: 'Framing Setup for Hybrid Erection',
        descFa: 'برای سرعت نصب کارگاهی، از ترکیب جوش کارخانه‌ای به تیر و اتصال پیچی کارگاهی به ستون استفاده می‌شود.',
        descEn: 'Combines shop-welded gusset-to-beam fabrication with field-bolted column attachment.',
      },
      {
        titleFa: 'جوشکاری کارخانه‌ای گاست به بال تیر',
        titleEn: 'Shop-Welding Gusset Plate to Beam',
        descFa: 'ورق گاست در کارخانه با جوش گوشه دوطرفه به بال تیر جوش داده می‌شود.',
        descEn: 'The gusset plate is shop-welded with double-sided fillet welds directly to the beam flange.',
      },
      {
        titleFa: 'نصب جفت نبشی اتصال گاست به ستون',
        titleEn: 'Double Clip Angles on Vertical Gusset Edge',
        descFa: 'جفت نبشی اتصال در دو طرف لبه عمودی گاست برای اتصال پیچی متقارن به بال ستون نصب می‌شوند.',
        descEn: 'Symmetric double clip angles frame both sides of the gusset vertical edge for concentric field bolting.',
      },
      {
        titleFa: 'نصب پیچ‌های اتصال گاست به نبشی و ستون',
        titleEn: 'Field Bolting Angles to Column & Gusset',
        descFa: 'پیچ‌های پرمقاومت نبشی‌ها را به ورق گاست و بال ستون متصل می‌کنند تا جوشکاری کارگاهی روی ستون حذف شود.',
        descEn: 'High-strength bolts connect the clip angles to both the gusset and column flange without field welding.',
      },
      {
        titleFa: 'اتصال جوشی مهاربند قطری به گاست',
        titleEn: 'Welding Diagonal Brace to Gusset',
        descFa: 'عضو مهاربند قطری با جوش گوشه دوطرفه به ورق گاست متصل می‌شود.',
        descEn: 'Diagonal HSS brace slots over and welds to the gusset plate with fillet welds.',
      },
      {
        titleFa: 'مسیر انتقال نیرو در اتصال ترکیبی',
        titleEn: 'Hybrid Bolted/Welded Force Split',
        descFa: 'نیروی مهاربند از طریق جوش وارد گاست شده و از طریق پیچ به ستون و از طریق جوش کارخانه‌ای به تیر منتقل می‌شود.',
        descEn: 'Brace load enters via weld, splitting cleanly into field bolts at the column and shop welds at the beam.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های اتصال گاست به ستون نیروی برشی عمودی را به بال ستون منتقل می‌کنند.',
      boltsEn: 'Column flange bolts transfer the vertical interface shear cleanly without field welding.',
      platesFa: 'ورق گاست و جفت نبشی اتصال، هماهنگی متقارن بین بخش جوشی و پیچی را برقرار می‌کنند.',
      platesEn: 'Symmetric double clip angles avoid out-of-plane eccentricity at the column interface.',
      weldsFa: 'جوش‌های کارخانه‌ای گاست به تیر و مهاربند به گاست در محیط کنترل‌شده با کیفیت بالا اجرا می‌شوند.',
      weldsEn: 'Double-sided fillet welds at beam and brace interfaces operate on separate planes from column bolts.',
    },
    guide: {
      componentsFa: 'ستون، تیر، ورق گاست، جفت نبشی اتصال پیچی، پیچ‌های گاست و ستون، جوش کارخانه‌ای به تیر و جوش مهاربند.',
      componentsEn: 'Column, beam, gusset, double clip angles, gusset/column bolts, and shop/brace fillet welds.',
      applicationFa: 'پروژه‌هایی که نیاز به حذف جوشکاری سقفی در کارگاه و حفظ سرعت نصب دارند.',
      applicationEn: 'Projects seeking fast bolted erection on column faces while keeping shop-welded beam subassemblies.',
      seismicFa: 'طبق AISC 360 بخش J1.8، در یک صفحه برش مشترک، پیچ‌های معمولی و جوش نباید به‌صورت هم‌زمان بار را تقسیم کنند مگر در شرایط لغزش بحرانی.',
      seismicEn: 'Per AISC 360 J1.8, bolts and welds act on separate interfaces here—never share one plane unless slip-critical.',
      loadPathFa: 'مهاربند → جوش مهاربند → ورق گاست → پیچ‌های نبشی و ستون (مؤلفه عمودی) و جوش تیر (مؤلفه افقی).',
      loadPathEn: 'Brace → brace welds → gusset → clip-angle bolts (column) + shop welds (beam).',
      prosConsFa: 'مزایا: حذف جوشکاری کارگاهی روی ستون و کنترل کیفیت عالی. محدودیت‌ها: نیاز به دقت در هم‌راستایی سوراخ‌های ستون.',
      prosConsEn: 'Pros: Eliminates field welding on columns. Cons: Tight hole alignment tolerance on column flanges.',
      comparisonFa: 'برخلاف گاست تمام‌جوشی، امکان تنظیم کارگاهی و نصب سریع‌تر در ارتفاع را فراهم می‌کند.',
      comparisonEn: 'Faster elevated field fit-up than all-welded corner gussets.',
      executionFa: 'تفکیک کامل مسیرهای جوشی (در کارخانه) و پیچی (در کارگاه) بهترین رویکرد اجرایی است.',
      executionEn: 'Keep shop welds and field bolts on distinct, clearly detailed interfaces.',
      mistakesFa: 'ترکیب غیرمجاز جوش و پیچ تمام‌تماس در یک صفحه برش واحد برای تقسیم یک نیروی مشترک.',
      mistakesEn: 'Combining bearing-type bolts and fillet welds on the exact same faying plane.',
    },
  },

  // =========================================================================
  // D. SPLICE CONNECTIONS (3)
  // =========================================================================
  {
    id: 'beam-splice',
    cat: 'splice',
    codeRef: 'AISC Manual Part 14 (Beam Splice)',
    nameFa: 'وصله تیر با ورق‌های بال و جان',
    nameEn: 'Bolted Beam Flange & Web Splice',
    steps: [
      {
        titleFa: 'دو قطعه تیر هم‌محور',
        titleEn: 'Aligned Left & Right Beam Segments',
        descFa: 'دو قطعه تیر در ناحیه‌ای با لنگر کمتر (نزدیک نقطه عطف) برای اتصال هم‌محور می‌شوند.',
        descEn: 'Two beam segments align near an inflection point where bending demands are reduced.',
      },
      {
        titleFa: 'نصب ورق‌های وصله بال بالا و پایین',
        titleEn: 'Top & Bottom Flange Splice Plates',
        descFa: 'ورق‌های وصله بال روی بال‌های بالا و پایین دو تیر قرار می‌گیرند تا پیوستگی خمشی برقرار شود.',
        descEn: 'Flange splice plates bridge across top and bottom flanges to restore bending continuity.',
      },
      {
        titleFa: 'نصب دو ورق وصله جان',
        titleEn: 'Double Web Splice Plates',
        descFa: 'دو ورق وصله جان در دو طرف جان تیرها قرار می‌گیرند تا نیروی برشی را منتقل کنند.',
        descEn: 'Twin web splice plates sandwich the web on both sides to carry beam shear.',
      },
      {
        titleFa: 'نصب پیچ‌های پرمقاومت بال و جان',
        titleEn: 'Installing Slip-Critical Flange & Web Bolts',
        descFa: 'پیچ‌های پرمقاومت لغزش‌بحرانی (Slip-Critical) نصب و پیش‌تنیده می‌شوند.',
        descEn: '22 slip-critical high-strength bolts clamp flange and web splice plates without slip.',
      },
      {
        titleFa: 'وصله تیر کامل‌شده',
        titleEn: 'Completed Full-Strength Beam Splice',
        descFa: 'وصله پیچی تمام‌مقاومت تیر آماده انتقال لنگر و برش است.',
        descEn: 'Full-capacity field-bolted beam splice ready for continuous span action.',
      },
      {
        titleFa: 'مسیر انتقال لنگر و برش در وصله',
        titleEn: 'Moment & Shear Continuity Across Splice',
        descFa: 'کشش و فشار بال‌ها از طریق برش پیچ‌ها به ورق‌های بال، و نیروی برشی از طریق ورق‌های جان عبور می‌کند.',
        descEn: 'Flange couple crosses through flange plates; vertical shear crosses through double web plates.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های بال تحت برش (انتقال لنگر) و پیچ‌های جان تحت برش دوطرفه (انتقال برش) قرار دارند.',
      boltsEn: 'Flange bolts transfer bending couple in shear; web bolts transfer vertical shear in double shear.',
      platesFa: 'ورق‌های بال نیروی کششی/فشاری لنگر و ورق‌های جان نیروی برشی را حمل می‌کنند.',
      platesEn: 'Flange plates bridge tension/compression; twin web plates bridge shear and web moment.',
      weldsFa: 'این مدل تماماً پیچی است تا نصب در ارتفاع سریع و ایمن باشد.',
      weldsEn: 'All-bolted design avoids overhead field welding on long-span girders.',
    },
    guide: {
      componentsFa: 'دو قطعه تیر، ورق‌های وصله بال (بالا و پایین)، دو ورق وصله جان و ۲۲ عدد پیچ پرمقاومت پیش‌تنیده.',
      componentsEn: 'Two beam segments, top/bottom flange plates, double web plates, and 22 slip-critical bolts.',
      applicationFa: 'تیرهای دهانه بلند، پل‌های فولادی و تیرهای یکسره.',
      applicationEn: 'Long-span floor girders, continuous beams, and steel highway bridges.',
      seismicFa: 'در قاب‌های خمشی لرزه‌ای، وصله تیر باید خارج از ناحیه مفصل پلاستیک قرار گیرد.',
      seismicEn: 'Locate beam splices well outside seismic plastic-hinge zones.',
      loadPathFa: 'بال تیر چپ → پیچ‌های بال → ورق‌های بال → بال تیر راست؛ جان چپ → ورق‌های جان → جان راست.',
      loadPathEn: 'Flange-to-flange via flange splice plates; web-to-web via double web plates.',
      prosConsFa: 'مزایا: اجرای کارگاهی سریع و کنترل کیفیت آسان. محدودیت‌ها: تعداد زیاد پیچ و بیرون‌زدگی ورق روی بال بالا.',
      prosConsEn: 'Pros: Rapid field assembly and easy inspection. Cons: High bolt count and raised top plate.',
      comparisonFa: 'نسبت به وصله جوشی CJP به جوشکاری حساس کارگاهی و تست UT نیازی ندارد.',
      comparisonEn: 'Eliminates field CJP welding and ultrasonic testing required by welded splices.',
      executionFa: 'استفاده از اتصال لغزش‌بحرانی (Slip-Critical) مانع از خیز اضافی تیر می‌شود.',
      executionEn: 'Specify slip-critical faying surfaces to prevent service-load deflection from bolt slip.',
      mistakesFa: 'قرار دادن وصله تیر در محل حداکثر لنگر خمشی یا ناحیه مفصل پلاستیک.',
      mistakesEn: 'Placing a bolted splice at mid-span maximum moment or inside a seismic hinge zone.',
    },
  },
  {
    id: 'column-splice',
    cat: 'splice',
    codeRef: 'AISC 360 J5 / AISC 341',
    nameFa: 'وصله ستون با ورق‌های اتصال و پرکننده',
    nameEn: 'Bolted Column Splice with Filler Plates',
    steps: [
      {
        titleFa: 'ستون پایینی و ستون بالایی',
        titleEn: 'Lower & Upper Column Shafts',
        descFa: 'وصله ستون معمولاً حدود ۱.۲ متر بالاتر از تراز کف طبقه اجرا می‌شود تا از ناحیه لنگر حداکثر دور باشد.',
        descEn: 'Column splice positioned ~1.2 m (4 ft) above the finished floor, clear of beam-column joints.',
      },
      {
        titleFa: 'ورق‌های پرکننده (Filler Plates)',
        titleEn: 'Installing Column Depth Filler Plates',
        descFa: 'انتهای دو ستون ماشین‌کاری می‌شوند و ورق‌های پرکننده اختلاف عمق بین ستون سنگین پایینی و ستون سبک‌تر بالایی را جبران می‌کنند.',
        descEn: 'Filler plates shim the nominal depth difference between heavier lower and lighter upper column sections.',
      },
      {
        titleFa: 'نصب ورق‌های وصله بال و جان',
        titleEn: 'Flange & Double Web Splice Plates',
        descFa: 'ورق‌های وصله روی بال‌ها و جان دو ستون برای حفظ هم‌محوری و انتقال لنگر/برش قرار می‌گیرند.',
        descEn: 'Flange and double web splice plates align both shafts for axial, shear, and moment continuity.',
      },
      {
        titleFa: 'نصب پیچ‌های پرمقاومت بال و جان ستون',
        titleEn: 'Bolting Flange & Web Splice Groups',
        descFa: 'پیچ‌های پرمقاومت روی هر دو بال و همچنین جان ستون بسته شده و پیوستگی ستون را تثبیت می‌کنند.',
        descEn: 'High-strength bolts secure both flange plates (16 bolts) and double web splice plates (6 bolts).',
      },
      {
        titleFa: 'وصله ستون کامل‌شده',
        titleEn: 'Completed Multi-Story Column Splice',
        descFa: 'پیوستگی محوری، برشی و خمشی ستون در ارتفاع ساختمان برقرار شده است.',
        descEn: 'Full axial, shear, and seismic uplift continuity established between tiers.',
      },
      {
        titleFa: 'مسیر انتقال نیروی فشاری و لنگر',
        titleEn: 'Direct Milled Bearing & Tension Continuity',
        descFa: 'بخش عمده فشار مستقیماً از تماس ماشین‌کاری‌شده عبور می‌کند؛ ورق‌ها و پیچ‌ها در برابر لنگر، برش و کشش زلزله مقاومت می‌کنند.',
        descEn: 'Gravity compression bears across milled ends; splice plates and bolts carry shear, bending, and net uplift.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های وصله بال و جان نیروی کششی ناشی از لنگر یا کشش خالص زلزله و همچنین برش ستون را منتقل می‌کنند.',
      boltsEn: 'Flange bolts resist tension/moment while web bolts carry strong-axis shear across the splice.',
      platesFa: 'ورق‌های بال، جان و پرکننده‌ها پیوستگی خمشی و برشی ستون را حفظ می‌کنند.',
      platesEn: 'Filler plates require AISC J5.2 shear-strength reduction if undeveloped past the splice.',
      weldsFa: 'در این نسخه پیچی است؛ در ستون‌های لرزه‌ای سنگین می‌تواند همراه با جوش شیاری باشد.',
      weldsEn: 'All-bolted tier splice; heavy seismic columns may also use CJP welded splices.',
    },
    guide: {
      componentsFa: 'ستون پایینی، ستون بالایی، ورق‌های پرکننده (Filler)، دو ورق وصله بال، دو ورق وصله جان و ۲۲ عدد پیچ پرمقاومت.',
      componentsEn: 'Lower/upper columns, filler plates, two flange splice plates, two web splice plates, and 22 bolts.',
      applicationFa: 'اتصال قطعات ستون در ساختمان‌های چندطبقه (معمولاً هر ۲ یا ۳ طبقه).',
      applicationEn: 'Multi-story steel column tier splices typically placed every 2–3 stories.',
      seismicFa: 'طبق AISC 341، در قاب‌های SMF و SCBF وصله ستون باید حداقل ۱.۲ متر بالاتر از کف قرار گیرد و ظرفیت کششی/برشی بالایی داشته باشد.',
      seismicEn: 'AISC 341 locates seismic column splices >= 4 ft above floor and enforces elevated shear/flexural strength.',
      loadPathFa: 'فشار مستقیم از تماس ماشین‌کاری‌شده؛ لنگر، برش و کشش از طریق ورق‌های وصله بال و جان و پیچ‌ها.',
      loadPathEn: 'Compression via milled bearing; shear, moment, and net tension via flange/web plates and bolts.',
      prosConsFa: 'مزایا: نصب سریع و ایمن ستون بالایی. محدودیت‌ها: نیاز به ورق‌های پرکننده (Filler) در صورت تغییر سایز ستون.',
      prosConsEn: 'Pros: Rapid safe erection of upper column tiers. Cons: Filler plate reduction checks when section size drops.',
      comparisonFa: 'نصب بسیار سریع‌تری نسبت به وصله تمام‌جوشی دارد.',
      comparisonEn: 'Much faster erection and safer temporary stability than field-welded column splices.',
      executionFa: 'سطح تماس دو ستون باید طبق AISC 360 بخش M2.6 کاملاً هموار و ماشین‌کاری‌شده باشد.',
      executionEn: 'Mill column ends flat per AISC 360 M2.6 for full contact bearing.',
      mistakesFa: 'قرار دادن وصله ستون دقیقاً در تراز کف یا حذف پیچ‌های جان در ستون‌های با برش بالا.',
      mistakesEn: 'Locating splices at floor level or omitting web bolts under high seismic column shear.',
    },
  },
  {
    id: 'hybrid-splice',
    cat: 'splice',
    codeRef: 'AISC Manual Part 14 (Hybrid)',
    nameFa: 'وصله ترکیبی (جان پیچی + بال جوش CJP)',
    nameEn: 'Hybrid Bolted Web & CJP Welded Flange Splice',
    steps: [
      {
        titleFa: 'دو قطعه تیر آماده وصله ترکیبی',
        titleEn: 'Beveled Beam Segments Aligned',
        descFa: 'در وصله ترکیبی، بال‌ها برای صلبیت حداکثری جوش شده و جان برای سرعت نصب پیچ می‌شود.',
        descEn: 'Combines field-bolted web alignment with flush CJP flange groove welds.',
      },
      {
        titleFa: 'نصب ورق‌های وصله جان',
        titleEn: 'Double Web Splice Plates',
        descFa: 'دو ورق وصله جان در دو طرف جان تیر قرار می‌گیرند تا هنگام نصب کارگاهی دو تیر را هم‌محور نگه دارند.',
        descEn: 'Twin web splice plates hold both beam segments aligned during erection.',
      },
      {
        titleFa: 'نصب پیچ‌های برشی جان',
        titleEn: 'Bolting Web Shear Splice',
        descFa: 'پیچ‌های پرمقاومت جان بسته شده و نیروی برشی تیر را به‌طور کامل منتقل می‌کنند.',
        descEn: 'Six double-shear web bolts transfer full vertical beam shear cleanly.',
      },
      {
        titleFa: 'اجرای جوش شیاری CJP در بال‌ها',
        titleEn: 'Full-Penetration CJP Flange Welds',
        descFa: 'بال‌های بالا و پایین با جوش شیاری نفوذ کامل (CJP) به یکدیگر جوش داده می‌شوند تا ۱۰۰٪ ظرفیت خمشی تأمین شود.',
        descEn: 'Top and bottom flanges receive flush CJP groove welds developing 100% bending capacity.',
      },
      {
        titleFa: 'وصله ترکیبی کامل‌شده',
        titleEn: 'Completed Flush-Flange Hybrid Splice',
        descFa: 'وصله یکپارچه بدون بیرون‌زدگی روی بال‌ها (مناسب برای اجرای عرشه فولادی) تکمیل شد.',
        descEn: 'Flush top flange accommodates metal deck/slab seating with zero bolt-head interference.',
      },
      {
        titleFa: 'مسیر انتقال لنگر (جوش) و برش (پیچ)',
        titleEn: 'Decoupled Moment (Weld) & Shear (Bolt) Path',
        descFa: 'لنگر خمشی به‌صورت مستقیم از طریق جوش CJP بال‌ها و نیروی برشی از طریق ورق‌ها و پیچ‌های جان منتقل می‌شود.',
        descEn: 'Moment flows straight through CJP flange welds while shear passes through the bolted web plates.',
      },
    ],
    behavior: {
      boltsFa: 'پیچ‌های جان تحت برش دوطرفه قرار داشته و کل نیروی برشی تیر را بدون تداخل با جوش بال منتقل می‌کنند.',
      boltsEn: 'Web bolts carry full beam shear in double shear completely independent of flange welds.',
      platesFa: 'ورق‌های جان هم‌ترازی دقیق دو تیر را پیش از جوشکاری تضمین می‌کنند.',
      platesEn: 'Double web plates maintain precise root gap alignment prior to flange welding.',
      weldsFa: 'جوش CJP بال‌ها سطح صافی روی بال بالایی ایجاد می‌کند و انتقال تنش کششی و فشاری را مستقیم انجام می‌دهد.',
      weldsEn: 'Flush CJP flange welds eliminate cover plates and transfer axial flange stress directly.',
    },
    guide: {
      componentsFa: 'دو قطعه تیر، جوش‌های CJP در بال بالا و پایین، دو ورق وصله جان و پیچ‌های برشی جان.',
      componentsEn: 'Two beam segments, top/bottom CJP flange welds, double web plates, and 6 web shear bolts.',
      applicationFa: 'تیرهای سقف با عرشه فولادی یا پل‌هایی که وجود ورق و سرپیچ روی بال بالایی مزاحم است.',
      applicationEn: 'Composite metal-deck floors and bridges requiring flush top flanges.',
      seismicFa: 'چون مسیر لنگر (جوش بال) و مسیر برش (پیچ جان) از هم تفکیک شده‌اند، رفتار بسیار شفافی دارد.',
      seismicEn: 'Cleanly separated moment and shear paths provide transparent seismic behavior.',
      loadPathFa: 'نیروی کششی و فشاری بال‌ها → جوش CJP بال؛ نیروی برشی → پیچ‌ها و ورق‌های جان.',
      loadPathEn: 'Flange tension/compression → CJP flange welds; vertical shear → bolted web splice.',
      prosConsFa: 'مزایا: سطح کاملاً صاف روی بال‌ها، مصرف کمتر ورق و پیچ. محدودیت‌ها: نیاز به جوشکاری CJP و تست UT در کارگاه.',
      prosConsEn: 'Pros: Flush top flange, fewer plates/bolts. Cons: Requires field CJP welding and UT inspection.',
      comparisonFa: 'نسبت به وصله تمام‌پیچی، ظاهر تمیزتر و ارتفاع موضعی کمتر دارد اما نیازمند جوشکاری کارگاهی است.',
      comparisonEn: 'Cleaner flush profile than an all-bolted splice, trading bolt count for field CJP welds.',
      executionFa: 'اجرای تست التراسونیک (UT) روی جوش‌های CJP بال الزامی است.',
      executionEn: 'Perform 100% UT inspection on CJP flange groove welds and sequence passes to limit shrinkage.',
      mistakesFa: 'سفت کردن نهایی پیچ‌های جان پیش از اتمام انقباض حرارتی جوش بال که باعث ایجاد تنش پسماند بالا می‌شود.',
      mistakesEn: 'Fully tightening web bolts before CJP flange weld shrinkage completes, locking in residual tension.',
    },
  },

  // =========================================================================
  // E. COLUMN BASE & FOUNDATION (1 — AISC Design Guide 1)
  // =========================================================================
  {
    id: 'column-base-plate',
    cat: 'base',
    codeRef: 'AISC Design Guide 1',
    nameFa: 'صفحه ستون، میل‌مهار و پد گروت (Base Plate)',
    nameEn: 'Column Base Plate, Anchor Rods & Grout Pad',
    steps: [
      {
        titleFa: 'فونداسیون بتنی و پد گروت بدون انقباض',
        titleEn: 'Concrete Pedestal & Non-Shrink Grout Pad',
        descFa: 'فونداسیون بتنی و لایه گروت بدون انقباض (۲۵ تا ۵۰ میلی‌متر) برای تراز دقیق و انتقال یکنواخت فشار صفحه‌ستون آماده می‌شوند.',
        descEn: 'Concrete pedestal topped with a 25–50 mm non-shrink grout pad distributes bearing stresses uniformly.',
      },
      {
        titleFa: 'قرارگیری میل‌مهارهای فولادی (Anchor Rods)',
        titleEn: 'Embedded ASTM F1554 Anchor Rods',
        descFa: 'چهار عدد میل‌مهار رزوه‌دار (ASTM F1554 Gr.36/55) مطابق الزامات OSHA پیش از بتن‌ریزی در پی تثبیت شده‌اند.',
        descEn: 'Four ASTM F1554 anchor rods (minimum 4 per OSHA erection stability) project cleanly from the pedestal.',
      },
      {
        titleFa: 'نشستن صفحه ستون روی مهره‌های تراز',
        titleEn: 'Setting Thick Steel Base Plate',
        descFa: 'صفحه ستون فولادی ضخیم با سوراخ‌های بزرگ‌تر (Oversized Holes) روی میل‌مهارها و لایه گروت تراز می‌شود.',
        descEn: 'The thick base plate with oversized holes lowers over the anchor rods onto the grout bed.',
      },
      {
        titleFa: 'نصب واشر ورقه‌ای و مهره‌های سنگین میل‌مهار',
        titleEn: 'Plate Washers & Heavy Hex Anchor Nuts',
        descFa: 'واشرهای ورقه‌ای ضخیم (برای پوشش سوراخ بزرگ صفحه ستون) و مهره‌های سنگین روی میل‌مهارها بسته می‌شوند.',
        descEn: 'Thick rectangular plate washers span the oversized base-plate holes beneath heavy hex nuts.',
      },
      {
        titleFa: 'قرارگیری ستون فولادی و جوشکاری پای ستون',
        titleEn: 'Column Shaft & All-Around Base Welds',
        descFa: 'ستون روی صفحه ستون قرار گرفته و بال‌ها و جان آن با جوش گوشه یا CJP (در پایه گیردار) به صفحه ستون جوش داده می‌شوند.',
        descEn: 'The W-shape column shaft is shop-welded around flanges and web to the steel base plate.',
      },
      {
        titleFa: 'اتصال پای ستون کامل‌شده',
        titleEn: 'Completed Column Base Assembly',
        descFa: 'مجموعه صفحه ستون آماده انتقال بار محوری فشاری، برش پایه و لنگر واژگونی به پی است.',
        descEn: 'Complete column-to-foundation interface ready for gravity, shear, and overturning loads.',
      },
      {
        titleFa: 'مسیر انتقال فشار (بتن) و کشش (میل‌مهار)',
        titleEn: 'Concrete Bearing vs. Anchor Rod Tension',
        descFa: 'نیروی فشاری از سطح تماس صفحه ستون و گروت به بتن پی منتقل می‌شود؛ در صورت وجود لنگر یا کشش، میل‌مهارها وارد کشش می‌شوند.',
        descEn: 'Compression bears through base plate and grout into concrete; overturning moment puts opposite anchor rods in tension.',
      },
    ],
    behavior: {
      boltsFa: 'میل‌مهارها (Anchor Rods) نیروی کششی ناشی از لنگر واژگونی یا باد/زلزله را به بتن پی منتقل می‌کنند و نباید بدون کلید برشی به تنهایی بار برشی بزرگ لرزه‌ای حمل کنند.',
      boltsEn: 'Anchor rods resist overturning tension and erection stability; large base shears use shear lugs or welded washers.',
      platesFa: 'ضخامت صفحه ستون بر اساس خمش طره‌ای در فواصل بحرانی m=(N−0.95d)/2 و n=(B−0.80bf)/2 طبق AISC Design Guide 1 تعیین می‌شود.',
      platesEn: 'Base-plate thickness is governed by cantilever bending along critical yield lines at 0.95d and 0.80bf (AISC DG1).',
      weldsFa: 'جوش‌های پای ستون به صفحه ستون در اتصالات مفصلی از نوع گوشه و در پای ستون‌های گیردار از نوع CJP یا گوشه تمام‌ظرفیت هستند.',
      weldsEn: 'Column-to-base welds transfer shear and uplift tension; fixed bases use CJP or full-capacity fillet welds.',
    },
    guide: {
      componentsFa: 'پد بتنی فونداسیون، لایه گروت بدون انقباض، صفحه ستون ضخیم، ۴ عدد میل‌مهار با واشر ورقه‌ای و مهره، ستون فولادی و جوش پای ستون.',
      componentsEn: 'Concrete pedestal, non-shrink grout pad, thick steel base plate, 4 anchor rods with plate washers & nuts, column, and welds.',
      applicationFa: 'اتصال تمامی ستون‌های سازه فولادی به فونداسیون بتنی (AISC 360 Sec. J8 و AISC Design Guide 1).',
      applicationEn: 'Universal steel-to-concrete foundation interface per AISC 360 Section J8 and Design Guide 1.',
      seismicFa: 'در قاب‌های لرزه‌ای، اتصال پای ستون باید برای ترکیب بار تشدیدیافته (Ω₀) و گسیختگی مخروطی بتن (ACI 318 Ch. 17) کنترل شود.',
      seismicEn: 'Seismic bases require overstrength checks (Ω₀) and ACI 318 Chapter 17 concrete breakout verification.',
      loadPathFa: 'فشار ستون → صفحه ستون (خمش طره‌ای) → گروت → فشار تکیه‌گاهی بتن؛ کشش واژگونی → جوش ستون → صفحه ستون → واشر → میل‌مهار → بتن پی.',
      loadPathEn: 'Compression → base plate → grout → concrete bearing; uplift/moment tension → column welds → plate → anchor rods.',
      prosConsFa: 'مزایا: انتقال مطمئن بار به بتن و تراز آسان با مهره تراز. محدودیت‌ها: حساسیت به خطای موقعیت میل‌مهارها هنگام بتن‌ریزی.',
      prosConsEn: 'Pros: Reliable load spreading and precise leveling. Cons: Sensitive to anchor-rod placement tolerances.',
      comparisonFa: 'با ۴ میل‌مهار داخل مقطع ستون رفتار مفصلی‌تر دارد؛ با میل‌مهارهای خارج از بال و ورق‌های لچکی (Stiffeners) رفتار گیردار ایجاد می‌کند.',
      comparisonEn: 'Four interior rods yield near-pinned behavior; outer rods and stiffeners create fixed moment bases.',
      executionFa: 'استفاده از شابلون چوبی یا فلزی هنگام بتن‌ریزی برای تثبیت دقیق میل‌مهارها و تزریق کامل گروت بدون حفره هوا الزامی است.',
      executionEn: 'Use rigid steel templates during concrete pour and place non-shrink grout completely with zero voids.',
      mistakesFa: 'استفاده از میل‌گرد ساده به جای میل‌مهار استاندارد F1554، حذف واشر ورقه‌ای روی سوراخ بزرگ، یا رها کردن فضای خالی زیر صفحه ستون بدون گروت.',
      mistakesEn: 'Substituting rebar for ASTM F1554 rods, omitting thick plate washers over oversized holes, or incomplete grouting.',
    },
  },
];

// =========================================================================
// PURE, UNIT-TESTABLE CATALOG & KINEMATICS HELPERS
// =========================================================================

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x < edge0 ? 0 : 1;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * 3-stage staggered CAD explosion curve:
 *  - Stage 1 (0–42%): fasteners & nuts disassemble first
 *  - Stage 2 (25–72%): plates, stiffeners, angles & welds separate
 *  - Stage 3 (45–100%): primary beams, columns & foundation separate
 */
export function computeExplodeStages(explodeFactor: number): ExplodeStages {
  const f = Math.max(0, Math.min(1, explodeFactor));
  return {
    fasteners: smoothstep(0.0, 0.42, f),
    plates: smoothstep(0.25, 0.72, f),
    members: smoothstep(0.45, 1.0, f),
  };
}

/**
 * Axial bolt-assembly disassembly travel and 720° nut unscrewing rotation.
 */
export function computeBoltDisassembly(fastenerStage: number): BoltDisassemblyOffsets {
  // Break the nut free on the threaded end before withdrawing the shank.
  // The head and front washer stay together until the shank starts moving.
  const unthread = smoothstep(0, 0.34, fastenerStage);
  const withdraw = smoothstep(0.34, 1, fastenerStage);
  return {
    bodyTravel: 0.65 * withdraw,
    frontWasherTravel: 0.30 * smoothstep(0.56, 1, fastenerStage),
    rearWasherTravel: 0.28 * smoothstep(0.48, 0.93, fastenerStage),
    nutTravel: 0.04 * unthread + (0.6 - 0.04) * smoothstep(0.34, 0.9, fastenerStage),
    nutSpinRad: unthread * Math.PI * 4,
  };
}

export function getConnectionById(id?: string | null): SteelConnectionDef {
  if (!id) return STEEL_CONNECTIONS_CATALOG[0];
  return STEEL_CONNECTIONS_CATALOG.find((c) => c.id === id) ?? STEEL_CONNECTIONS_CATALOG[0];
}

export function filterConnections(
  query: string,
  category?: ConnectionCategoryId | 'all'
): SteelConnectionDef[] {
  const q = query.trim().toLowerCase();
  return STEEL_CONNECTIONS_CATALOG.filter((c) => {
    if (category && category !== 'all' && c.cat !== category) return false;
    if (!q) return true;
    return (
      c.nameFa.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.codeRef.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q)
    );
  });
}

export function clampStepIndex(conn: SteelConnectionDef, step: number): number {
  const maxIdx = Math.max(0, conn.steps.length - 1);
  return Math.max(0, Math.min(maxIdx, Math.round(step)));
}

export function getDefaultCompletedStep(conn: SteelConnectionDef): number {
  return Math.max(0, conn.steps.length - 2);
}

/**
 * Maps an analytical tab from SteelConnectionsDesignLab to the best matching 3D model.
 */
export function getRecommended3DConnectionForTab(
  analyticalTab?: string
): string {
  switch (analyticalTab) {
    case 'bolt_group_shear':
      return 'extended-end-plate';
    case 'weld_throat_eccentric':
      return 'direct-welded';
    case 'beam_col_panel_zone':
      return 'doubler-plate';
    case 'base_plate_details':
      return 'column-base-plate';
    default:
      return 'extended-end-plate';
  }
}

export type StudioLayoutTier = 'compact' | 'medium' | 'wide';

/**
 * Container-aware responsive breakpoint tier (driven by ResizeObserver on the studio container,
 * not only window width, so the lab adapts cleanly inside narrow faculty columns, tablets, phones,
 * full-width 3D Studio, ultrawide monitors, and theater/fullscreen mode).
 */
export function computeStudioLayoutTier(
  containerWidth: number,
  isExpanded: boolean
): StudioLayoutTier {
  const w = Number.isFinite(containerWidth) ? Math.max(0, containerWidth) : 0;
  if (isExpanded && w >= 1040) return 'wide';
  if (w >= 1120) return 'wide';
  if (w >= 680) return 'medium';
  return 'compact';
}

/**
 * Preserves horizontal framing on narrow portrait viewports (phones/tablets) so wide steel beams,
 * braces, and base plates never clip off the left/right edges while keeping crisp 40deg optics on landscape.
 */
export function computeResponsiveFov(baseFovDeg: number, aspect: number): number {
  if (!Number.isFinite(aspect) || aspect <= 0 || aspect >= 1) {
    return baseFovDeg;
  }
  const safeAspect = Math.max(0.55, aspect);
  const halfRad = (baseFovDeg * Math.PI) / 360;
  const vFov = (2 * Math.atan(Math.tan(halfRad) / safeAspect) * 180) / Math.PI;
  return Math.min(62, Math.max(baseFovDeg, vFov));
}

/**
 * Scales orthographic vertical frustum on portrait viewports so wide assemblies stay fully framed.
 */
export function computeResponsiveOrthoHalfH(baseHalfH: number, aspect: number): number {
  if (!Number.isFinite(aspect) || aspect <= 0 || aspect >= 1) {
    return baseHalfH;
  }
  return Math.min(baseHalfH * 1.65, baseHalfH / Math.max(0.6, aspect));
}

/**
 * Cycles cleanly to the previous (-1) or next (+1) connection in the 19-item AISC catalog.
 */
export function getAdjacentConnectionId(currentId: string, delta: -1 | 1): string {
  const len = STEEL_CONNECTIONS_CATALOG.length;
  const idx = STEEL_CONNECTIONS_CATALOG.findIndex((c) => c.id === currentId);
  const safeIdx = idx >= 0 ? idx : 0;
  return STEEL_CONNECTIONS_CATALOG[(safeIdx + delta + len) % len].id;
}

