import { sieves, pressures, type Run, type Station } from '../../lib/soil_lab/experiments';

export interface LabProps {
  uiLang: 'fa' | 'en';
  onOpenLesson: (lesson: string) => void;
}

export type Translate = (fa: string, en: string) => string;
export interface Lesson {
  title: string;
  summary: string;
  ref: string;
  lessonId: string;
  tools: [string, string][];
  options: string[];
  prompt: string;
  answers: string[];
  correct: number;
  why: string;
}

export function lessons(t: Translate): Record<Station, Lesson> {
  return {
    sieve: {
      title: t('دانه‌بندی با الک', 'Sieve analysis'),
      summary: t('اندازهٔ دانه‌ها و درصد عبوری', 'Particle size and percent passing'),
      ref: 'ASTM D6913', lessonId: 'f3_classification',
      tools: [
        [t('توری و چشمهٔ الک', 'Mesh and clear opening'), t('به فضای خالی میان دو سیم کنار هم، چشمه می‌گویند. عرض چشمه از لبهٔ داخلی یک سیم تا لبهٔ داخلی سیم روبه‌رو اندازه‌گیری می‌شود. در الک شمارهٔ ۴ این فاصله ۴٫۷۵ میلی‌متر است.', 'An opening is the gap between adjacent wires. Measure from the inside edge of one wire to the facing edge of the next. A No. 4 sieve has a 4.75 mm clear opening.')],
        [t('قاب و پلاک الک', 'Frame and designation'), t('پلاک هر قاب اندازهٔ چشمه را نشان می‌دهد. الک درشت‌تر بالا قرار می‌گیرد. دانه‌ای که از شمارهٔ ۱۰ رد شود و روی ۴۰ بماند، بین ۰٫۴۲۵ و ۲ میلی‌متر است.', 'Read the opening on each frame. Stack the widest openings on top. Material passing No. 10 and retained on No. 40 lies between 0.425 and 2 mm.')],
        [t('زیرالکی', 'Receiving pan'), t('این ظرف کف بسته دارد و ریزترین بخش نمونه را جمع می‌کند. خاک این ظرف از چشمهٔ ۰٫۰۷۵ میلی‌متری الک شمارهٔ ۲۰۰ عبور کرده است.', 'This solid pan collects particles passing the 0.075 mm openings of the No. 200 sieve.')],
        [t('ترازوی دیجیتال', 'Digital balance'), t('ظرف خالی را روی ترازو بگذار و صفر کن. هر بار جرم خاک یک الک را جدا ثبت کن. مجموع جرم‌ها باید نزدیک جرم اولیه باشد.', 'Tare the empty bowl. Weigh each fraction separately and compare the total with the initial dry mass.')],
        [t('لرزانندهٔ الک', 'Mechanical shaker'), t('لرزش، دانه‌ها را چند بار در برابر چشمه قرار می‌دهد. دانه را به زور از توری عبور نده. زمان کافی را با کنترل ادامهٔ عبور دانه‌ها تعیین کن.', 'Vibration brings grains to different openings. Never force particles through the mesh. Verify adequate sieving by checking further passage.')],
        [t('درپوش و بست', 'Lid and clamp'), t('درپوش از پخش گردوغبار و اتلاف جرم جلوگیری می‌کند. پیش از روشن کردن دستگاه، قاب‌ها و درپوش را مهار کن.', 'The lid prevents dust and loss of sample. Secure the stack and lid before starting the shaker.')],
      ],
      options: [t('ماسهٔ مخلوط', 'Mixed sand'), t('ماسهٔ ریزدانه', 'Fine sand')],
      prompt: t('کدام عدد درصد ریزتر از ۰٫۰۷۵ میلی‌متر را می‌دهد؟', 'Which value gives the percentage finer than 0.075 mm?'),
      answers: [t('درصد مانده روی الک ۲۰۰', 'Percent retained on No. 200'), t('درصد جرم زیرالکی از کل نمونه', 'Pan mass as a percent of the total'), t('درصد مانده روی الک ۴', 'Percent retained on No. 4')],
      correct: 1, why: t('تمام دانه‌هایی که از شمارهٔ ۲۰۰ رد شده‌اند در زیرالکی جمع می‌شوند.', 'Everything passing No. 200 collects in the pan.'),
    },
    proctor: {
      title: t('تراکم پروکتور', 'Proctor compaction'),
      summary: t('رطوبت بهینه و چگالی خشک', 'Optimum moisture and dry density'),
      ref: 'ASTM D698 · A', lessonId: 'f3_compaction',
      tools: [
        [t('قالب تراکم', 'Compaction mold'), t('حجم قالب چهار اینچی این تمرین ۹۴۴ سانتی‌متر مکعب است. برش جلوی مدل برای دیدن لایه‌هاست. قالب واقعی جدارهٔ کامل دارد.', 'The four-inch mold here holds 944 cm³. Its cutaway reveals the soil layers. The physical mold has a continuous wall.')],
        [t('طوقهٔ اضافه', 'Extension collar'), t('طوقه اجازه می‌دهد بالای لایهٔ آخر کمی بالاتر از لبهٔ قالب بماند. آن را پیش از تسطیح و توزین برمی‌داری.', 'The collar holds the slight excess above the rim during compaction. Remove it before trimming and weighing.')],
        [t('چکش پروکتور', 'Proctor rammer'), t('چکش ۲٫۵ کیلوگرمی را از ارتفاع ۳۰۵ میلی‌متر آزاد کن. در روش A استاندارد، ۲۵ ضربه را روی سطح هر یک از سه لایه پخش کن.', 'Release the 2.5 kg rammer through 305 mm. Standard method A distributes 25 blows over each of three layers.')],
        [t('صفحهٔ پایه', 'Base plate'), t('پایه باید روی سطح سخت و ثابت بنشیند. لق بودن قالب بخشی از انرژی ضربه را تلف می‌کند. شمارندهٔ مدل ضربه‌ها را می‌شمارد.', 'Secure the base to a rigid support. A loose mold loses impact energy. The model display counts blows.')],
        [t('ظرف اختلاط و کاردک', 'Mixing bowl and spatula'), t('برای هر نقطهٔ منحنی نمونهٔ تازه آماده کن. آب را یکنواخت پخش کن و کلوخه‌های سست را بدون شکستن دانه‌ها باز کن.', 'Use a fresh portion per point. Spread the water evenly and break soft clods without crushing grains.')],
        [t('پیمانهٔ مدرج', 'Graduated cylinder'), t('آب مورد نیاز را با توجه به رطوبت اولیه و جرم خشک تعیین کن. برای قرائت، چشم را هم‌سطح پایین هلال آب نگه دار.', 'Choose added water from initial moisture and dry mass. Read the bottom of the meniscus at eye level.')],
      ],
      options: [], prompt: t('چرا پس از رطوبت بهینه، چگالی خشک افت می‌کند؟', 'Why does dry density fall on the wet side of optimum?'),
      answers: [t('انرژی ضربه بیشتر می‌شود', 'Impact energy increases'), t('حجم قالب تغییر می‌کند', 'Mold volume changes'), t('آب اضافی فضای بیشتری اشغال می‌کند', 'Excess water occupies more space')],
      correct: 2, why: t('با انرژی یکسان و نزدیک اشباع، آب اضافی مانع قرارگیری جرم خشک بیشتر در حجم ثابت می‌شود.', 'At constant effort near saturation, more water limits how much solid mass can fit in the fixed volume.'),
    },
    oedometer: {
      title: t('تحکیم یک‌بعدی', 'Consolidation'),
      summary: t('نشست رس اشباع در ادئومتر', 'Settlement of saturated clay'),
      ref: 'ASTM D2435', lessonId: 'f3_consolidation',
      tools: [
        [t('حلقهٔ ادئومتر', 'Oedometer ring'), t('حلقهٔ صلب مانع کرنش جانبی نمونه است. کاهش ضخامت را به عنوان نشست قائم می‌خوانیم. برای دیدن رس، بخشی از حلقه در مدل باز است.', 'The rigid ring restrains lateral strain. The change in thickness gives vertical settlement. The cutaway reveals the clay.')],
        [t('سنگ متخلخل', 'Porous stone'), t('سنگ اشباع، آب حفره‌ای را عبور می‌دهد. برای زهکشی یک‌طرفه در این تمرین سطح پایین را با صفحهٔ نفوذناپذیر می‌بندیم.', 'Saturated porous stones drain pore water. For one-way drainage this model seals the lower face with an impermeable disk.')],
        [t('کلاهک بارگذاری', 'Loading cap'), t('نیروی محوری را یکنواخت روی نمونه پخش می‌کند. کلاهک باید هم‌مرکز باشد تا نمونه کج نشود.', 'Distributes the axial force across the sample. Center it carefully to avoid tilt.')],
        [t('ساعت اندازه‌گیری', 'Dial gauge'), t('پس از بار نشیمن، ساعت را صفر کن. هر تقسیم ۰٫۰۱ میلی‌متر و هر دور کامل ۱ میلی‌متر است. نمایشگر پایین قرائت تجمعی را نگه می‌دارد.', 'Zero after seating. Each division equals 0.01 mm and each turn 1 mm. The lower display tracks cumulative movement.')],
        [t('اهرم و وزنه‌ها', 'Lever and weights'), t('اهرم نیرو را به کلاهک منتقل می‌کند. تنش برابر نیروی وارد بر نمونه تقسیم بر سطح است. در این تمرین هر پله تنش قبلی را دو برابر می‌کند.', 'The lever transfers force to the cap. Stress equals specimen force divided by area. Each stage doubles the previous stress here.')],
        [t('محفظهٔ آب', 'Water bath'), t('نمونه را در طول بارگذاری اشباع نگه می‌دارد. با خروج تدریجی آب حفره‌ای، فشار اضافی آب کاهش و تنش مؤثر افزایش می‌یابد.', 'Keeps the specimen saturated. As water drains, excess pore pressure falls and effective stress increases.')],
      ],
      options: [t('زهکشی دوطرفه', 'Double drainage'), t('زهکشی یک‌طرفه', 'Single drainage')],
      prompt: t('اگر مسیر زهکشی دو برابر شود، زمان رسیدن به همان درجهٔ تحکیم چه تغییری می‌کند؟', 'If the drainage path doubles, how does time to equal consolidation change?'),
      answers: [t('چهار برابر می‌شود', 'Four times as long'), t('نصف می‌شود', 'Half as long'), t('تغییری نمی‌کند', 'No change')],
      correct: 0, why: t('با ضریب تحکیم ثابت، زمان با مربع طول مسیر زهکشی متناسب است.', 'At constant Cv, time is proportional to the squared drainage length.'),
    },
    oven: {
      title: t('تعیین رطوبت', 'Water content'),
      summary: t('خشک کردن در آون و توزین', 'Oven drying and weighing'),
      ref: 'ASTM D2216', lessonId: 'f3_phase',
      tools: [
        [t('آون خشک‌کن', 'Drying oven'), t('برای این خاک معدنی معمولی، نمونهٔ بدون درپوش را در دمای ۱۱۰ ± ۵ درجهٔ سلسیوس تا جرم ثابت خشک می‌کنیم. خاک گچ‌دار یا آلی نیاز به بررسی روش ویژه دارد.', 'Dry this ordinary mineral soil uncovered at 110 ± 5 °C to constant mass. Organic or gypsum-rich soils may require different procedures.')],
        [t('تنظیم دمای آون', 'Thermostat'), t('دمای واقعی محفظه را کنترل کن. زمان پویانمایی فشرده است. ملاک پایان، ثابت شدن جرم در توزین‌های متوالی است.', 'Check actual chamber temperature. Time is compressed here. Repeated weighings confirm constant mass.')],
        [t('ظرف رطوبت', 'Moisture tin'), t('جرم ظرف تمیز و خشک را ثبت کن. اگر ظرف را از جرم نهایی کم نکنی، جرم خشک خاک بیش‌برآورد می‌شود.', 'Record the clean dry tin mass. Failing to subtract it from the final reading overestimates the dry soil mass.')],
        [t('ترازوی آزمایشگاه', 'Laboratory balance'), t('جرم ظرف، ظرف با خاک مرطوب و ظرف با خاک خشک را با یک ترازوی تراز شده و دقت یکسان ثبت کن.', 'Use one level balance at consistent precision to record the empty tin, tin plus wet soil and tin plus dry soil.')],
        [t('درپوش ظرف', 'Tin lid'), t('هنگام خشک شدن، درپوش را بردار. برای جلوگیری از جذب رطوبت در زمان سرد شدن، آن را بگذار. اینجا هر سه توزین بدون درپوش انجام می‌شوند.', 'Remove the lid for drying. Replace it while cooling to avoid moisture uptake. Here all weighings exclude the lid.')],
      ],
      options: [t('نمونهٔ الف', 'Specimen A'), t('نمونهٔ ب', 'Specimen B')],
      prompt: t('جرم آب را برای محاسبهٔ درصد رطوبت بر چه مقداری تقسیم می‌کنی؟', 'Which mass is the denominator of gravimetric water content?'),
      answers: [t('خاک مرطوب', 'Wet soil'), t('خاک خشک بدون ظرف', 'Dry soil without tin'), t('ظرف و خاک خشک', 'Tin and dry soil')],
      correct: 1, why: t('درصد رطوبت نسبت جرم آب به جرم دانه‌های خشک خاک است.', 'Water content relates the mass of water to the mass of dry solids.'),
    },
  };
}

