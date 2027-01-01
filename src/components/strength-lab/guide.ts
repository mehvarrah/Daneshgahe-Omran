import type { Copy, Station } from '../../lib/strength_lab/experiments';

type Lesson = {
  tools: [Copy, Copy, Copy];
  steps: [Copy, Copy, Copy];
  limits: Copy;
  question: Copy;
  options: [Copy, Copy, Copy];
  correct: number;
  explanation: Copy;
};
export const guide: Record<Station, Lesson> = {
  tension: {
    tools: [
      ['فک متحرک', 'Moving grip'],
      ['نمونه', 'Coupon'],
      ['فک ثابت', 'Fixed grip'],
    ],
    steps: [
      [
        'جنس، قطر و طول مبنا را انتخاب کن. فک بالا نمونه را از فک ثابت دور می‌کند.',
        'Choose the material, diameter and gauge length. The moving grip pulls away from the base.',
      ],
      [
        'در یک‌پنجم اول مسیر مکث کن. تنش را بر کرنش بدون درصد تقسیم کن تا مدول یانگ به دست آید.',
        'Pause in the first fifth. Divide stress by strain as a fraction to recover Young’s modulus.',
      ],
      [
        'تا شکست پیش برو. یک قرائت در اوج و یکی در انتها ذخیره کن. تغییر قطر در ناحیهٔ گلویی را ببین.',
        'Continue to fracture. Record at the peak and at the end. Inspect the neck diameter.',
      ],
    ],
    limits: [
      'تنش مهندسی بر اساس سطح اولیه است. محور حرکت برای بررسی بخش الاستیک کشیده شده است. نقطهٔ آخر، لحظهٔ پیش از جدایی است.',
      'Engineering stress uses the initial area. Playback stretches the elastic interval. The endpoint is just before separation.',
    ],
    question: [
      'در تنش یکسان، دو برابر شدن قطر چه اثری بر نیرو دارد؟',
      'At equal stress, what does doubling the diameter do to the force?',
    ],
    options: [
      ['دو برابر', 'Doubles'],
      ['چهار برابر', 'Quadruples'],
      ['بدون تغییر', 'No change'],
    ],
    correct: 1,
    explanation: [
      'سطح مقطع با مربع قطر تغییر می‌کند. در تنش ثابت، نیرو هم با همین نسبت تغییر می‌کند.',
      'Area scales with the square of diameter. At fixed stress, so does force.',
    ],
  },
  compression: {
    tools: [
      ['صفحهٔ فشار', 'Platen'],
      ['استوانه', 'Cylinder'],
      ['نشیمن', 'Seat'],
    ],
    steps: [
      [
        'استوانه را بین دو صفحهٔ هم‌محور بگذار. برای نمونهٔ متعارف، ارتفاع را دو برابر قطر بگیر.',
        'Centre the cylinder between platens. For a typical cylinder set the height to twice the diameter.',
      ],
      [
        'با کوتاه کردن نمونه، مقدار مثبت تنش فشاری را بخوان و در کرنش ۰٫۲٪ اوج را پیدا کن.',
        'Shorten the specimen. Find the peak of the compressive stress magnitude at 0.2% strain.',
      ],
      [
        'پس از اوج، کاهش نیرو را ثبت کن. نمونهٔ قطورتر را با مقاومت یکسان مقایسه کن.',
        'Record the load drop after the peak. Compare with a wider cylinder of the same strength.',
      ],
    ],
    limits: [
      'سهمی آموزشی تا کرنش ۰٫۳۵٪، با کنترل تغییرمکان و بدون اثر اصطکاک دو سر یا نسبت ابعادی بر مقاومت.',
      'Illustrative parabola up to 0.35% strain under displacement control. End friction and strength corrections for aspect ratio are omitted.',
    ],
    question: [
      'بعد از اوج، با افزایش کوتاه‌شدگی چه رخ می‌دهد؟',
      'What happens to load as shortening increases beyond the peak?',
    ],
    options: [
      ['کاهش می‌یابد', 'Falls'],
      ['بیشتر می‌شود', 'Rises'],
      ['ثابت می‌ماند', 'Stays constant'],
    ],
    correct: 0,
    explanation: [
      'شیب منفی شاخهٔ نزولی به معنی نرم‌شوندگی بتن است. دستگاه جابه‌جایی را کنترل می‌کند.',
      'The negative slope indicates concrete softening under displacement control.',
    ],
  },
  torsion: {
    tools: [
      ['محرک', 'Drive'],
      ['محور', 'Shaft'],
      ['تکیه‌گاه', 'Support'],
    ],
    steps: [
      [
        'یک محور گرد توپر ببند. مدول برشی از مدول یانگ و نسبت پواسون حساب می‌شود.',
        'Clamp a solid round shaft. Shear modulus follows from Young’s modulus and Poisson’s ratio.',
      ],
      [
        'گشتاور را بالا ببر و چرخش خط روی محور را بخوان. برای فرمول، درجه را به رادیان تبدیل کن.',
        'Increase torque and watch the shaft marking. Convert degrees to radians in the equation.',
      ],
      [
        'طول را دو برابر کن و در همان گشتاور زاویه و تنش سطح را مقایسه کن.',
        'Double the length. Compare angle and surface stress at the same torque.',
      ],
    ],
    limits: [
      'پیچش یکنواخت و الاستیک. تنش برشی سطح تا حد تناسب تقسیم بر رادیکال سه بالا می‌رود. G = E/[2(1+ν)].',
      'Uniform elastic torsion. Surface shear is capped at the proportional limit divided by √3. G = E/[2(1+ν)].',
    ],
    question: [
      'با دو برابر شدن قطر در گشتاور و طول ثابت، زاویه چقدر می‌شود؟',
      'At fixed torque and length, what if the diameter doubles?',
    ],
    options: [
      ['نصف', 'One half'],
      ['یک‌چهارم', 'One quarter'],
      ['یک‌شانزدهم', 'One sixteenth'],
    ],
    correct: 2,
    explanation: [
      'ممان قطبی با توان چهارم قطر رشد می‌کند. زاویه با آن نسبت عکس دارد.',
      'Polar moment scales with the fourth power of diameter. Twist varies inversely with it.',
    ],
  },
  bending: {
    tools: [
      ['جک بارگذاری', 'Loading nose'],
      ['تیر', 'Beam'],
      ['غلتک', 'Roller'],
    ],
    steps: [
      [
        'تیر مستطیلی را روی دو تکیه‌گاه ساده قرار بده. بار در وسط دهانه وارد می‌شود.',
        'Mount the rectangular beam on simple supports and centre the load.',
      ],
      [
        'در میانهٔ آزمایش مکث کن. هر واکنش نصف بار است. لنگر وسط را از واکنش و بازو به دست آور.',
        'Pause halfway. Each reaction is half the load. Multiply by half the span to check the moment.',
      ],
      [
        'ارتفاع مقطع را تغییر بده و در نیروی ثابت، خیز وسط و تنش تار کناری را بسنج.',
        'Change the section depth. Compare midspan sag and extreme fibre stress at equal force.',
      ],
    ],
    limits: [
      'تیر اویلر–برنولی با خیز کوچک و بدون وزن خودی. توقف در حد تناسب یا خیز یک‌صدم دهانه، هر کدام زودتر باشد.',
      'Small-deflection Euler–Bernoulli beam without self-weight. Stops at the proportional limit or 1% span deflection, whichever comes first.',
    ],
    question: [
      'اگر ارتفاع دو برابر شود، در بار ثابت خیز چه کسری می‌شود؟',
      'At fixed load, how much sag remains if depth doubles?',
    ],
    options: [
      ['یک‌هشتم', 'One eighth'],
      ['یک‌چهارم', 'One quarter'],
      ['نصف', 'One half'],
    ],
    correct: 0,
    explanation: [
      'ممان اینرسی مقطع با مکعب ارتفاع تغییر می‌کند، پس هشت برابر می‌شود.',
      'Section inertia scales with depth cubed, so it grows eightfold.',
    ],
  },
  shear: {
    tools: [
      ['زبانه', 'Tongue'],
      ['پین', 'Pin'],
      ['ورق کناری', 'Side plate'],
    ],
    steps: [
      [
        'پین را در اتصال تک‌برشی یا دوبرشی قرار بده. سطح‌های برش در مرز ورق‌ها هستند.',
        'Select a single or double shear joint. Shear planes lie between plates.',
      ],
      [
        'نیرو را افزایش بده و نیروی عبوری از هر صفحه را با نیروی کل مقایسه کن.',
        'Raise the load and compare the force per plane with total load.',
      ],
      [
        'در نیروی کل برابر، تنش میانگین دو آرایش را ثبت کن.',
        'Record average stress for both arrangements at equal total load.',
      ],
    ],
    limits: [
      'تقسیم مساوی نیرو و برش میانگین تا حد تناسب برشی تقریبی. خمش پین، لهیدگی و لقی مدل نشده‌اند. حرکت شماتیک است.',
      'Equal sharing and average shear up to an estimated proportional shear limit. Pin bending, bearing and clearance omitted. Motion is schematic.',
    ],
    question: [
      'با افزودن صفحهٔ برش دوم در بار ثابت، تنش میانگین چه می‌شود؟',
      'At fixed load, adding a second shear plane makes average stress…',
    ],
    options: [
      ['دو برابر', 'Double'],
      ['نصف', 'Half'],
      ['ثابت', 'Unchanged'],
    ],
    correct: 1,
    explanation: [
      'نیرو بین دو سطح یکسان تقسیم می‌شود و سطح مؤثر دو برابر است.',
      'The force is shared by two equal planes, doubling the effective area.',
    ],
  },
  buckling: {
    tools: [
      ['مفصل بالا', 'Upper pin'],
      ['ستون', 'Column'],
      ['مفصل پایین', 'Lower pin'],
    ],
    steps: [
      [
        'ستون گرد دوسرمفصل را انتخاب کن. انحراف اولیهٔ سینوسی وسط، یک‌هزارم طول است.',
        'Select a pin-ended round column. Initial sinusoidal bow at mid-height equals L/1000.',
      ],
      [
        'بار را بالا ببر. در نصف بار اویلر، انحراف کل را با مقدار اولیه مقایسه کن.',
        'Increase compression. Compare the total bow at half Euler load to the initial value.',
      ],
      [
        'نزدیک پایان، رشد سریع انحراف را ببین. طول ستون را عوض کن و بار اویلر را دوباره بخوان.',
        'Watch the rapid growth near the end. Change the length and read the Euler load again.',
      ],
    ],
    limits: [
      'ستون لاغر با طول مؤثر برابر طول واقعی. مدل تقویت الاستیک تا ۹۰٪ بار بحرانی ستون ایده‌آل است و پس‌کمانش را پیش‌بینی نمی‌کند.',
      'Slender column with effective length L. Elastic magnification stops at 90% of the ideal critical load. No post-buckling prediction.',
    ],
    question: [
      'دو برابر شدن طول با مقطع ثابت، بار بحرانی را چقدر می‌کند؟',
      'At fixed section, doubling the length changes the critical load to…',
    ],
    options: [
      ['دو برابر', 'Twice'],
      ['نصف', 'One half'],
      ['یک‌چهارم', 'One quarter'],
    ],
    correct: 2,
    explanation: [
      'طول مؤثر به توان دو در مخرج رابطهٔ اویلر است.',
      'Euler load is inversely proportional to effective length squared.',
    ],
  },
  spring: {
    tools: [
      ['صفحهٔ متحرک', 'Moving plate'],
      ['سیم فنر', 'Coil wire'],
      ['پایه', 'Base'],
    ],
    steps: [
      [
        'قطر سیم و قطر میانگین حلقه را جداگانه تعیین کن.',
        'Choose the wire diameter and mean coil diameter separately.',
      ],
      [
        'فنر را بفشار و از شیب نمودار نیرو بر جابجایی، سختی را بخوان.',
        'Compress the spring. Read stiffness from the force–travel slope.',
      ],
      [
        'مساحت مثلث زیر نمودار را بر هزار تقسیم کن تا انرژی بر حسب ژول به دست آید.',
        'Divide the triangular area under the graph in N·mm by 1000 to find joules.',
      ],
    ],
    limits: [
      'فنر نزدیک‌پیچ با سیم گرد، پیچش الاستیک و بدون تماس حلقه‌ها. اثر انحنای سیم و برش مستقیم نادیده گرفته شده است.',
      'Close-coiled round wire under elastic torsion without coil contact. Wire curvature and direct shear effects neglected.',
    ],
    question: [
      'دو برابر شدن تعداد حلقه‌های فعال، سختی را چه می‌کند؟',
      'What does doubling the active turns do to stiffness?',
    ],
    options: [
      ['نصف', 'Halves it'],
      ['ثابت', 'No change'],
      ['دو برابر', 'Doubles it'],
    ],
    correct: 0,
    explanation: [
      'حلقه‌ها مانند فنرهای سری عمل می‌کنند. جابجایی هر حلقه به بقیه اضافه می‌شود.',
      'Turns behave like springs in series. Each turn contributes to total displacement.',
    ],
  },
  pressure: {
    tools: [
      ['فشارسنج', 'Gauge'],
      ['پوسته', 'Shell'],
      ['درپوش', 'End cap'],
    ],
    steps: [
      [
        'شعاع داخلی و ضخامت استوانهٔ دوسربسته را تنظیم کن.',
        'Set inner radius and thickness of a closed-end cylinder.',
      ],
      [
        'با افزایش فشار نسبی داخلی، دو تنش غشایی را ثبت کن.',
        'Increase internal gauge pressure and record both membrane stresses.',
      ],
      [
        'ضخامت را تغییر بده و در فشار یکسان، افزایش شعاع را مقایسه کن.',
        'Change wall thickness and compare radial expansion at equal pressure.',
      ],
    ],
    limits: [
      'پوستهٔ نازک دور از درپوش‌ها با نسبت شعاع به ضخامت دست‌کم ۱۵ و تنش صفحه‌ای الاستیک. اثر موضعی جوش حذف شده است.',
      'Thin membrane away from end caps, radius/thickness ≥ 15, elastic plane stress. Local weld effects omitted.',
    ],
    question: ['تنش حلقوی نسبت به طولی چقدر است؟', 'How large is hoop stress relative to axial stress?'],
    options: [
      ['نصف', 'Half'],
      ['برابر', 'Equal'],
      ['دو برابر', 'Twice'],
    ],
    correct: 2,
    explanation: [
      'در تعادل طولی، فشار انتهایی با سطح کامل حلقه مهار می‌شود. تنش آن نصف تنش حلقوی است.',
      'The full annulus resists end pressure, giving half the hoop stress.',
    ],
  },
  thermal: {
    tools: [
      ['گرم‌کن', 'Heater'],
      ['میله', 'Bar'],
      ['قید صلب', 'Rigid stop'],
    ],
    steps: [
      [
        'میله را بین دو مانع صلب ببند. فاصله در دمای اولیه بدون لقی است.',
        'Fit the bar between rigid stops with zero initial clearance.',
      ],
      [
        'دما را یکنواخت بالا ببر و انبساط آزاد محاسبه‌شده را با تغییر طول واقعی صفر مقایسه کن.',
        'Heat uniformly. Compare the calculated free expansion with zero actual extension.',
      ],
      [
        'قطر را عوض کن. در افزایش دمای یکسان، واکنش و تنش را بررسی کن.',
        'Change diameter. Compare reaction and stress for the same temperature rise.',
      ],
    ],
    limits: [
      'افزایش یکنواخت دما با مهار جانبی پیوسته و خواص ثابت تا حد تناسب یا ۱۰۰ درجه. تنش فشاری با قدر مطلق نمایش داده شده است.',
      'Uniform heating with lateral bracing and constant properties to the proportional limit or 100°C rise. Stress is the compression magnitude.',
    ],
    question: [
      'با دو برابر شدن طول در افزایش دمای ثابت، تنش چه می‌شود؟',
      'At equal temperature rise, doubling the length makes stress…',
    ],
    options: [
      ['دو برابر', 'Double'],
      ['بدون تغییر', 'Unchanged'],
      ['نصف', 'Half'],
    ],
    correct: 1,
    explanation: [
      'کرنش حرارتی فقط به ضریب انبساط و تغییر دما بستگی دارد. دو سر کاملاً مقیدند.',
      'Thermal strain depends on expansion coefficient and temperature change. Both ends are fixed.',
    ],
  },
  hardness: {
    tools: [
      ['فرورونده', 'Indenter'],
      ['اثر ساچمه', 'Imprint'],
      ['سندان', 'Anvil'],
    ],
    steps: [
      [
        'قطر ساچمه و قطر هدف اثر را جدا کن. سختی فرضی ماده در جدول قرائت دیده می‌شود.',
        'Distinguish ball diameter from target imprint. Read the assumed hardness.',
      ],
      [
        'ساچمه را روی سطح بفشار. با افزایش قطر اثر، نیروی لازم را بخوان.',
        'Press the ball into the surface. Watch the force required for a larger imprint.',
      ],
      [
        'از قطر اثر و نیرو، سختی را دوباره حساب کن. نیروی کیلو‌نیوتن را به نیوتن تبدیل کن.',
        'Recover hardness from imprint diameter and force. Convert kN to N.',
      ],
    ],
    limits: [
      'مدل معکوس هندسی بر پایهٔ سختی فرضی و اثر کروی، بدون برگشت الاستیک. چرخه یا محدودهٔ مجاز آزمون استاندارد را بازسازی نمی‌کند.',
      'Inverse geometry with assumed hardness and a spherical imprint, neglecting springback. This does not reproduce a standard test cycle or valid size range.',
    ],
    question: ['در محاسبهٔ برینل از کدام سطح استفاده می‌شود؟', 'Which area enters the Brinell equation?'],
    options: [
      ['سطح کلاهک کروی', 'Spherical cap'],
      ['دایرهٔ تصویرشده', 'Projected circle'],
      ['کل ساچمه', 'Entire ball'],
    ],
    correct: 0,
    explanation: [
      'مساحت کلاهک، حاصل‌ضرب عدد پی، قطر ساچمه و عمق اثر است.',
      'Cap area equals π times ball diameter times indentation depth.',
    ],
  },
  impact: {
    tools: [
      ['محور آونگ', 'Pivot'],
      ['چکش', 'Hammer'],
      ['نمونهٔ شیاردار', 'Notched bar'],
    ],
    steps: [
      [
        'جرم چکش و زاویهٔ رهاسازی نسبت به قائم رو به پایین را تنظیم کن.',
        'Set mass and release angle from the downward vertical.',
      ],
      [
        'در پایین‌ترین نقطه، افت ناگهانی انرژی جنبشی را هنگام شکست نمونه بخوان.',
        'At the lowest point read the sudden kinetic energy drop as the specimen breaks.',
      ],
      [
        'زاویهٔ نهایی را ثبت کن و از اختلاف ارتفاع، انرژی جذب‌شده را کنترل کن.',
        'Record the final angle. Check absorbed energy from the loss of height.',
      ],
    ],
    limits: [
      'آونگ نقطه‌ای بدون اصطکاک با افت انرژی فرضی ثابت برای هر جنس. پخش بر اساس مسیر زاویه‌ای است. زمان واقعی ضربه شبیه‌سازی نمی‌شود.',
      'Frictionless point pendulum with a synthetic energy loss for each material. Playback follows angular travel, not impact time.',
    ],
    question: [
      'برای رهاسازی یکسان، زاویهٔ صعود کمتر نشانهٔ چیست؟',
      'For equal release conditions, a smaller rebound angle indicates…',
    ],
    options: [
      ['جذب کمتر', 'Less absorption'],
      ['جذب بیشتر', 'More absorption'],
      ['جذب یکسان', 'Equal absorption'],
    ],
    correct: 1,
    explanation: [
      'ارتفاع نهایی و انرژی باقی‌مانده کمتر است، پس نمونه انرژی بیشتری جذب کرده است.',
      'Less remaining height means less energy left in the pendulum and more absorbed.',
    ],
  },
  fatigue: {
    tools: [
      ['موتور', 'Motor'],
      ['نمونهٔ گردان', 'Rotating bar'],
      ['یاتاقان', 'Bearing'],
    ],
    steps: [
      [
        'دامنهٔ تنش خمشی کاملاً معکوس و قطر نمونه را تعیین کن.',
        'Set the fully reversed bending stress amplitude and specimen diameter.',
      ],
      [
        'حرکت را شروع کن. گردش نمایشگر آهسته شده و شمارنده تعداد واقعی چرخه‌های مدل را می‌دهد.',
        'Run the test. Rotation is slowed down while the counter tracks simulated cycles.',
      ],
      [
        'عمر را در دو دامنه مقایسه کن. در یک دامنه ثابت، تغییر قطر فقط لنگر لازم را عوض می‌کند.',
        'Compare life at two amplitudes. At fixed amplitude diameter only changes the required moment.',
      ],
    ],
    limits: [
      'مدل فرضی توانی با شیب ثابت و آسیب خطی برای بار ثابت. پراکندگی، خوردگی، حد دوام و جزئیات شیار در نظر گرفته نشده‌اند.',
      'Synthetic power law and linear damage under constant amplitude. Scatter, corrosion, endurance limit and notch details are omitted.',
    ],
    question: [
      'افزایش دامنهٔ تنش چه اثری بر عمر این نمونه دارد؟',
      'How does higher stress amplitude affect life in this model?',
    ],
    options: [
      ['ثابت می‌ماند', 'Unchanged'],
      ['بیشتر می‌شود', 'Longer'],
      ['کوتاه‌تر می‌شود', 'Shorter'],
    ],
    correct: 2,
    explanation: [
      'عمر با توان پنجم دامنهٔ تنش نسبت عکس دارد. این توان فقط متعلق به مدل فرضی این میز است.',
      'Life varies inversely with the fifth power of stress amplitude in this illustrative model.',
    ],
  },
};
