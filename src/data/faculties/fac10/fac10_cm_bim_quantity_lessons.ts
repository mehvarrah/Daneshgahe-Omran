import type { StandardUniversityLesson } from '../../university_lessons_types';

export const FAC10_CM_BIM_QUANTITY_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // CM-1201 (`f10_modern`): BIM Foundations, LOD 100–500, ISO 19650 CDE & OpenBIM IFC
  // =========================================================================
  f10_modern: {
    subtopicId: 'f10_modern',
    facultyId: 'fac10',
    code: 'CM-1201',
    titleFa: 'مبانی BIM، سطوح جزئیات (LOD 100–500)، محیط داده مشترک (ISO 19650) و OpenBIM IFC',
    titleEn: 'BIM Foundations, LOD Standards (100–500), Common Data Environment (ISO 19650) & OpenBIM IFC',
    prerequisitesFa: [
      'چهارچوب مدیریت ساخت و WBS/RACI (CM-101 و CM-102)',
      'نقشه‌خوانی هماهنگ معماری–سازه–تأسیسات (CM-201)',
    ],
    prerequisitesEn: [
      'Construction governance, WBS & RACI (CM-101, CM-102)',
      'Multi-discipline blueprint coordination (CM-201)',
    ],
    learningObjectivesFa: [
      'تبیین دقیق ابعاد **BIM** (`3D` هندسه پارامتری، `4D` زمان‌بندی، `5D` هزینه و متره، `6D` پایداری/انرژی و `7D` بهره‌برداری و نگهداری دارایی) همراه **منحنی مک‌لیمی (`MacLeamy Curve`)**.',
      'تشخیص و الزام‌آوری **سطوح توسعه مدل (`LOD 100` تا `LOD 500` — BIMForum)** از کانسپت حجمی تا مدل آماده ساخت کارگاهی (`LOD 400`) و چون‌ساخت بهره‌برداری (`LOD 500`).',
      'مدیریت یکپارچه اطلاعات وفق **سری `ISO 19650-1/2` (`UK BIM Framework`)**: سلسله‌مراتب `OIR → AIR → PIR → EIR`، برنامه اجرای بی‌آی‌ام (`BEP`) و ۴ مخزن حاکمیتی **محیط داده مشترک (`CDE`: `WIP`, `Shared`, `Published`, `Archived`)**.',
      'کاربرد استانداردهای باز **`OpenBIM` (`buildingSMART`)**: ساختار سلسله‌مراتبی **`IFC 4 / 4.3`** (`IfcProject → IfcSite → IfcBuilding → IfcBuildingStorey → Elements`)، فرمت تبادل تداخل سبک **`BCF`** و ابزارهای تجاری در برابر جایگزین‌های آزاد و رایگان (`Bonsai` / `IfcOpenShell`).',
    ],
    learningObjectivesEn: [
      'Differentiate **BIM dimensions** (`3D` parametric geometry, `4D` construction time, `5D` cost/QTO, `6D` sustainability, `7D` FM/O&M) grounded in the **MacLeamy Curve** effort-shift logic.',
      'Specify **Level of Development (`LOD 100–500`, BIMForum)** from schematic massing (`LOD 100`) and tender models (`LOD 300`) to spatial interface coordination (`LOD 350`), shop fabrication (`LOD 400`), and verified As-Built asset records (`LOD 500`).',
      'Govern collaborative delivery via **ISO 19650-1/2**: information hierarchy (`OIR → AIR → PIR → EIR`), pre/post-contract **BIM Execution Plan (`BEP`)**, and the four **CDE containers (`WIP`, `Shared`, `Published`, `Archived`)**.',
      'Operate **`OpenBIM` (`buildingSMART`)** interoperability via **`IFC 4 / 4.3` schemas**, lightweight **`BCF`** issue containers, and free cross-platform viewers/editors (`Bonsai`, `IfcOpenShell`, `BIMcollab Zoom Free`).',
    ],
    introductionFa:
      'بزرگ‌ترین سوءتفاهم مهندسان تازه‌کار در مورد **مدل‌سازی اطلاعات ساختمان (`BIM`)** آن است که آن را صرفاً «مدل سه‌بعدی قشنگ یا رندر معماری» تصور می‌کنند! در حالی که حرف مرکزی `BIM` واژه **Information (اطلاعات ساختاری، زمانی، مالی و نگهداری)** است: یک پایگاه داده شیءگرا که در آن یک تیر بتنی می‌داند نوع مقطع، کلاس بتن `C30`، کد `WBS`، ردیف فهرست‌بها و تاریخ بتن‌ریزی‌اش چیست. استاندارد **ISO 19650** و اکوسیستم **OpenBIM (IFC)** تضمین می‌کنند که این اطلاعات میان نرم‌افزارهای مختلف و تمام عوامل پروژه بدون گم‌شدن و بدون سردرگمی در فایل‌های `Final_v7_New.dwg` جریان یابد.',
    introductionEn:
      'The most expensive misconception on construction sites is treating **BIM** as "pretty 3D drafting." The core letter in BIM is **Information**: an object-oriented engineering database where a beam knows its structural grade, fire rating, `WBS` link, cost code, and pour date. **ISO 19650-1/2** and **buildingSMART OpenBIM (`IFC/BCF`)** turn fragmented drawing folders into an auditable **Common Data Environment (`CDE`)** where every revision carries clear suitability and approval status.',
    conceptualExplanationFa: [
      '**منحنی مک‌لیمی (`MacLeamy Curve`) و ابعاد ۳ بعدی تا ۷ بعدی**: در روش سنتی `CAD`، بیشترین تلاش و نقض‌های تداخل در فاز اسناد اجرایی و بدتر از آن در **کارگاه** کشف می‌شود؛ جایی که جابه‌جایی یک رایزر لوله میان تیر بتنی و دیوار برشی هزینه‌ای سنگین دارد. در `BIM`، منحنی تلاش تیم فنی به سمت چپ (طراحی مقدماتی و هماهنگی `LOD 300–350`) کشیده می‌شود تا تداخل‌ها زمانی حل شوند که تغییر آن‌ها تنها چند کلیک می‌طلبد. ابعاد بالاتر `BIM` بر پایه همین مدل سه‌بعدی شکل می‌گیرند: `4D` با گره‌زدن اشیاء به فعالیت‌های `CPM`، `5D` با استخراج متره و برآورد، `6D` برای تحلیل انرژی/کربن و `7D` برای نگهداری دارایی و مستندات `O&M` پس از تحویل.',
      '**سطوح توسعه مدل (`LOD 100` تا `LOD 500` — BIMForum)**: هرگز نباید از مشاور در روز قرارداد خواست «تمام پروژه را `LOD 500` مدل کند»؛ زیرا بی‌مورد هزینه و حجم فایل را منفجر می‌کند! در **`LOD 100`** تنها حجم مفهومی ساختمان تعریف می‌شود؛ **`LOD 200`** هندسه تقریبی و جاگذاری اولیه دارد؛ **`LOD 300`** ابعاد دقیق، موقعیت و جهت‌گیری المان برای مناقصه و برآورد رسمی است؛ **`LOD 350`** اتصالات و محدوده‌های تداخل میان رشته‌ها (مانند محل بازشوی داکت داخل تیر و آویز لوله‌ها) را مدل می‌کند که بهترین سطح برای هماهنگی پیش از ساخت است؛ **`LOD 400`** مدل کارگاهی آماده تولید کارخانه‌ای (صفحه‌ستون، جوش، بولت و لیست‌وفر دقیق آرماتور) است؛ و **`LOD 500`** نه به معنای ریزه‌کاری گرافیکی بیشتر، بلکه **تأیید میدانی چون‌ساخت (`Field-Verified As-Built`)** همراه شماره سریال تجهیزات برای تحویل به بهره‌بردار (`COBie`) است.',
      '**حاکمیت اطلاعات در `ISO 19650-1/2` و ۴ وضعیت مخزن `CDE`**: در استاندارد جهانی `ISO 19650` کارفرما ابتدا نیازهای کلان سازمانی و دارایی (`OIR` و `AIR`) و سپس الزامات اطلاعاتی پروژه و تبادل (`PIR` و `EIR`) را ابلاغ می‌کند و پیمانکار/مشاور در پاسخ، **برنامه اجرای BIM (`BEP`)** را با ماتریس مسئولیت مدل (`TIDP / MIDP`) ارائه می‌دهند. هر فایل یا کانتینر اطلاعاتی در **محیط داده مشترک (`CDE`)** الزاماً در یکی از ۴ وضعیت انضباطی است: ۱) **`WIP` (در دست اقدام)**: تنها در اختیار تیم تولیدکننده همان رشته و فاقد اعتبار برای سایرین؛ ۲) **`Shared` (به‌اشتراک‌گذاشته)**: بررسی‌شده برای هماهنگی میان‌رشته‌ای (`S1..S4`) بدون اجازه اجرا؛ ۳) **`Published` (منتشرشده مجاز)**: تاییدشده رسمی توسط کارفرما/ناظر برای ساخت یا مناقصه (`A1..A7`)؛ و ۴) **`Archived` (بایگانی)**: تاریخچه غیرقابل ویرایش نسخه‌های پیشین برای ردیابی دعاوی و ممیزی.',
      '**`OpenBIM` (`IFC 4 / 4.3` و `BCF`) در برابر قفل نرم‌افزاری (Vendor Lock-in)**: اگر کل پروژه به یک فرمت اختصاصی نرم‌افزار خاص قفل شود، پس از چند سال یا در صورت تغییر پیمانکار، فایل‌ها به دشواری باز می‌شوند. استاندارد **`IFC` (ISO 16739)** یک قالب باز و خنثی است که ساختمان را در درخت `IfcProject ← IfcSite ← IfcBuilding ← IfcBuildingStorey` ذخیره می‌کند (`IfcColumn`, `IfcBeam`, `IfcWall`, `IfcSlab`, `IfcFlowSegment`). همچنین فرمت **`BCF` (`BIM Collaboration Format`)** به‌جای ارسال کل مدل `500 MB` در ایمیل، تنها مختصات دوربین، اسکرین‌شات و `GUID` المان‌های درگیر تداخل را ردوبدل می‌کند!',
    ],
    conceptualExplanationEn: [
      '**MacLeamy Effort Shift & 3D–7D BIM Dimensions**: Traditional CAD concentrates coordination late during tender/construction when moving a beam sleeve or HVAC trunk costs 10–50× more than digital edits. Parametric BIM pulls interdisciplinary coordination leftward into schematic/developed design (`LOD 300–350`), then extends geometry into `4D` schedule animation, `5D` cost/QTO, `6D` lifecycle energy, and `7D` asset operations.',
      '**BIMForum `LOD 100–500` Precision Discipline**: Demanding `LOD 500` everywhere on Day 1 wastes modeling hours and balloons file sizes. Use `LOD 100` for massing, `LOD 200` for schematic sizing, `LOD 300` for accurate tender geometry, `LOD 350` for multi-trade interface coordination (anchors, hangers, duct sleeves), `LOD 400` for fabrication/shop rebar & steel detailing, and `LOD 500` strictly as **field-verified As-Built** asset data.',
      '**ISO 19650-1/2 & The 4-Gate `CDE` Lifecycle**: Employers cascade **OIR → AIR → PIR → EIR** (`Exchange Information Requirements`), answered by the delivery team’s **BIM Execution Plan (`BEP`)** and **MIDP**. Every deliverable inside the **Common Data Environment (`CDE`)** moves strictly through four states: **`WIP`** (authoring team private sandbox), **`Shared`** (verified for cross-trade coordination, not construction), **`Published`** (authorized by Lead/Employer for execution or handover), and **`Archived`** (immutable audit log).',
      '**OpenBIM (`IFC` & `BCF`) Independence**: **ISO 16739 (`IFC 4 / 4.3`)** preserves structured object hierarchy (`IfcProject → IfcSite → IfcBuilding → IfcBuildingStorey`) without proprietary vendor lock-in, while **`BCF`** exchanges lightweight camera viewpoints, element `GUID`s, and comment threads instead of mailing multi-gigabyte models. Both commercial suites (`Revit`, `ACC`, `Solibri`) and free open tools (`Bonsai/BlenderBIM`, `IfcOpenShell`, `BIMcollab Zoom Free`, `Speckle`) read/write OpenBIM natively.',
    ],
    definitions: [
      {
        termFa: 'محیط داده مشترک (`CDE` — ISO 19650)',
        termEn: 'Common Data Environment (`CDE`)',
        defFa: 'منبع واحد حقیقت برای جمع‌آوری، مدیریت و انتشار تمام مدل‌ها، نقشه‌ها و اسناد پروژه با گذر از ۴ وضعیت کنترل‌شده `WIP`، `Shared`، `Published` و `Archived` همراه کد وضعیت (`Suitability Code`).',
        defEn: 'Single source of truth governing all project models and documents through controlled `WIP`, `Shared`, `Published`, and `Archived` gates with explicit suitability and revision codes.',
      },
      {
        termFa: 'برنامه اجرای بی‌آی‌ام (`BEP` — Pre & Post-Contract)',
        termEn: 'BIM Execution Plan (`BEP`)',
        defFa: 'سند عملیاتی پاسخ به `EIR` که استاندارد نام‌گذاری فایل، سطوح `LOD` هر مرحله، سیستم مختصات مشترک پروژه (`Project Base / Survey Point`)، چرخه `Clash` و ابزارهای تبادل `IFC` را تعریف می‌کند.',
        defEn: 'Operational plan answering Employer `EIR`: specifies file naming rules, `LOD` matrix, shared survey coordinates, coordination cycles, and `IFC` exchange schemas.',
      },
      {
        termFa: 'فرمت‌های باز `IFC` و `BCF` (`OpenBIM`)',
        termEn: 'buildingSMART `IFC` & `BCF` Formats',
        defFa: '`IFC` ساختار داده باز مدل (استاندارد `ISO 16739`) شامل هندسه و ویژگی‌های غیرهندسی المان‌هاست؛ `BCF` فایل بسیار سبک `XML/ZIP` برای ثبت و ارجاع اشکالات/تداخل‌ها روی `GUID` دقیق المان‌هاست.',
        defEn: '`IFC` (`ISO 16739`) is the vendor-neutral schema holding building geometry and metadata; `BCF` exchanges lightweight clash camera snapshots and element `GUID` references across platforms.',
      },
    ],
    formulas: [
      {
        nameFa: 'شاخص بازگشت سرمایه هماهنگی دیجیتال (`BIM ROI`) و هزینه اجتناب‌شده',
        nameEn: 'Pre-Construction BIM Coordination ROI & Rework Avoidance',
        latex: 'C_{\\text{avoided}} = N_{\\text{resolved}}\\cdot \\bar{C}_{\\text{rework}},\\qquad \\text{ROI}_{\\text{BIM}} = \\frac{C_{\\text{avoided}} - C_{\\text{BIM}}}{C_{\\text{BIM}}}\\times 100\\%',
        symbolsFa: '$N_{\\text{resolved}}$: تعداد تداخل‌های بحرانی حل‌شده در فاز `LOD 350` پیش از اجرا، $\\bar{C}_{\\text{rework}}$: میانگین هزینه تخریب، توقف کارگاه و تاخیر هر تداخل در میدان، $C_{\\text{BIM}}$: هزینه مدل‌سازی و هماهنگی دیجیتال.',
        symbolsEn: '$N_{\\text{resolved}}$: pre-construction clashes fixed at `LOD 350`, $\\bar{C}_{\\text{rework}}$: average field rework + delay cost per unaddressed clash, $C_{\\text{BIM}}$: coordination cost.',
      },
      {
        nameFa: 'نرخ انطباق کانتینرهای `ISO 19650 CDE` و کیفیت فراداده `IFC`',
        nameEn: 'CDE Container Compliance & IFC Classification Completeness',
        latex: '\\eta_{\\text{IFC}} = \\left(1 - \\frac{N_{\\text{Proxy}}}{N_{\\text{Total}}}\\right)\\times 100\\%,\\qquad \\text{Shared Coordinate Error} \\le \\epsilon_{\\text{tol}}',
        symbolsFa: '$N_{\\text{Proxy}}$: تعداد المان‌های بی‌هویت خروجی به شکل `IfcBuildingElementProxy` (که در متره خودکار یا فیلتر `4D` گم می‌شوند)؛ درصد سلامت دسته‌بندی `IFC` در تحویل حرفه‌ای باید نزدیک به `100%` باشد.',
        symbolsEn: '$N_{\\text{Proxy}}$: unclassified objects exported as generic `IfcBuildingElementProxy` that silently drop out of trade schedules and 4D rules.',
      },
    ],
    units: [
      {
        quantityFa: 'سطح توسعه مدل (`BIMForum LOD`)',
        quantityEn: 'Level of Development Scale',
        siUnit: 'LOD 100–500',
        noteFa: 'مناقصه `LOD 300` · هماهنگی تداخل `LOD 350` · ساخت/تولید `LOD 400` · چون‌ساخت `LOD 500`',
        noteEn: 'Tender `LOD 300` · Clash Coord `LOD 350` · Shop Fab `LOD 400` · As-Built `LOD 500`',
      },
      {
        quantityFa: 'کیفیت نام‌گذاری و وضعیت `CDE`',
        quantityEn: 'ISO 19650 Container Gate',
        siUnit: 'WIP / Shared / Pub / Arch',
        noteFa: 'پیمانکار هیچ‌گاه مجاز به اجرا از روی فایل `WIP` یا `Shared` بدون وضعیت `Published (A4)` نیست',
        noteEn: 'Site crews may build strictly from authorized `Published` containers, never `WIP` or `Shared`',
      },
    ],
    workedExample: {
      titleFa: 'ممیزی فایل `IFC` و ارزیابی اقتصادی استقرار `CDE + LOD 350` پیش از ساخت (داده آموزشی)',
      titleEn: 'IFC Model Hygiene Audit & `LOD 350` Pre-Construction ROI (Hypothetical)',
      givenFa:
        'داده‌های فرضی/آموزشی: در پروژه ساختمان اداری ۸ طبقه، پیمانکار پیش از شروع سفت‌کاری و تأسیسات، سه مدل معماری، سازه و `MEP` را در سطح `LOD 350` در محیط `CDE` تجمیع می‌کند. هزینه کل مدل‌سازی و جلسات `BIM` برابر **`75` واحد** بوده و **`46` تداخل شدید** (برخورد کانال هوا با تیرهای بتنی، خطای همپوشانی شیرآلات و عدم هماهنگی بازشوها) پیش از بتن‌ریزی شناسایی و با `BCF` اصلاح شده است. اگر میانگین خسارت کشف هر تداخل در کارگاه (تخریب، اصلاح نقشه و تاخیر اکیپ) **`4.2` واحد** برآورد شود، و در فایل `IFC` خروجی از `2,500` المان کل، تعداد `125` المان به اشتباه با کلاس `IfcBuildingElementProxy` خروجی گرفته شده باشند، `ROI` هماهنگی و نرخ سلامت `IFC` چقدر است؟',
      givenEn:
        'Hypothetical data: An 8-story office project merges Arch, Struct, and MEP models at `LOD 350` inside an ISO 19650 `CDE` for a total BIM coordination budget of **`75` units**, catching **`46` critical clashes** before concrete pours. Assuming average unresolved field clash cost is **`4.2` units**, and an IFC export audit shows `125` out of `2,500` objects misclassified as `IfcBuildingElementProxy`, compute `ROI_BIM` and IFC classification completeness $\\eta_{\\text{IFC}}$.',
      steps: [
        {
          fa: 'محاسبه هزینه اجتناب‌شده از تخریب و تأخیر کارگاهی و صرفه‌جویی خالص:',
          en: 'Compute avoided field rework & delay outlay and net savings:',
          latex: 'C_{\\text{avoided}} = 46\\times 4.2 = 193.2\\;\\text{units} \\implies \\text{Net Benefit} = 193.2 - 75.0 = +118.2\\;\\text{units}',
        },
        {
          fa: 'محاسبه نرخ بازگشت سرمایه فناوری (`ROI_BIM`) و درصد سلامت کلاس‌بندی `IFC`:',
          en: 'Calculate `BIM ROI` and `IFC` object classification rate:',
          latex: '\\text{ROI}_{\\text{BIM}} = \\frac{118.2}{75.0}\\times 100\\% = 157.6\\%,\\qquad \\eta_{\\text{IFC}} = \\left(1 - \\frac{125}{2{,}500}\\right)\\times 100\\% = 95.0\\%',
        },
      ],
      answerFa:
        'استقرار هماهنگی `LOD 350` **`118.2` واحد سود خالص (`ROI = 157.6%`)** پیش از بتن‌ریزی ایجاد کرده است؛ با این حال سلامت `IFC` برابر **`95.0%`** است که باید `125` المان `Proxy` پیش از انتقال به مرحله متره `5D` (بخش `CM-1202`) به کلاس صحیح (`IfcDuctSegment`, `IfcPipeFitting` و غیره) نگاشت شوند تا از قلم نیفتند.',
      answerEn:
        '`LOD 350` coordination returns **`+118.2` net units (`157.6% ROI`)** prior to pouring; however, the `125` unclassified `IfcBuildingElementProxy` items (`95.0%` completeness) must be properly mapped to native IFC classes before running `5D` take-offs.',
    },
    diagramType: 'const_takeoff_frame',
    diagramCaptionFa: 'ساختار سلسله‌مراتبی اشیاء در `IFC` (`IfcSite → IfcBuilding → Storey → Elements`) و جریان تایید اسناد در ۴ وضعیت `ISO 19650 CDE`.',
    diagramCaptionEn: 'OpenBIM IFC spatial hierarchy linked to ISO 19650 CDE container gates (`WIP → Shared → Published → Archived`).',
    commonMistakesFa: [
      'درخواست نامعقول «مدل `LOD 500` کامل از روز اول برای همه اقلام» در مناقصه که هم هزینه طراحی را غیرواقعی بالا می‌برد و هم در زمان مناقصه اصلاً اطلاعات تجهیزات کارخانه‌ای وجود ندارد.',
      'اجرا کردن نقشه از داخل پوشه `WIP` یا `Shared` در `CDE` بدون بررسی کد تایید انتشار (`Published / A4`) یا کار کردن رشته‌ها با دستگاه مختصات محلی ناسازگار (`Shared Coordinates Mismatch`).',
      'خروجی گرفتن مستقیم فایل `IFC` بدون تنظیم جدول نگاشت (`IFC Export Mapping Table`) که باعث تبدیل تجهیزات و وال‌پست‌ها به `IfcBuildingElementProxy` و از دست رفتن در متره و `4D` می‌شود.',
    ],
    commonMistakesEn: [
      'Demanding blanket `LOD 500` modeling for tender deliverables when shop vendors and field As-Built serials do not yet exist.',
      'Issuing field construction prints out of `WIP` or `Shared` CDE folders instead of gated `Published` containers, or drifting shared project coordinates.',
      'Exporting `IFC` without class mapping, dumping custom families into `IfcBuildingElementProxy` invisible to automated schedules.',
    ],
    practicalNotesFa: [
      'در تب نخست و چهارم **آزمایشگاه BIM و مدیریت اطلاعات (`ConstructionBimInfoLab`)** زیر همین درس، گذر بسته اطلاعاتی در ۴ دروازه `ISO 19650 CDE`، منحنی مک‌لیمی، بازرس `LOD 100–500` و ماتریس ابزارهای رایگان در برابر پولی (`Bonsai / IfcOpenShell` در برابر `Revit / Solibri`) را تمرین کنید.',
      'مطابق **جلد ۱ نشریه ۵۵ ویرایش سوم (`۱۴۰۳/۵۶۹۴۵۰`)** مستندسازی چون‌ساخت دیجیتال با نظم تحویل نقشه‌های `As-Built` و `O&M` (`CM-1301`) همراستا و تکمیل می‌شود.',
    ],
    practicalNotesEn: [
      'Use Tabs 1 & 4 of `ConstructionBimInfoLab` below to simulate `ISO 19650 CDE` transitions, MacLeamy curves, `LOD 100–500` progression, and free vs. paid BIM software stacks.',
      'Align digital As-Built `LOD 500` / COBie deliverables with Publication 55 Rev. 3 Vol. 1 closeout requirements (`CM-1301`).',
    ],
    exercises: [
      {
        id: 'f10_ex_bim1',
        questionFa: 'چرا در مدل هماهنگی مهندسان ساخت معمولاً از `LOD 350` استفاده می‌شود نه `LOD 300` و نه `LOD 400`؟',
        questionEn: 'Why do BIM coordinators mandate `LOD 350` for multi-discipline clash detection instead of `LOD 300` or `LOD 400`?',
        solutionFa: 'در `LOD 300` ضخامت عایق لوله، براکت‌های آویز و اتصالات واقعی میان‌رشته‌ای مدل نشده و تداخل‌ها پنهان می‌مانند؛ در `LOD 400` نیز تمام جزئیات تولید کارگاهی مثل مهره و برش ورق وجود دارد که مدل کل برج را بیش از حد سنگین می‌کند. **`LOD 350`** دقیقاً مرز اتصالات و فضاهای تداخل بین رشته‌ها را بدون سنگینی ساخت کارخانه‌ای مدل می‌کند.',
        solutionEn: '`LOD 300` omits insulation thickness, hangers, and interface clearances, masking real clashes, whereas `LOD 400` adds heavy fabrication bolts/rebar bends unneeded for trade coordination. **`LOD 350`** specifically models cross-trade interfaces.',
        solutionLatex: '\\text{LOD } 300\\;(\\text{Tender}) \\subset \\text{LOD } 350\\;(\\text{Clash Interfaces}) \\subset \\text{LOD } 400\\;(\\text{Shop Fab})',
      },
    ],
    summaryFa: 'موفقیت `BIM` نه در زیبایی سه‌بعدی بلکه در **انضباط اطلاعاتی `ISO 19650` (`CDE`)**، تعیین دقیق **`LOD` متناسب با فاز پروژه** و جریان باز داده‌ها با **`OpenBIM (IFC / BCF)`** است.',
    summaryEn: 'BIM value hinges on `ISO 19650 CDE` container discipline, phase-matched `LOD` specificity, and vendor-neutral `OpenBIM (IFC/BCF)` interoperability.',
    references: [
      'Eastman, C. et al. BIM Handbook (4th Ed., 2025) · BIMForum LOD Specification.',
      'ISO 19650-1/2 (UK BIM Framework) · buildingSMART IFC 4.3 & BCF Open Standards.',
    ],
    recommendedCalcId: 'construction_lab',
    recommendedConstructionMode: 'takeoff_concrete',
    academicExt: {
      lastReviewedDate: '2026-12-09',
      standardDisclaimerFa:
        'اعداد بازگشت سرمایه (`BIM ROI`)، هزینه تداخل‌ها و داده‌های نمونه `IFC` صرفاً فرضی و آموزشی هستند؛ الزامات قراردادی بی‌آی‌ام تابع `EIR`، `BEP` مصوب و پیوست‌های فنی پیمان است.',
      standardDisclaimerEn:
        'Sample `BIM ROI`, clash rework averages, and `IFC` audit counts are hypothetical educational benchmarks; project BIM deliverables strictly follow governing `EIR` and signed `BEP` contracts.',
      interactiveSandboxType: 'construction_bim_info_lab',
      interactiveSandboxDefaultTab: 'bim_cde_iso19650',
      physicalInterpretationFa: 'مدل `BIM` مانند مغز متمرکز پروژه و `CDE` مانند گذرگاه گمرک با مهرهای تایید (`WIP → Shared → Published`) است؛ هیچ مصالحی بدون مهر `Published` نباید روی میز استادکار کارگاه برسد.',
      physicalInterpretationEn: 'A BIM `CDE` operates like customs clearance gates (`WIP → Shared → Published`): raw engineering drafts stay quarantined until inspected and stamped authorized for field fabrication.',
      methodComparisonFa: 'تفاوت کلیدی **اکوسیستم بسته (`Native Revit/Navis`)** با **`OpenBIM (IFC / Bonsai / IfcOpenShell)`**: در شرکت‌های تک‌ابزاری کار با فرمت بومی سریع است، اما در پروژه‌های بزرگ چندپیمانکاره (`EPC` / زیرساخت دولتی) استفاده از `IFC 4 / 4.3` و `BCF` تنها راه جلوگیری از بن‌بست نسخه نرم‌افزار و حفظ مالکیت مادام‌العمر اطلاعات برای کارفرماست.',
      methodComparisonEn: 'Proprietary native suites offer speed inside single-vendor teams, whereas `OpenBIM` (`IFC 4/4.3` + `BCF` + `Bonsai`/`IfcOpenShell`) guarantees multi-contractor interoperability and multi-decade employer archive access.',
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa: 'مقایسه هزینه کل هماهنگی دیجیتال پیش از اجرا در برابر هزینه تجمعی تخریب، اصلاح و توقف کارگاه در صورت اجرای تداخل.',
          derivationEn: 'Compares upfront digital coordination effort against avoided field demolition, RFI standby, and schedule rework.',
          assumptionsFa: ['تداخل‌های حل‌شده به واقع در مرحله طراحی بسته شده و به کارگاه نرسیده باشند'],
          assumptionsEn: ['Coordinated `LOD 350` geometry updates are incorporated into issued-for-construction (`IFC/Published`) drawings.'],
          limitationsFa: ['این شاخص اثر مثبت سرعت تصمیم‌گیری و کاهش دعاوی `EOT` را به‌طور کامل در عدد خام نشان نمی‌دهد.'],
          limitationsEn: ['Direct rework ROI omits secondary benefits from faster RFIs and avoided `EOT` delay disputes.'],
          standardBasis: 'BIM Handbook 4th Ed. & MacLeamy Economics',
        },
        {
          formulaIndex: 1,
          derivationFa: 'نسبت اشیاء دارای کلاس تخصصی معتبر در استاندارد `IFC` به کل اشیاء ساختار هندسی خروجی.',
          derivationEn: 'Measures ratio of semantically typed IFC building entities against untyped fallback proxy containers.',
          assumptionsFa: ['کدگذاری المان‌ها بر اساس جدول دسته‌بندی استاندارد (`UniFormat / OmniClass / فهرست‌بها`) انجام شده باشد'],
          assumptionsEn: ['Objects carry structured classification tokens mapped in `BEP`.'],
          limitationsFa: ['صحت کلاس `IfcBeam` به تنهایی کافی نیست و ویژگی‌های ابعادی (`Pset_BeamCommon`) نیز باید پر شده باشد.'],
          limitationsEn: ['Valid IFC entity type must still be accompanied by populated `Pset` material and property sets.'],
          standardBasis: 'buildingSMART IFC 4 / IDS Compliance',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح ۱ (مقدماتی) · تشخیص وضعیت قانونی فایل در مخازن `ISO 19650 CDE`',
          levelEn: 'Basic · Authorizing Field Execution via `CDE` Suitability Gates',
          standardBasisFa: 'استاندارد ISO 19650-1/2 بخش مدیریت کانتینرها',
          standardBasisEn: 'ISO 19650-1/2 Container Workflow',
          titleFa: 'آیا سرپرست کارگاه حق دارد از روی نقشه `Shared (S2)` بتن‌ریزی کند؟',
          titleEn: 'Can Field Crews Pour Concrete from a `Shared (S2)` Model?',
          givenFa: 'طراح تأسیسات مدل تهویه را با کد وضعیت `S2` (برای اطلاع و هماهنگی — `Suitable for Information`) در پوشه **`Shared`** بارگذاری کرده و مهندس سازه مشغول جابه‌جایی بازشوی یک تیر است. سرپرست اجرا درخواست شروع قالب‌بندی همین تیر را دارد. تصمیم صحیح چیست؟',
          givenEn: 'MEP uploads duct routing with status `S2` (`Suitable for Information`) inside the **`Shared`** CDE folder while structural openings remain under review. Field superintendent wants to set beam formwork today. What is the mandatory CDE ruling?',
          assumptionsFa: ['کارگاه تحت نظام اطلاعات `ISO 19650` مدیریت می‌شود.'],
          assumptionsEn: ['Site operates under `ISO 19650` CDE document governance.'],
          steps: [
            {
              fa: 'وضعیت `Shared (S1–S4)` تنها برای **بررسی میان‌رشته‌ای و تداخل‌سنجی** است و هرگز مجوز ساخت نیست؛ ساخت و اجرا فقط پس از عبور از تاییدیه نهایی و انتقال کانتینر به مخزن **`Published` (وضعیت `A4` — `Accepted for Construction`)** مجاز است.',
              en: '`Shared` status grants coordination visibility only; site construction is strictly forbidden until Lead/Employer verification moves the container into **`Published (A4)`**.',
              latex: '\\text{WIP} \\to \\text{Shared }(S2)\\;\\text{[No Build]} \\implies \\text{Gate Approval} \\to \\text{Published }(A4)\\;\\text{[Build Authorized]}',
            },
          ],
          answerFa: 'خیر؛ شروع قالب‌بندی روی فایل `Shared` نقض صریح `ISO 19650` و عامل اصلی تخریب بتن است و باید منتظر صدور نسخه **`Published (A4)`** ماند.',
          answerEn: 'No; building from a `Shared` container violates `ISO 19650` and risks immediate structural rework. Wait for `Published` (`A4`) authorization.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_cm1201_cde_openbim',
          titleFa: 'مطالعه موردی: حذف دوباره‌کاری نسخه‌های ناهماهنگ با `ISO 19650 CDE` و `BCF` در پروژه بیمارستانی (داده آموزشی)',
          titleEn: 'Case Study: Stopping Version Confusion via `ISO 19650 CDE` & `BCF` in a Hospital Build (Training)',
          contextFa: 'پروژه آموزشی بیمارستان ۲۰۰ تختخوابی با ۴ مشاور تخصصی معماری، سازه و تأسیسات بیمارستانی (داده آموزشی)',
          contextEn: 'Hypothetical 200-bed hospital with 4 discipline authoring teams',
          isHypothetical: true,
          standardBasis: 'ISO 19650-2 & buildingSMART BCF',
          problemFa: 'پیش از استقرار `CDE`، فایل‌های اصلاح‌شده از طریق تلگرام و ایمیل با نام‌های تکراری ردوبدل می‌شد و اکیپ برق حدود ۱۲۰ متر سینی کابل را بر اساس نقشه منسوخ دو هفته قبل نصب کرد.',
          problemEn: 'Before CDE adoption, ad-hoc email/messaging drawings led electrical crews to install 120 m of cable tray from a superseded floor plan.',
          solutionSummaryFa: 'با اجباری‌شدن کدگذاری نام فایل `ISO 19650`، مسدودسازی اجرای نقشه‌های خارج از پوشه `Published` و ثبت تمام اشکالات با شماره پیگیری `BCF` در جلسات هفتگی، نرخ خطای نسخه منسوخ در کارگاه به صفر رسید.',
          solutionSummaryEn: 'Enforcing ISO 19650 naming, QR-verified `Published` site sheets, and weekly `BCF` issue tracking eliminated out-of-date field rework.',
          lessonsLearnedFa: ['تکنولوژی `BIM` بدون قانون ساده «نام‌گذاری واحد + دروازه `Published` در `CDE`» مشکل هرج‌ومرج فایل را حل نمی‌کند.'],
          lessonsLearnedEn: ['3D software alone fails without rigid `CDE` file naming and `Published`-only site drawing governance.'],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'wt_cm1201_roi_ifc',
          level: 'basic',
          titleFa: 'حل هدایت‌شده: محاسبه بازگشت سرمایه (`BIM ROI`) و سلامت کلاس‌های `IFC`',
          titleEn: 'Guided Walkthrough: `BIM ROI` & `IFC` Classification Audit',
          contextFa: 'یک تیم هماهنگی با بودجه `40` واحد موفق به حل `30` تداخل حاد پیش از اجرا (میانگین خسارت هر تداخل در کارگاه `3.0` واحد) می‌شود.',
          contextEn: 'A BIM team spending `40` units resolves `30` critical clashes before pours (`3.0` units avg field rework each).',
          steps: [
            {
              id: 'wt_cm1201_s1',
              promptFa: 'گام ۱: کل هزینه اجتناب‌شده کارگاهی (`C_avoided = 30 * 3.0`) چند واحد است؟',
              promptEn: 'Step 1: Compute avoided field rework cost (`30 * 3.0`):',
              inputType: 'number',
              expectedNumber: 90,
              tolerance: 0.5,
              hintFa: '`30 * 3.0 = 90` واحد.',
              hintEn: 'Multiply `30` by `3.0`.',
              simplerExampleFa: '`90`.',
              simplerExampleEn: '`90`.',
              deeperNoteFa: 'با کم کردن هزینه تیم `BIM` (`40`)، سود خالص (`50`) به‌دست می‌آید.',
              deeperNoteEn: 'Subtracting BIM coordination cost (`40`) gives `+50` net benefit.',
              remedialNoteFa: 'هزینه اجتناب‌شده برابر `90` واحد است.',
              remedialNoteEn: 'Avoided cost equals `90` units.',
              misconceptions: [],
              solutionFa: 'دقیق است: `90` واحد.',
              solutionEn: 'Exact: `90` units.',
              solutionLatex: 'C_{\\text{avoided}} = 30\\times 3.0 = 90.0',
            },
            {
              id: 'wt_cm1201_s2',
              promptFa: 'گام ۲: نرخ بازگشت سرمایه (`ROI = ((90 - 40) / 40) * 100`) چند درصد است؟',
              promptEn: 'Step 2: Compute `BIM ROI` percentage (`(90 - 40) / 40 * 100`):',
              inputType: 'number',
              expectedNumber: 125,
              tolerance: 1,
              hintFa: '`50 / 40 = 1.25 -> 125%`.',
              hintEn: '`50 / 40 * 100 = 125%`.',
              simplerExampleFa: '`125`.',
              simplerExampleEn: '`125`.',
              deeperNoteFa: 'به‌عبارت دیگر، هر ۱ واحد هزینه هماهنگی پیش از ساخت ۲.۲۵ واحد از تخریب نجات داده است.',
              deeperNoteEn: 'Every 1 unit invested in pre-construction BIM saved 2.25 units in gross rework.',
              remedialNoteFa: '`ROI = 125%` است.',
              remedialNoteEn: '`ROI = 125%`.',
              misconceptions: [],
              solutionFa: 'عالی: `125%`.',
              solutionEn: 'Correct: `125%`.',
              solutionLatex: '\\text{ROI}_{\\text{BIM}} = \\frac{50}{40}\\times 100\\% = 125\\%',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_cm1201_concept',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی · فرق `LOD 350` با `LOD 500` و کاربرد ابزار آزاد `Bonsai`',
          categoryEn: 'Conceptual · `LOD 350` vs. `LOD 500` & OpenBIM Tools',
          questionFa: 'آیا `LOD 500` به معنای مدل‌سازی تک‌تک پیچ و مهره‌ها و رزوه‌های پیچ در نرم‌افزار است؟ اگر نه، معنای دقیق آن در استاندارد `BIMForum` چیست؟',
          questionEn: 'Does `LOD 500` require modeling every microscopic bolt thread? State its true `BIMForum` definition.',
          solutionFa: 'خیر؛ جزئیات ساخت مثل پیچ و جوش متعلق به `LOD 400` است. **`LOD 500`** یک وضعیت **تایید میدانی چون‌ساخت (`Field-Verified As-Built`)** است: یعنی شکل هندسی حتی ممکن است ساده‌تر از `LOD 400` باشد، اما موقعیت دقیق پس از اجرا، مشخصات واقعی تجهیز نصب‌شده، تاریخ راه‌اندازی و سند گارانتی (`COBie / O&M`) روی آن تثبیت شده باشد.',
          solutionEn: 'No; fabrication bolt/weld details sit at `LOD 400`. **`LOD 500`** represents **field-verified As-Built** status confirming exact post-construction placement, installed equipment serials, and O&M warranty attributes.',
        },
        {
          id: 'tex_cm1201_quiz',
          category: 'quiz',
          categoryFa: 'آزمون چهارگزینه‌ای پایان درس',
          categoryEn: 'End-of-Lesson Quiz',
          questionFa: 'در استاندارد `ISO 19650` کدام ترتیب مخازن در **محیط داده مشترک (`CDE`)** صحیح است و انتقال گزارش تداخل سبک میان نرم‌افزارها با چه فرمتی انجام می‌شود؟',
          questionEn: 'Which sequence defines the four `ISO 19650 CDE` states, and which OpenBIM format exchanges lightweight clash issues?',
          optionsFa: [
            '`WIP → Shared → Published → Archived` و فرمت سبک `BCF`',
            '`Draft → Final → Print → Delete` و فرمت `JPG`',
            '`Shared → WIP → Published → Archived` و ارسال کل فایل `RVT`',
            '`LOD 100 → LOD 500` و فرمت جدول اکسل بدون `GUID`',
          ],
          optionsEn: [
            '`WIP → Shared → Published → Archived` with lightweight `BCF`',
            '`Draft → Final → Print → Delete` with `JPG`',
            '`Shared → WIP → Published → Archived` mailing full native files',
            '`LOD 100 → LOD 500` spreadsheets without element `GUID`',
          ],
          correctIndex: 0,
          solutionFa: 'چهار مخزن `CDE` در استاندارد `ISO 19650` به ترتیب **`WIP → Shared → Published → Archived`** هستند و تبادل تداخل سبک میان نرم‌افزارهای مختلف بر عهده فرمت باز **`BCF`** روی شناسه یکتای **`GUID`** المان‌هاست.',
          solutionEn: '`WIP → Shared → Published → Archived` governs CDE workflows while `BCF` communicates element-linked clash viewpoints across tools.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'کانتینر اطلاعاتی `CDE` و `BCF`', termEn: 'CDE Information Container & BCF', symbol: 'CDE/BCF', noteFa: 'بسته فایل یا مدل دارای شناسه یکتا و کد وضعیت در `ISO 19650` و فایل سبک گزارش تداخل `OpenBIM`', noteEn: 'Tracked file container in ISO 19650 CDE & lightweight OpenBIM issue package (`BCF`)' },
      ],
      flashcards: [
        { id: 'fc_cm1201_1', category: 'definition', frontFa: 'تفاوت **`OIR` / `AIR` / `PIR` / `EIR`** با **`BEP`** در سری `ISO 19650` چیست؟', frontEn: 'Distinguish Employer `EIR` from Delivery Team `BEP` in `ISO 19650`.', backFa: '`EIR` نیازهای اطلاعاتی کارفرما (چه چیزی، چه زمانی و با چه فرمتی می‌خواهد) را تعریف می‌کند؛ `BEP` برنامه عملیاتی تیم اجرا/مشاور برای نحوه تحویل، نام‌گذاری، مختصات و `LOD` پاسخ به `EIR` است.', backEn: '`EIR` states what information the Employer requires and when; `BEP` details how the delivery team will model, name, coordinate, and deliver it.', latex: '\\text{OIR} \\to \\text{AIR/PIR} \\to \\text{EIR (Ask)} \\leftrightarrow \\text{BEP (Answer)}' },
      ],
      bibliographyIds: ['src_intl_rics_aace_iso', 'src_ir_pub55_rev3'],
      crossFacultyLinks: [
        { facultyId: 'fac10', lessonId: 'f10_bim_4d5d', labelFa: 'CM-1202 · تداخل‌سنجی، زمان‌بندی 4D و آشتی متره 5D', labelEn: 'CM-1202 · Clash Detection, 4D & 5D QTO Audit', relationFa: 'بسط مستقیم مدل `LOD 350 / IFC` به شبیه‌سازی زمان و ممیزی مقادیر', relationEn: 'Extends `LOD 350` IFC models into 4D time and 5D cost checks', direction: 'application' },
        { facultyId: 'fac10', lessonId: 'f10_commissioning', labelFa: 'CM-1301 · راه‌اندازی، چون‌ساخت و تحویل بهره‌برداری', labelEn: 'CM-1301 · Commissioning, As-Built & O&M', relationFa: 'اتصال مدل `LOD 500` و داده‌های `COBie` به تحویل پایانی دارایی', relationEn: 'Feeds field-verified `LOD 500` data into O&M handover', direction: 'application' },
        { facultyId: 'fac12', lessonId: 'f12_j3', labelFa: 'ریاضیات J3 · پایتون علمی و پردازش داده‌های مهندسی', labelEn: 'Math J3 · Scientific Python Workflow', relationFa: 'اسکریپت‌نویسی پایتون و `IfcOpenShell` برای کنترل خودکار کیفیت مدل‌های `IFC`', relationEn: 'Powers `IfcOpenShell` Python scripts automating IFC model auditing', direction: 'prerequisite' },
      ],
      qualityRubric: { depth25: 25, fromZero20: 20, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  // =========================================================================
  // CM-1202 (`f10_bim_4d5d`): Clash Detection, 4D BIM, 5D QTO & Workshop 10
  // =========================================================================
  f10_bim_4d5d: {
    subtopicId: 'f10_bim_4d5d',
    facultyId: 'fac10',
    code: 'CM-1202',
    titleFa: 'تداخل‌سنجی مدل‌ها، اتصال به WBS و زمان‌بندی (4D BIM)، برآورد 5D و آشتی مقادیر (کارگاه ۱۰)',
    titleEn: 'Clash Detection, WBS-Linked 4D Sequencing, 5D BIM Take-Off & Manual Audit (Workshop 10)',
    prerequisitesFa: [
      'مبانی BIM، LOD و ISO 19650 (CM-1201)',
      'ساختار شکست کار WBS و زمان‌بندی CPM (CM-102 و CM-801)',
      'قواعد متره خالص بتن، آرماتور و معماری (CM-202 و CM-203)',
    ],
    prerequisitesEn: [
      'BIM, LOD & ISO 19650 CDE (CM-1201)',
      'WBS & CPM scheduling (CM-102, CM-801)',
      'Manual concrete, rebar BBS & finishes QTO (CM-202, CM-203)',
    ],
    learningObjectivesFa: [
      'تنظیم قوانین **تداخل‌سنجی سه‌گانه (`Hard Clash`، `Soft / Clearance Clash` و `4D Spatial Clash`)** با اولویت‌بندی رشته‌ها (لوله ثقلی فاضلاب در برابر سازه، داکت و سینی برق).',
      'نگاشت سیستماتیک اشیاء `IFC / BIM` (`Element GUID` / `Type Mark`) به **کد `WBS` و فعالیت‌های `CPM`** برای شبیه‌سازی **۴بعدی (`4D BIM`)** ترتیب ساخت، دمونتاژ شمع‌های جک، مسیر حمل و شعاع تاورکرین.',
      'ممیزی انتقادی **متره و برآورد ۵بعدی (`5D BIM QTO`)** در **کارگاه ۱۰ (`ws_10_bim`)**: کشف ۵ تله کلاسیک خروج خودکار اکسل از مدل (دوباره‌شماری گره، حذف قالب‌بندی و کارهای موقت، تفاوت قواعد کسورات بازشو و طول هم‌پوشانی میلگرد) و **آشتی عددی با ریزمتره دستی و فهرست‌بهای ۱۴۰۴ / `RICS NRM`**.',
    ],
    learningObjectivesEn: [
      'Author multi-trade **Clash Matrices** spanning **Hard** (physical collisions), **Soft/Clearance** (access & insulation buffers), and **4D Spatial-Temporal** conflicts (crane swings, temporary shoring).',
      'Bind BIM objects (`GUID / Classification Code`) to **`WBS` packages and `CPM` schedule dates** to build **4D simulations** validating pour sequence, form stripping, and site logistics.',
      'Audit **5D BIM automated take-offs** inside **Workshop 10 (`ws_10_bim`)** against Iranian **1404 Price List** & **RICS NRM** measurement rules, reconciling joint overlaps, unmodeled temporary works, opening deductions, and rebar lap allowances.',
    ],
    introductionFa:
      'داشتن مدل سه‌بعدی رنگارنگ زمانی ارزش مهندسی و مالی پیدا می‌کند که به سه خروجی عملی دفتر فنی متصل شود: ۱) پاک‌سازی تداخل‌ها پیش از تخریب در کارگاه (**`Clash Detection`**)، ۲) دیدن فیلم دقیق توالی ساخت در گذر هفته‌ها روی شبکه **`CPM` (`4D BIM`)** و ۳) استخراج دقیق و **راستی‌آزمایی‌شده** مقادیر و هزینه (**`5D BIM`**). درس حاضر — هم‌زمان با **کارگاه ۱۰ (`ws_10_bim`)** — یکی از مهم‌ترین مهارت‌های کمی کارشناس `BIM 4D/5D` و متره‌بر را می‌آموزد: **چرا هرگز نباید جدول اکسل خام خروجی گرفته از `Revit` یا `IFC` را بدون آشتی با متره دستی و مقدمه فهرست‌بها وارد صورت‌وضعیت و مناقصه کرد!**',
    introductionEn:
      'A federated 3D model unlocks executive ROI only when converted into three field engines: zero-rework **Clash Resolution**, schedule-driven **4D Sequencing**, and auditable **5D Cost & Take-Off (`QTO`)**. Paired directly with **Workshop 10 (`ws_10_bim`)**, this module tackles a crucial real-world trap: **why raw BIM schedules cannot be copied blindly into tenders or payment certificates without disciplined QS auditing against Price List and NRM measurement rules.**',
    conceptualExplanationFa: [
      '**سه‌گانه تداخل‌سنجی هوشمند (`Clash Matrix`: Hard, Soft, 4D)**: تداخل‌سنجی مؤثر یک دکمه «اجرای تداخل کل در برابر کل» که ۵۰٬۰۰۰ تداخل کاذب بدهد نیست! مهندس `BIM` باید بر اساس **ماتریس اولویت رشته‌ها** تست تعریف کند (مثلاً سازه باربر ثابت است؛ لوله‌های ثقلی فاضلاب و بارانی به‌دلیل شیب ثابت اولویت اول مسیر دارند؛ داکت اصلی هوا دوم و لوله‌های تحت‌فشار/سینی برق با قابلیت انحراف در اولویت آخرند). سه نوع تداخل پایش می‌شوند: ۱) **تداخل سخت (`Hard Clash`)**: برخورد فیزیکی دو جسم (مثلاً لوله چدنی داخل تیر بتن مسلح بدون بازشو/غلاف)؛ ۲) **تداخل نرم یا حریم (`Soft / Clearance Clash`)**: رعایت حریم نگهداری شیرآلات، فضای بازشدن درب تابلو برق یا ضخامت عایق؛ ۳) **تداخل فضایی-زمانی (`4D Clash`)**: برخورد بازوی تاورکرین با خرپای نصب‌شده سقف سوله یا مسدودشدن مسیر ورود میکسر در هفته دوازدهم.',
      '**معماری اتصال `4D BIM` (`Model ↔ WBS ↔ CPM`)**: برای ساخت شبیه‌سازی `4D`، ابتدا هر المان مدل باید کد یکپارچه طبقه، زون و المان (مثل `Z1-L03-CONC-COL` مطابق ساختار `WBS`) داشته باشد تا ابزارهایی مانند `Navisworks Timeliner` یا `Bonsai` (رایگان) به‌صورت خودکار المان‌ها را با شناسه فعالیت شبکه `CPM` متصل کنند. مدل‌سازی تنها سازه دائم کافی نیست؛ در `4D` حرفه‌ای باید **اقلام موقت (`Temporary Works`)** مثل دیواره شمع‌کوبی گود، اسکافولد/داربست نمای بیرونی و دپوی مصالح نیز با زمان حضور و برچیدن (`Construct / Temporary / Demolish`) تعریف شوند.',
      '**متره `5D BIM` و ۴ خطای ویرانگر اعتماد کور به مدل (محور کارگاه ۱۰ `ws_10_bim`)**: بسیاری از کارفرمایان با خرید نرم‌افزار `BIM` گمان می‌کنند کارشناس متره حذف شده است؛ اما در عمل مدل‌سازی با منطق «مدل نمایشی» انجام می‌شود نه منطق «قواعد متره فهرست‌بها»! مهم‌ترین مغایرت‌هایی که در **کارگاه ۱۰** باید آشتی داده شوند عبارت‌اند از: (الف) **خطای هم‌پوشانی گره (`Join Geometry Overlap`)**: اگر تیر، ستون و دال در مدل روی هم هم‌پوشانی داشته باشند، متره خودکار بتن مشترک گره‌ها را ۲ بار می‌شمرد! (ب) **اقلام نامدل‌شده (`Unmodeled Pay Items`)**: قالب‌بندی بتن، پشت‌بند، داربست زیر سقف، ملات زیرسنگ، عایق‌های لایه‌ای نازک و برش/پرت ورق معمولاً در مدل `LOD 300` وجود ندارند و باید از روی مساحت سطوح و فرمول دفتر فنی افزوده شوند؛ (پ) **قواعد کسورات بازشو و ضرایب اجرا**: طبق مقدمه فهرست‌بهای ابنیه ۱۴۰۴ (یا `RICS NRM 2`) پنجره‌های کوچک‌تر از حد نصاب ممکن است تمام یا بخشی از دیوار/نازک‌کاری کسر نشوند، اما مدل خام تمام بازشوها را کم می‌کند؛ (ت) **میلگرد کارگاهی (`LOD 300` در برابر `400`)**: مدل سازه معمولی میلگردها را ندارد یا بدون طول وصله (`Lap Splice`) و قلاب محاسبه می‌کند که وزن واقعی `BBS` را تا ۱۵–۲۵٪ کمتر نشان می‌دهد!',
    ],
    conceptualExplanationEn: [
      '**Tri-Modal Clash Matrix (Hard, Soft, 4D)**: Effective coordination never clicks "Run All vs. All" generating 50,000 noisy false positives! Coordinators define trade priority rules (Structural Frame fixed > Gravity Drainage fixed slope > Large HVAC trunks > Flexible pressurized piping/conduits) across three clash layers: **Hard Clashes** (physical penetration without sleeves), **Soft/Clearance Clashes** (valve access zones, door swings, insulation thickness), and **4D Spatial Clashes** (crane boom clearance vs. erected roof trusses or haul-road blockages).',
      '**4D Sequence Binding (`Object GUID ↔ WBS ID ↔ CPM Dates`)**: True 4D sequencing maps structured model zone/level tokens (`Z1-L03-SLAB`) directly to `CPM` task IDs using task-type rules (`Construct`, `Demolish`, `Temporary`). Including temporary shoring, scaffolding, and crane radii prevents dangerous field bottlenecks weeks before crews arrive.',
      '**5D QTO Auditing (Core of Workshop 10 `ws_10_bim`)**: Automated schedule extraction from `Revit` or `IFC` **cannot** substitute for a qualified Quantity Surveyor. Four recurring discrepancies require manual reconciliation: (1) **Unjoined Geometry Overlaps** double-counting beam-column-slab intersections; (2) **Unmodeled Temporary & Finish Scope** (formwork surfaces, shoring, screed bedding, fireproofing, welding waste omitted at `LOD 300`); (3) **Measurement Rule Mismatches** (raw BIM cuts every door/window opening cleanly, whereas Iranian 1404 Price List / NRM preambles ignore minor openings below threshold caps); and (4) **Rebar Lap & Proxy Gaps** (omitted `Lap/Hook` weight plus `IfcBuildingElementProxy` items vanishing from schedules).',
    ],
    definitions: [
      {
        termFa: 'قوانین اولویت تداخل (`Trade Priority Hierarchy`)',
        termEn: 'MEP–Structure Clash Priority Hierarchy',
        defFa: 'قانون فنی تعیین اینکه در نقطه برخورد، کدام سیستم ثابت می‌ماند و کدام سیستم باید تغییر مسیر دهد: معمولاً سازه و لوله‌های ثقلی شیب‌دار ثابت‌اند و لوله‌های تحت‌فشار و سینی برق جابه‌جا می‌شوند.',
        defEn: 'Coordination hierarchy determining which trade yields on collision: gravity-sloped drains and primary concrete structure hold position while pressurized pipes and cable trays reroute.',
      },
      {
        termFa: 'آشتی مقادیر `5D BIM` (`QTO Reconciliation`)',
        termEn: '5D Model vs. Manual Take-Off Reconciliation',
        defFa: 'فرآیند ممیزی و تطبیق خط‌به‌خط جداول خروجی نرم‌افزار مدل‌سازی با ریزمتره دستی مهندسی و بندهای مقدمه فهرست‌بها پیش از انتشار برگ برآورد مناقصه یا صورت‌وضعیت.',
        defEn: 'Line-by-line engineering audit bridging raw BIM model outputs with governing Price List / NRM measurement rules prior to issuing tender BoQs or billing certificates.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرمول ممیزی و آشتی متره ۵بعدی (`5D Audited Pay Quantity`)',
        nameEn: '5D Audited Pay Quantity Reconciliation Formula',
        latex: 'Q_{\\text{Audited}} = Q_{\\text{BIM,Raw}} - Q_{\\text{Overlap}} + Q_{\\text{Unmodeled}} + \\Delta Q_{\\text{Rule/Opening}}',
        symbolsFa: '$Q_{\\text{BIM,Raw}}$: عدد خام خروجی جدول مدل، $Q_{\\text{Overlap}}$: حجم/مساحت همپوشانی گره‌های تکراری (`e.g. Slab-Beam`)، $Q_{\\text{Unmodeled}}$: اقلام حذف‌شده در سطح `LOD 300` (قالب‌بندی، وصله میلگرد)، $\\Delta Q_{\\text{Rule}}$: تعدیل بر اساس آستانه کسورات مقدمه فهرست‌بها.',
        symbolsEn: '$Q_{\\text{BIM,Raw}}$: raw model output, $Q_{\\text{Overlap}}$: unjoined node overlap deduction, $Q_{\\text{Unmodeled}}$: omitted temp/lap items, $\\Delta Q_{\\text{Rule}}$: preamble opening/rounding adjustments.',
      },
      {
        nameFa: 'نرخ خطای خام متره مدل (`Raw 5D Variance %`) و چگالی گره `4D WBS`',
        nameEn: 'Raw 5D Extraction Error Rate & 4D WBS Mapping Coverage',
        latex: '\\varepsilon_{5D,\\%} = \\frac{|Q_{\\text{BIM,Raw}} - Q_{\\text{Audited}}|}{Q_{\\text{Audited}}}\\times 100\\%,\\qquad \\text{4D Coverage} = \\frac{N_{\\text{Mapped to WBS}}}{N_{\\text{Total Objects}}}\\times 100\\%',
        symbolsFa: 'هدف تیم حرفه‌ای رسیدن `4D Coverage` به `≥ 98%` پیش از شبیه‌سازی زمان و رساندن خطای خام `5D` پس از اصلاح به زیر `1%` در آشتی با متره دستی است.',
        symbolsEn: 'Target `≥98%` object-to-WBS mapping coverage for valid 4D sequencing and reconcile raw `5D` discrepancies within `<1%` audit tolerance.',
      },
    ],
    units: [
      {
        quantityFa: 'تلورانس تداخل سخت (`Hard Tolerance`)',
        quantityEn: 'Clash Detection Tolerance Band',
        siUnit: '0 – 25 mm',
        noteFa: 'در سازه و لوله اصلی معمولاً `10–25 mm`؛ در حریم نرم نگهداری تجهیزات `300–600 mm`',
        noteEn: 'Hard collisions `10–25 mm`; Soft valve/door maintenance clearances `300–600 mm`',
      },
      {
        quantityFa: 'تلورانس آشتی متره کارگاه ۱۰ (`5D Audit`)',
        quantityEn: 'Workshop 10 QTO Audit Variance',
        siUnit: '% vs Manual BoQ',
        noteFa: 'تفاوت خام مدل تا قبل از آشتی گاهی به `10–35%` می‌رسد که با جدول آشتی به زیر `1%` می‌رسد',
        noteEn: 'Raw model exports often drift `10–35%` prior to human QS reconciliation',
      },
    ],
    workedExample: {
      titleFa: 'کارگاه ۱۰ (`ws_10_bim`): آشتی مقادیر `5D BIM` یک طبقه بتنی در برابر متره دستی و فهرست‌بهای ۱۴۰۴ (داده آموزشی)',
      titleEn: 'Workshop 10 (`ws_10_bim`): 5D BIM vs. Manual Take-Off Variance Reconciliation (Hypothetical)',
      givenFa:
        'داده‌های فرضی/آموزشی کارگاه ۱۰: یک طبقه از سازه آموزشی دارای مقادیر خام خروجی جدول `BIM (LOD 300)` و بررسی دفتر فنی به شرح زیر است:\n' +
        '۱) **بتن ستون و تیر (`C30`)**: مدل خام `168.0 m³` گزارش کرده، ولی تیم آشتی تشخیص داد مدل تیرها تا مرکز ستون‌ها کشیده شده و **`14.5 m³` همپوشانی گره تیر–ستون و دال** دوبار شمرده شده است.\n' +
        '۲) **قالب‌بندی بتن (`Formwork`)**: مدل خام `LOD 300` اصلاً سطوح موقت قالب‌بندی را مدل نکرده (`0 m²`)؛ در متره دستی دفتر فنی **`780 m²`** قالب‌بندی سطوح جانبی و زیر دال محاسبه شد.\n' +
        '۳) **آرماتور (`Rebar`)**: مدل اولیه با نرخ تقریبی **`17.2 ton`** آرماتور مستقیم برآورد کرده بود، ولی با افزودن طول قلاب و هم‌پوشانی وصله (`+12%` معادل **`+2.06 ton`**) وزن واقعی جدول `BBS` برابر **`19.26 ton`** است.\n' +
        '۴) **دیوارچینی داخلی با بازشوی کوچک**: مدل خام کل کسورات پنجره‌های کوچک هواکش را کم کرده و **`310 m²`** داده، اما طبق قاعده مقدمه کارگاهی بازشوهای کوچک زیر آستانه کسر نمی‌شوند (`+18.0 m²`).\n' +
        'مقادیر تاییدشده (`Q_Audited`) و درصد خطای برآورد خام (`Raw 5D Variance %`) برای بتن و کل بسته (`با قیمت فرضی 10 واحد/m³ بتن و 1 واحد/m² قالب و 12 واحد/ton میلگرد و 2 واحد/m² دیوار`) را بیابید.',
      givenEn:
        'Hypothetical Workshop 10 data (`LOD 300` model vs. manual QS audit):\n' +
        '1) **Concrete (`10 units/m³`)**: Raw BIM `168.0 m³` includes `14.5 m³` unjoined beam-column/slab overlap.\n' +
        '2) **Formwork (`1 unit/m²`)**: Unmodeled in `LOD 300` (`0 m²` raw vs. `780 m²` manual net).\n' +
        '3) **Rebar (`12 units/ton`)**: Raw straight bar estimate `17.20 ton` misses `+12%` (`+2.06 ton`) hooks & lap splices.\n' +
        '4) **Masonry (`2 units/m²`)**: Raw BIM `310 m²` over-deducts `18.0 m²` of small openings exempt under measurement preambles.\n' +
        'Reconcile audited quantities and compute raw 5D financial discrepancy.',
      steps: [
        {
          fa: 'محاسبه مقادیر آشتی‌شده تایید برای تک‌تک اقلام کارگاه ۱۰:',
          en: 'Reconcile audited pay quantities per discipline item:',
          latex: 'Q_{\\text{Conc}} = 168.0 - 14.5 = 153.5\\;\\text{m}^3,\\quad Q_{\\text{Form}} = 780.0\\;\\text{m}^2,\\quad Q_{\\text{Rebar}} = 19.26\\;\\text{ton},\\quad Q_{\\text{Wall}} = 328.0\\;\\text{m}^2',
        },
        {
          fa: 'مقایسه مالی برآورد خام مدل در برابر برآورد آشتی‌شده دفتر فنی:',
          en: 'Compare raw BIM 5D cost vs. audited BoQ cost:',
          latex: 'C_{\\text{Raw}} = 168(10) + 0(1) + 17.2(12) + 310(2) = 2{,}506.4\\;\\text{units}',
        },
        {
          fa: 'مبلغ واقعی آشتی‌شده و درصد خطای اتکای کور به مدل `5D`:',
          en: 'Audited BoQ cost & total raw model error percentage:',
          latex: 'C_{\\text{Audited}} = 153.5(10) + 780(1) + 19.26(12) + 328(2) = 3{,}202.1\\;\\text{units} \\implies \\varepsilon_{\\text{Net}} = \\frac{|2{,}506.4 - 3{,}202.1|}{3{,}202.1} = 21.7\\%\\;\\text{Under-Estimate!}',
        },
      ],
      answerFa:
        'اتکای کور به خروجی خام مدل ۵بعدی در این طبقه همزمان **بتن را `9.4%` بیش‌شماری** می‌کرد و به‌سبب حذف قالب‌بندی و وصله آرماتور **کل هزینه واقعی را `21.7%` (`695.7` واحد) کمتر نشان می‌داد**! تنها پس از تنظیم **برگه آشتی کارگاه ۱۰** بودجه و برآورد معتبر به دست می‌آید.',
      answerEn:
        'Blindly exporting raw 5D BIM numbers simultaneously **overstated concrete by `9.4%`** while **understating total trade cost by `21.7%` (`-695.7` units)** due to unmodeled formwork and rebar laps. Workshop 10 human auditing closes every blind spot.',
    },
    diagramType: 'const_cpm_network',
    diagramCaptionFa: 'هم‌پیوندی شناسه اشیاء `BIM (GUID)` با ساختار `WBS` و شبکه زمانی `CPM` (`4D`) در کنار حلقه ممیزی و آشتی `5D QTO`.',
    diagramCaptionEn: 'Coupling model object GUIDs to `WBS/CPM` dates (`4D`) alongside human QS auditing for `5D` BoQ reconciliation.',
    commonMistakesFa: [
      'اجرای تست تداخل به‌صورت «کل پروژه علیه کل پروژه» که هزاران تداخل جزیی و تکراری (مثل تلاقی لوله‌های یک سیستم در یک زانو) تولید کرده و تیم را از تداخل‌های بحرانی سازه/تأسیسات غافل می‌کند.',
      'صادر کردن جدول متره مستقیماً از مدل بدون بررسی وضعیت پیوند هندسی (`Join Order` تیر–ستون–دال) و بدون افزودن اقلام نامدل‌شده `LOD 300` (قالب‌بندی، شمع، وصله میلگرد).',
      'فراموش کردن اقلام موقت (`Temporary Works`) مانند داربست نما، دپوی میلگرد و دیواره شمع‌کوبی در انیمیشن `4D` که باعث تداخل مسیر حمل یا جرثقیل در حین ساخت می‌شود.',
    ],
    commonMistakesEn: [
      'Running unfiltered "All vs. All" clash matrices drowning engineers in thousands of duplicate within-system fitting intersections.',
      'Treating raw model schedules as tender BoQs without verifying geometry joins (`beam-column-slab`) or adding unmodeled temporary works.',
      'Omitting shoring, scaffolding, and crane swing volumes from `4D` simulations, hiding real site logistics bottlenecks.',
    ],
    practicalNotesFa: [
      'در تب دوم (`bim_clash_4d`) و تب سوم (`bim_5d_audit_ws10` — **شبیه‌ساز کارگاه ۱۰**) آزمایشگاه `ConstructionBimInfoLab` زیر همین درس، تداخل‌سنجی `4D` روی نمای برش ساختمان، جدول نگاشت `WBS-IFC` و آشتی زنده متره با خروجی `CSV` را تمرین کنید.',
    ],
    practicalNotesEn: [
      'Open Tabs 2 & 3 of `ConstructionBimInfoLab` below to run live 4D timeline clash simulations, fix MEP–beam collisions, and complete the **Workshop 10** 5D reconciliation audit + CSV export.',
    ],
    exercises: [
      {
        id: 'f10_ex_bim2',
        questionFa: 'در جدول تداخل‌سنجی کارگاه، کانال مستطیلی تهویه مطبوع ارتفاع `50 cm` با تیر بتنی سقف برخورد کرده و هم‌زمان یک لوله ثقلی فاضلاب با شیب `2%` نیز از نزدیکی همان محور عبور می‌کند. اولویت جابه‌جایی با کدام است و چرا؟',
        questionEn: 'A `50 cm` HVAC duct clashes with a concrete girder near a `2%`-sloped gravity sewer pipe. Which system yields and why?',
        solutionFa: 'تیر بتنی سازه‌ای ثابت است؛ لوله ثقلی فاضلاب به‌دلیل اجبار شیب مستمر `2%` جهت حرکت ثقلی و اتصال به رایزر، در اولویت حفظ مسیر قرار می‌گیرد (اگرچه از ابتدا باید زیر دال و خارج از جان تیر یا با غلاف پیش‌بینی‌شده عبور کند). لذا کانال تهویه (تبدیل به مقطع پهن‌تر کم‌ارتفاع `Wide-Flat Duct` یا تغییر تراز از مسیر فرعی) یا بازشوی مجاز طراحی‌شده توسط مهندس سازه راه‌حل اول است.',
        solutionEn: 'Concrete structure holds fixed; continuous `2%` gravity sewer lines hold slope priority over flexible ductwork. Resize the HVAC trunk into a flat aspect ratio or request an engineered beam sleeve early at `LOD 350`.',
        solutionLatex: '\\text{Priority: Structure} \\ge \\text{Gravity Slope }(2\\%) > \\text{HVAC Duct} > \\text{Pressurized Pipe / Tray}',
      },
    ],
    summaryFa: 'تداخل‌سنجی هدفمند، شبیه‌سازی زمان و لجستیک `4D BIM` و **آشتی انتقادی متره `5D` در کارگاه ۱۰**، مدل دیجیتال را از یک فایل گرافیکی به ابزار تصمیم‌گیری دقیق مالی و اجرایی تبدیل می‌کنند.',
    summaryEn: 'Priority-driven clash resolution, `WBS`-bound 4D site staging, and rigorous **Workshop 10 5D QTO reconciliation** convert BIM into reliable cost and schedule control.',
    references: [
      'Eastman, C. et al. BIM Handbook (4th Ed., 2025) — Chapters on 4D Scheduling & 5D Estimating.',
      'UK BIM Framework / ISO 19650 · RICS NRM 1 & 2 · فهرست‌بهای ابنیه ۱۴۰۴ (مقدمه فصول بتن و دیوار).',
    ],
    recommendedCalcId: 'construction_lab',
    recommendedConstructionMode: 'takeoff_concrete',
    academicExt: {
      lastReviewedDate: '2026-12-09',
      standardDisclaimerFa:
        'اعداد جدول آشتی `5D BIM`، قیمت‌های واحد نمونه و سناریوی تداخل کارگاه ۱۰ فرضی و آموزشی هستند؛ در پروژه‌های واقعی برآورد قطعی تنها پس از انطباق کامل با فهارس ابلاغی پیمان و کنترل نقشه اجرایی توسط ناظر معتبر است.',
      standardDisclaimerEn:
        'Workshop 10 5D quantities, unit rates, and clash scenarios are hypothetical training datasets; live project BoQs must follow bound contract price lists and verified construction drawings.',
      interactiveSandboxType: 'construction_bim_info_lab',
      interactiveSandboxDefaultTab: 'bim_5d_audit_ws10',
      physicalInterpretationFa: 'مدل `5D` بدون آشتی دفتر فنی مثل ترازوی دیجیتالی است که سبد را هم با میوه وزن می‌کند (`Overlap`) و پاکت‌های بیرون سبد (`Formwork / Laps`) را اصلاً روی ترازو نمی‌گذارد!',
      physicalInterpretationEn: 'Raw `5D` exports without QS auditing act like an uncalibrated scale: double-counting overlapping structural joints while omitting unmodeled formwork and bar laps sitting beside it.',
      methodComparisonFa: 'در **`4D BIM` پایه** تنها رنگ‌آمیزی پیشرفت قطعات سازه دیده می‌شود؛ اما در **`4D BIM` لجستیکی کارگاه** حضور هم‌زمان تاورکرین، دپوی مصالح، مسیر میکسر و پله موقت در هفته به هفته شبیه‌سازی شده و از قفل شدن کارگاه در طبقات میانی پیشگیری می‌شود.',
      methodComparisonEn: 'Basic 4D animations only fade permanent concrete in/out; true construction 4D layers temporary shoring, crane reach envelopes, and haul lanes weekly to uncover staging bottlenecks.',
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa: 'اصلاح عدد خام خروجی جدول مدل با کم کردن احجام تکراری گره‌ها و افزودن اقلام موقت و تعدیل قواعد کسر بازشوها.',
          derivationEn: 'Corrects raw model extraction via intersection subtraction, unmodeled ancillary addition, and measurement-preamble rule offsets.',
          assumptionsFa: ['فهرست کسورات بازشو و ترتیب محاسبه مطابق مقدمه فهرست‌بهای مبنای پیمان استخراج شده باشد'],
          assumptionsEn: ['Opening threshold exemptions and joint deduction priorities reflect governing contract Price List / NRM preambles.'],
          limitationsFa: ['تغییر نقشه در فاز اجرا (`ASI / Revision`) نیازمند بازآشتی سریع در نسخه جدید `Published` مدل است.'],
          limitationsEn: ['Design variations require re-running reconciliation across the updated `Published` model revision.'],
          standardBasis: 'RICS NRM 1/2 & فهرست‌بهای ابنیه ۱۴۰۴',
        },
        {
          formulaIndex: 1,
          derivationFa: 'نسبت خطای قدر مطلق بین خروجی اتوماتیک مدل و عدد آشتی‌شده نهایی دفتر فنی.',
          derivationEn: 'Normalized absolute error percentage gauging reliability of automated model take-offs before QS cleanup.',
          assumptionsFa: ['تمام اشیاء مدل با کد `WBS` و طبقه‌بندی استاندارد برچسب‌گذاری شده باشند'],
          assumptionsEn: ['Objects carry unambiguous WBS / Uniformat tokens and zero orphan `Proxy` geometries.'],
          limitationsFa: ['در خطاهای ترکیبی (+ برای همپوشانی و − برای قلم حذف‌شده)، مجموع ریالی ممکن است ظاهراً یکدیگر را خنثی کنند؛ لذا ممیزی باید در **سطح تک‌تک ردیف‌ها** انجام شود!'],
          limitationsEn: ['Positive overlap errors and negative omitted scope can mask each other in grand totals—auditing MUST happen line-by-line!'],
          standardBasis: 'Workshop 10 Audit Standard',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح ۱ (مقدماتی) · شناسایی خطای همپوشانی در جدول متره `5D` یک تیر و دو ستون',
          levelEn: 'Basic · Joint Overlap Correction Across Beam–Column Take-Off',
          standardBasisFa: 'مقدمه فصل بتن فهرست‌بهای ابنیه ۱۴۰۴ و قواعد متره سازه',
          standardBasisEn: '1404 Concrete QTO Preamble & Joint Rules',
          titleFa: 'اصلاح حجم بتن تیری که آکس‌به‌آکس مدل شده است',
          titleEn: 'Deduction of Unjoined Column Cap Volumes Inside a Continuous Beam',
          givenFa: 'یک تیر بتنی با مقطع `0.40 m × 0.50 m` در مدل سه‌بعدی از آکس ستون اول تا آکس ستون دوم به طول `6.00 m` مدل شده و با ستون‌های `0.40 m × 0.40 m` پیوند (`Join`) نخورده است. جدول `5D` چه حجمی خروجی داده و حجم خالص واقعی چقدر است؟',
          givenEn: 'A `0.40 m × 0.50 m` concrete beam is modeled center-to-center across `6.00 m` without joining its two `0.40 m × 0.40 m` end columns. Compare raw `5D` output vs. true net clear-span beam volume.',
          assumptionsFa: ['ستون‌ها در ارتفاع کامل کف تا زیر دال حساب شده‌اند.'],
          assumptionsEn: ['Columns are already measured full height through the joint node.'],
          steps: [
            {
              fa: 'حجم خام مدل از آکس تا آکس (شامل دو سر تیر داخل ستون):',
              en: 'Raw center-to-center BIM beam output:',
              latex: 'V_{\\text{Raw}} = 0.40\\times 0.50\\times 6.00 = 1.200\\;\\text{m}^3',
            },
            {
              fa: 'طول آزاد واقعی بین بر دو ستون (`6.00 - 2×0.20 = 5.60 m`) و حجم خالص آشتی‌شده:',
              en: 'Clear span subtracting two half-column widths (`0.40 m` total overlap):',
              latex: 'V_{\\text{Net}} = 0.40\\times 0.50\\times 5.60 = 1.120\\;\\text{m}^3 \\implies \\text{Over-Count} = +0.080\\;\\text{m}^3\\;(+7.1\\%)',
            },
          ],
          answerFa: 'عدم `Join` صحیح گره در مدل باعث **`+7.1%` اضافه‌شماری غیرواقعی** در ردیف بتن تیر شد (`1.20` به جای `1.12 m³`).',
          answerEn: 'Unjoined geometry overstated the beam concrete volume by **`+7.1%`** (`1.200` vs. `1.120 m³`).',
        },
      ],
      caseStudies: [
        {
          id: 'cs_cm1202_ws10_5d_audit',
          titleFa: 'مطالعه موردی: اختلاف ۱۸ درصدی برآورد مناقصه از مدل خام `5D` و نجات پیمانکار در کارگاه ۱۰ (داده آموزشی)',
          titleEn: 'Case Study: Rescuing a `18%` Under-Bid Caused by Blind `5D` Model Extraction (Training)',
          contextFa: 'پیشنهاد مناقصه یک پروژه سوله صنعتی و اداری با اتکای اولیه به جدول خروجی خام مدل (داده آموزشی)',
          contextEn: 'Hypothetical industrial/office bid relying initially on raw 5D model schedules',
          isHypothetical: true,
          standardBasis: 'Workshop 10 (`ws_10_bim`) Reconciliation Workflow',
          problemFa: 'پیمانکار کل متره بتن و اسکلت را مستقیم از فایل مشاور گرفت و قیمت داد؛ در مرحله بررسی نهایی قبل از بستن پاکت مناقصه مشخص شد مدل فاقد وصله میلگرد، ورق‌های اتصال `LOD 300` و قالب زیر تیرآهن بوده است.',
          problemEn: 'Estimator pulled raw consultant quantities directly into the tender bid, missing rebar lap splices, unmodeled steel gussets (`LOD 300`), and soffit formwork.',
          solutionSummaryFa: 'با اجرای کامل ماتریس آشتی **کارگاه ۱۰ (`ws_10_bim`)** پیش از تحویل پاکت قیمت، `+18.4%` اقلام نامدل‌شده با مستند فهرست‌بهای ۱۴۰۴ اضافه و از امضای قرارداد زیانده جلوگیری شد.',
          solutionSummaryEn: 'Running the Workshop 10 QTO reconciliation matrix before bid submission captured `+18.4%` omitted fabrication and formwork scope.',
          lessonsLearnedFa: ['نرم‌افزار `5D` شتاب‌دهنده متره است، نه جایگزین صلاحیت فنی و قضاوت مهندسی دفتر فنی.'],
          lessonsLearnedEn: ['5D BIM accelerates counting yet never replaces Quantity Surveyor rule verification.'],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'wt_cm1202_5d_audit',
          level: 'intermediate',
          titleFa: 'حل هدایت‌شده: آشتی حجم بتن و درصد خطای خام `5D BIM`',
          titleEn: 'Guided Walkthrough: Reconciling `5D` Concrete Overlap Variance',
          contextFa: 'جدول خام `BIM` حجم دال و تیر طبقه دوم را `220 m³` گزارش کرده اما بررسی هندسی نشان می‌دهد `20 m³` همپوشانی گره تکراری در دال و تیر وجود دارد.',
          contextEn: 'Raw BIM reports `220 m³` concrete across slabs/beams, including `20 m³` double-counted node intersections.',
          steps: [
            {
              id: 'wt_cm1202_s1',
              promptFa: 'گام ۱: حجم خالص آشتی‌شده بتن (`Q_Audited = 220 - 20`) چند مترمکعب است؟',
              promptEn: 'Step 1: Compute audited net concrete volume (`220 - 20`):',
              inputType: 'number',
              expectedNumber: 200,
              tolerance: 0.5,
              hintFa: '`220 - 20 = 200 m³`.',
              hintEn: 'Subtract `20` from `220`.',
              simplerExampleFa: '`200`.',
              simplerExampleEn: '`200`.',
              deeperNoteFa: 'حجم خالص ملاک تایید صورت‌وضعیت ناظر است.',
              deeperNoteEn: 'Audited net volume governs contractor IPC billing.',
              remedialNoteFa: '`Q_Audited = 200 m³` است.',
              remedialNoteEn: '`Q_Audited = 200 m³`.',
              misconceptions: [],
              solutionFa: 'دقیق است: `200 m³`.',
              solutionEn: 'Exact: `200 m³`.',
              solutionLatex: 'Q_{\\text{Audited}} = 220 - 20 = 200\\;\\text{m}^3',
            },
            {
              id: 'wt_cm1202_s2',
              promptFa: 'گام ۲: درصد خطای خام مدل نسبت به عدد آشتی‌شده (`(20 / 200) * 100`) چند درصد بوده است؟',
              promptEn: 'Step 2: Compute raw over-count percentage (`(20 / 200) * 100`):',
              inputType: 'number',
              expectedNumber: 10,
              tolerance: 0.2,
              hintFa: '`20 / 200 = 0.10 -> 10%`.',
              hintEn: '`20 / 200 * 100 = 10%`.',
              simplerExampleFa: '`10`.',
              simplerExampleEn: '`10`.',
              deeperNoteFa: 'خطای ۱۰٪ در بتن اسکلت کل سود پیش‌بینی‌شده پیمانکار یا بودجه کارفرما را جابه‌جا می‌کند!',
              deeperNoteEn: 'A 10% concrete take-off error shifts major structural budgets.',
              remedialNoteFa: 'خطای خام برابر `10%` است.',
              remedialNoteEn: 'Raw variance equals `10%`.',
              misconceptions: [],
              solutionFa: 'عالی: `10%` بیش‌شماری.',
              solutionEn: 'Correct: `10%` raw overstatement.',
              solutionLatex: '\\varepsilon_{5D,\\%} = \\frac{|220 - 200|}{200}\\times 100\\% = 10.0\\%',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_cm1202_concept',
          category: 'conceptual',
          categoryFa: 'تمرین مفهومی · نگاشت اشیاء مدل به `WBS` برای `4D BIM`',
          categoryEn: 'Conceptual · Model Element Coding for Automated `4D` Rules',
          questionFa: 'چرا اتصال دستی هزاران ستون و تیر مدل به برنامه `CPM` غیرعملی است و تیم `BIM` در `BEP` چه تدبیری برای خودکارسازی لینک `4D` پیش‌بینی می‌کند؟',
          questionEn: 'Why is manual object-by-object linking impractical in `4D BIM`, and how do `BEP` rules automate `Model ↔ CPM` binding?',
          solutionFa: 'در پروژه‌های بزرگ با ده‌ها هزار المان، هر المان هنگام مدل‌سازی دارای پارامتر مشترک **`WBS_Code` / `Task_ID`** (مثلاً `T03-SLAB-Z2` به معنای طبقه ۳، دال، زون ۲) می‌شود. در موتور `4D` تنها یک قاعده جست‌وجوی خودکار (`Rule-Based Matching`) نوشته می‌شود که تمام المان‌های دارای مقدار مشترک را به فعالیت هم‌کد در برنامه زمان‌بندی متصل کند و با هر آپدیت مدل خودبه‌خود تازه شود.',
          solutionEn: 'Teams embed a shared `WBS_Code` / `Location_Zone` parameter inside every model family (`e.g. L03-SLAB-Z2`) matching schedule task IDs; rule-based 4D engines then auto-link thousands of elements instantly across model revisions.',
        },
        {
          id: 'tex_cm1202_quiz',
          category: 'quiz',
          categoryFa: 'آزمون چهارگزینه‌ای پایان درس',
          categoryEn: 'End-of-Lesson Quiz',
          questionFa: 'در ممیزی متره `5D BIM` (کارگاه ۱۰)، کدام مورد از دلایل اصلی **کم‌شماری** برآورد خام در مدل `LOD 300` به شمار می‌رود؟',
          questionEn: 'During a Workshop 10 `5D` take-off audit, which item commonly causes raw `LOD 300` exports to **underestimate** true field cost?',
          optionsFa: [
            'حذف اقلام موقت و نامدل‌شده نظیر قالب‌بندی، داربست و طول هم‌پوشانی/وصله میلگرد',
            'تداخل لوله آب با دیوار کناف',
            'بیش‌ازحد بودن رزولوشن رندر دوربین `BCF`',
            'محاسبه بتن تیر به‌صورت پیوسته از آکس ستون',
          ],
          optionsEn: [
            'Unmodeled temporary works (formwork/shoring) and omitted rebar lap/hook weights',
            'A water pipe clashing with a drywall partition',
            'High `BCF` camera screenshot resolution',
            'Unjoined center-to-center beam modeling (which overestimates)',
          ],
          correctIndex: 0,
          solutionFa: 'قالب‌بندی، شمع‌کوبی و طول وصله/قلاب آرماتور معمولاً در مدل `LOD 300` ترسیم نمی‌شوند و عدم افزودن آن‌ها در آشتی دفتر فنی منجر به کم‌برآوردی جدی هزینه اجرا می‌شود.',
          solutionEn: 'Formwork, temporary shoring, and rebar lap/hook allowances are typically absent from `LOD 300` models, triggering severe cost underestimation unless added during QS auditing.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'جدول قواعد تداخل (`Clash Test Matrix`)', termEn: 'Rule-Based Clash Matrix', symbol: 'Clash/4D', noteFa: 'جدول جفت‌رشته‌ها و تلورانس‌های مجاز که تداخل سخت، نرم و زمانی-فضایی `4D` را فیلتر می‌کند', noteEn: 'Discipline-pair tolerance matrix filtering Hard, Soft/Clearance, and 4D logistics clashes' },
      ],
      flashcards: [
        { id: 'fc_cm1202_1', category: 'comparison', frontFa: 'تفاوت **`Hard Clash`**، **`Soft/Clearance Clash`** و **`4D Clash`** چیست؟', frontEn: 'Differentiate **Hard**, **Soft/Clearance**, and **4D Spatial** clashes.', backFa: '`Hard`: برخورد فیزیکی دو المان صلب؛ `Soft`: نقض حریم نگهداری/دسترسی شیر یا درب بدون برخورد فیزیکی؛ `4D`: برخورد زمانی یا مسدودشدن مسیر جرثقیل و لجستیک در یک هفته مشخص.', backEn: '`Hard`: physical intersection; `Soft`: breached maintenance/clearance envelope; `4D`: spatial-temporal conflict across crane paths or temporary works.', latex: 'Q_{\\text{Audited}} = Q_{\\text{BIM}} - Q_{\\text{Overlap}} + Q_{\\text{Unmodeled}} + \\Delta Q_{\\text{Rule}}' },
      ],
      bibliographyIds: ['src_intl_rics_aace_iso', 'src_intl_pmbok8', 'src_ir_fh_abnieh_1404'],
      crossFacultyLinks: [
        { facultyId: 'fac10', lessonId: 'f10_modern', labelFa: 'CM-1201 · مبانی BIM، LOD و محیط داده مشترک ISO 19650', labelEn: 'CM-1201 · BIM Foundations, LOD & ISO 19650 CDE', relationFa: 'تامین مدل `LOD 350 / IFC` پاک‌سازی‌شده پیش از اتصال به زمان و هزینه', relationEn: 'Supplies clean `LOD 350 / IFC` containers for 4D/5D workflows', direction: 'prerequisite' },
        { facultyId: 'fac10', lessonId: 'f10_takeoff', labelFa: 'CM-202 · متره دقیق خاکی، بتن، قالب‌بندی و BBS', labelEn: 'CM-202 · Earthwork, Concrete, Formwork & Rebar BBS QTO', relationFa: 'مرجع قواعد متره دستی برای آشتی و راستی‌آزمایی جداول `5D BIM` در کارگاه ۱۰', relationEn: 'Supplies manual measurement baseline for Workshop 10 5D QTO audit', direction: 'bidirectional' },
        { facultyId: 'fac10', lessonId: 'f10_planning', labelFa: 'CM-801 · شبکه PDM و زمان‌بندی CPM', labelEn: 'CM-801 · PDM Networks & CPM Scheduling', relationFa: 'تامین شناسه‌های فعالیت و تاریخ‌های `ES/EF` جهت گره‌زدن انیمیشن `4D`', relationEn: 'Supplies CPM task IDs and dates powering 4D sequence playback', direction: 'prerequisite' },
      ],
      qualityRubric: { depth25: 25, fromZero20: 20, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },
};