export function instruction(id: Station, r: Run, t: Translate): [string, string] {
  const s = r.step;
  if (id === 'sieve') {
    if (s === 0) return [t('توزین نمونه', 'Weigh specimen'), t('ظرف خالی قبلاً صفر شده است. نمونهٔ خشک را انتخاب کن و جرم اولیه را بخوان. از بخش شناخت ابزار، چشمهٔ الک را از نزدیک ببین.', 'The empty bowl has been tared. Choose dry soil and read its starting mass. Inspect the mesh under Tools.')];
    if (s === 1) return [t('ریختن خاک روی الک', 'Pour onto top sieve'), t('نمونهٔ ۵۰۰ گرمی را روی درشت‌ترین الک بریز. چشمه‌ها از بالا به پایین کوچک‌تر می‌شوند.', 'Pour 500 g onto the coarsest sieve. Openings get smaller down the stack.')];
    if (s === 2) return [t('بستن درپوش و لرزاندن', 'Clamp and shake'), t('درپوش را مهار کن. این شبیه‌سازی، ۱۰ دقیقه لرزش را در چند ثانیه نشان می‌دهد. برای ریزدانه‌های چسبیده شست‌وشو هم لازم می‌شود.', 'Secure the lid. Ten minutes of shaking are compressed into seconds. Adhering fines may also require washing.')];
    const tray = sieves[s - 3];
    return [t('توزین', 'Weigh') + ' ' + (tray.mm ? tray.no : t('زیرالکی', 'pan')), t('خاک باقی‌مانده را جداگانه وزن کن. درصد عبوری از کم کردن درصد ماندهٔ تجمعی از ۱۰۰ به دست می‌آید.', 'Weigh this fraction separately. Passing equals 100 minus the cumulative percent retained.')];
  }
  if (id === 'proctor') {
    if (!s) return [t('مخلوط کردن آب و خاک', 'Mix water and soil'), t('یک رطوبت برای نمونهٔ تازه انتخاب کن. با ثابت نگه داشتن انرژی تراکم، اثر رطوبت را مقایسه کن.', 'Select water content for a fresh specimen. Keep compaction effort constant to compare trials.')];
    if (s < 4) return [t('کوبیدن لایهٔ', 'Compact layer') + ' ' + s, t('سطح را با ۲۵ ضربهٔ یکنواخت متراکم کن. ارتفاع سقوط ۳۰۵ میلی‌متر است. از برش جلوی قالب، تغییر ارتفاع خاک را ببین.', 'Distribute 25 blows over the surface from a 305 mm drop. Watch the layer settle through the cutaway.')];
    return [t('تسطیح، توزین و ثبت', 'Trim, weigh and record'), t('طوقه را بردار، سطح را با لبه هم‌تراز کن و قالب پر را وزن کن. برای هر رطوبت یک نقطه روی منحنی ثبت می‌شود.', 'Remove the collar, trim flush and weigh the filled mold. Record a point for each water content.')];
  }
  if (id === 'oedometer') {
    if (!s) return [t('قرار دادن نمونه در سلول', 'Seat the specimen'), t('رس اشباع ۲۰ میلی‌متری را در حلقه محصور کن. مسیر زهکشی را انتخاب کن و سنگ‌ها و کلاهک را زیر بار نشیمن قرار بده.', 'Confine a 20 mm saturated clay sample. Choose drainage and seat the stones and cap.')];
    if (s === 1) return [t('صفر کردن ساعت', 'Zero the gauge'), t('نمونه در تنش مؤثر اولیهٔ ۲۵ کیلوپاسکال به تعادل رسیده است. این نقطه را مبنای نشست بگیر.', 'The specimen has equilibrated at 25 kPa initial effective stress. Set this as the settlement datum.')];
    return [t('اعمال بار تا', 'Load to') + ' ' + pressures[s - 1] + ' kPa', t('نشست را طی ۲۴ ساعت فشرده دنبال کن. حرکت نمونه برای دیدن بهتر بزرگ‌نمایی شده است. زمان و عدد ساعت را در دفتر بخوان.', 'Track settlement through an accelerated 24 hours. Specimen motion is exaggerated. Read time and displacement in the notebook.')];
  }
  if (s === 0) return [t('توزین ظرف خالی', 'Weigh the tin'), t('ظرف تمیز و خشک را بدون درپوش وزن کن. در هر سه توزین از همین ظرف استفاده کن.', 'Weigh the dry empty tin without its lid. Keep the same tin throughout.')];
  if (s === 1) return [t('توزین خاک مرطوب', 'Weigh wet soil'), t('پیش از تبخیر آب، جرم ظرف و خاک مرطوب را ثبت کن.', 'Record the tin and wet soil before moisture evaporates.')];
  if (s === 2) return [t('خشک کردن تا جرم ثابت', 'Dry to constant mass'), t('نمونهٔ معدنی را بدون درپوش در آون ۱۱۰ درجه بگذار. رسیدن به جرم ثابت در این مرحله شبیه‌سازی می‌شود.', 'Place the uncovered mineral specimen in the oven at 110 °C. Drying to constant mass is simulated.')];
  return [t('سرد کردن و توزین نهایی', 'Cool and weigh'), t('با انبر و دستکش حرارتی ظرف را خارج کن. هنگام سرد شدن آن را بپوشان، سپس درپوش را بردار و وزن کن.', 'Use tongs and thermal gloves. Cover the tin while cooling, then remove the lid to weigh it.')];
}
