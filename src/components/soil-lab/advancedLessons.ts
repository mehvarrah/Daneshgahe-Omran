import { stressLevels, type Advanced } from '../../lib/soil_lab/advanced';
import type { Run } from '../../lib/soil_lab/experiments';
import type { Lesson, Translate } from './lessonTypes';

export function advancedLessons(t: Translate): Record<Advanced, Lesson> {
  const pressures = stressLevels.map(s => s + ' kPa');
  return {
    shear: {
      title: t('برش مستقیم', 'Direct shear'),
      summary: t('تنش اوج و پوش گسیختگی', 'Peak stress and failure envelope'),
      ref: 'ASTM D3080', lessonId: 'f3_shear_strength',
      tools: [
        [t('جعبهٔ دو‌تکه', 'Split shear box'), t('نیمهٔ بالایی مهار می‌شود و نیمهٔ پایینی روی ریل می‌لغزد. از برش جلوی جعبه می‌توانی حرکت نسبی خاک را ببینی.', 'The upper half is restrained while the lower half slides on rails. Watch the soil through the front cutaway.')],
        [t('صفحهٔ بار قائم', 'Normal loading plate'), t('بار عمودی را روی نمونه پخش می‌کند. در این تمرین برای تنش ۵۰ کیلوپاسکال روی سطح ۶۰ در ۶۰ میلی‌متر، ۱۸۰ نیوتن نیرو لازم است.', 'Spreads the normal load. Applying 50 kPa to this 60 by 60 mm specimen requires 180 N.')],
        [t('پیچ حرکت افقی', 'Horizontal drive'), t('نیمهٔ پایین را با سرعت ثابت حرکت می‌دهد. سرعت باید آن‌قدر کم باشد که آب حفره‌ای فرصت خروج داشته باشد.', 'Moves the lower box at a controlled speed. Slow shearing allows excess pore pressure to dissipate.')],
        [t('نیروسنج', 'Load gauge'), t('عقربه نیروی افقی را بر حسب نیوتن نشان می‌دهد. با تقسیم نیرو بر سطح اولیه، تنش برشی اسمی به دست می‌آید.', 'The dial reads horizontal force in newtons. Divide it by the initial area to get nominal shear stress.')],
        [t('صفحهٔ برش', 'Shear plane'), t('خط‌چین قرمز مرز دو نیمه است. خط روشن عمودی را دنبال کن تا ببینی خاک در امتداد چه صفحه‌ای می‌لغزد.', 'The red dashes mark the split. Follow the offset in the pale vertical line to locate slip.')],
      ],
      options: pressures,
      prompt: t('شیب خط تنش برشی اوج بر حسب تنش قائم مؤثر چه کمیتی است؟', 'What is the slope of peak shear stress against effective normal stress?'),
      answers: ['c′', 'tan φ′', 'φ′'],
      correct: 1, why: t('در رابطهٔ موهر–کولمب، شیب برابر تانژانت زاویهٔ اصطکاک است و عرض از مبدأ چسبندگی است.', 'The Mohr–Coulomb slope is the tangent of the friction angle. The intercept is cohesion.'),
    },
    triaxial: {
      title: t('سه‌محوری زهکشی‌شده', 'Drained triaxial'),
      summary: t('فشار محصورکننده و تغییر شکل', 'Confinement and deformation'),
      ref: 'ASTM D7181 · CD', lessonId: 'f3_shear_strength',
      tools: [
        [t('نمونه و غشا', 'Specimen and membrane'), t('غشای انعطاف‌پذیر با حلقه‌های لاستیکی آب‌بندی می‌شود. فشار آب سلول از غشا به خاک می‌رسد و آب سلول با آب حفره‌ای مخلوط نمی‌شود.', 'Rubber rings seal the flexible membrane. It transfers cell pressure while keeping chamber water separate from pore water.')],
        [t('سلول فشار', 'Pressure cell'), t('آب زیر فشار، تنش محصورکننده را ایجاد می‌کند. برای محاسبهٔ تنش مؤثر، فشار آب حفره‌ای را از فشار کل سلول کم کن.', 'Pressurized water provides confinement. Subtract pore pressure from total cell pressure to obtain effective confinement.')],
        [t('پیستون محوری', 'Loading piston'), t('نیروی اضافی در راستای محور وارد می‌کند. تنش انحرافی از تقسیم این نیرو بر سطح مقطع تصحیح‌شده به دست می‌آید.', 'Applies additional axial force. Divide that force by the corrected cross section for deviator stress.')],
        [t('شیر زهکشی', 'Drainage valve'), t('در آزمایش CD مسیر زهکشی هنگام تحکیم و برش باز می‌ماند. تغییر حجم آب خروجی، تغییر حجم نمونهٔ اشباع را نشان می‌دهد.', 'In a CD test drainage remains open during consolidation and shear. Net water outflow measures saturated specimen volume loss.')],
        [t('فشارسنج سلول', 'Cell gauge'), t('فشار کل سلول را می‌خواند. مثلاً با فشار برگشتی ۱۰۰ و فشار سلول ۱۵۰ کیلوپاسکال، تنش محصورکنندهٔ مؤثر ۵۰ است.', 'Reads total pressure. With 100 kPa back pressure and 150 kPa chamber pressure, effective confinement is 50 kPa.')],
      ],
      options: pressures,
      prompt: t('در برش زهکشی‌شدهٔ آهسته با فشار برگشتی ثابت، فشار اضافی آب حفره‌ای چگونه است؟', 'What happens to excess pore pressure during slow drained shear at constant back pressure?'),
      answers: [t('برابر فشار سلول است', 'Equals cell pressure'), t('پیوسته بیشتر می‌شود', 'Keeps increasing'), t('نزدیک صفر می‌ماند', 'Stays near zero')],
      correct: 2, why: t('آب فرصت خروج دارد. فشار آب حفره‌ای نزدیک فشار برگشتی می‌ماند و افزایش اضافی آن ناچیز است.', 'Drainage keeps pore pressure near the back pressure, with little excess pressure.'),
    },
    atterberg: {
      title: t('حدود اتربرگ', 'Atterberg limits'),
      summary: t('جام کاساگرانده و فتیلهٔ خاک', 'Casagrande cup and soil thread'),
      ref: 'ASTM D4318', lessonId: 'f3_classification',
      tools: [
        [t('جام کاساگرانده', 'Casagrande cup'), t('جام برنجی روی پایهٔ سخت سقوط می‌کند. ارتفاع استاندارد سقوط ۱۰ میلی‌متر است. در این نما حرکت جام بزرگ‌نمایی شده است.', 'The brass cup drops 10 mm onto a hard base. Motion is enlarged here.')],
        [t('دسته و بادامک', 'Handle and cam'), t('هر دور دسته، جام را بلند و رها می‌کند. سرعت اجرای واقعی حدود دو ضربه در ثانیه است. شمارنده تعداد ضربه‌ها را ثبت می‌کند.', 'Each turn lifts and releases the cup. Turn at about two drops per second in the lab. The counter records blows.')],
        [t('شیارزن', 'Grooving tool'), t('لبهٔ ابزار را عمود بر سطح جام نگه دار و از وسط خمیر عبور بده. یک شیار یکنواخت دو نیمهٔ خاک را جدا می‌کند.', 'Hold the edge normal to the cup surface. Draw it through the middle to separate the soil with a uniform groove.')],
        [t('محل بسته‌شدن شیار', 'Groove closure'), t('پایین شیار را نگاه کن. وقتی خاک در طول ۱۲٫۷ میلی‌متر بر اثر جریان به هم برسد، شمارش تمام می‌شود. لغزش یکپارچهٔ خمیر روی جام قابل قبول نیست.', 'Watch the groove bottom. Stop when soil flows together over 12.7 mm. Discard a trial if the mass slides on the cup.')],
        [t('صفحهٔ فتیله‌سازی', 'Rolling plate'), t('خاک را روی صفحه بغلتان. وقتی در قطر حدود ۳٫۲ میلی‌متر ترک خورد و خرد شد، برای تعیین رطوبت حد خمیری نمونه بردار.', 'Roll soil on the plate. Collect the crumbled pieces at about 3.2 mm diameter for the plastic limit moisture test.')],
        [t('ظرف رطوبت', 'Water content tin'), t('خاک محل بسته‌شدن شیار یا خرده‌های فتیله را سریع در ظرف دربسته بگذار. جرم مرطوب و خشک را مثل میز رطوبت به دست بیاور.', 'Seal soil from the closed groove or crumbled threads promptly. Obtain wet and dry masses as on the water content bench.')],
      ],
      options: [t('رس الف', 'Clay A'), t('رس ب', 'Clay B')],
      prompt: t('برای تعیین حد روانی از روی منحنی جریان، رطوبت متناظر با چند ضربه را می‌خوانی؟', 'At which blow count do you read the liquid limit on the flow curve?'),
      answers: [t('۲۵ ضربه', '25 blows'), t('۱۲ ضربه', '12 blows'), t('۵۰ ضربه', '50 blows')],
      correct: 0, why: t('در روش چندنقطه‌ای، حد روانی رطوبت متناظر با ۲۵ ضربه روی خط برازش‌شده است.', 'The multipoint method reads water content at 25 blows on the fitted line.'),
    },
    permeability: {
      title: t('نفوذپذیری', 'Permeability'),
      summary: t('بار ثابت، بار افتان و قانون دارسی', 'Constant and falling head'),
      ref: 'ISO 17892-11', lessonId: 'f3_permeability',
      tools: [
        [t('سلول نفوذپذیری', 'Permeameter cell'), t('خاک اشباع بین دو صفحهٔ متخلخل قرار دارد. طول مسیر جریان ۱۲ سانتی‌متر و سطح مقطع نمونه ۵۰ سانتی‌متر مربع است.', 'The saturated soil lies between porous plates. Flow length is 12 cm and cross section is 50 cm².')],
        [t('مخزن و لولهٔ مدرج', 'Reservoir and standpipe'), t('در بار ثابت، آب ورودی سطح مخزن را ثابت نگه می‌دارد. در بار افتان، افت سطح لوله با سطح مقطع یک سانتی‌متر مربع را می‌خوانیم.', 'The constant-head reservoir is replenished. In falling-head mode read the drop in a standpipe with 1 cm² cross section.')],
        [t('صافی و سنگ متخلخل', 'Filter and porous stone'), t('آب را روی سطح نمونه پخش می‌کنند و جلوی خروج دانه‌ها را می‌گیرند. گرفتگی صافی می‌تواند دبی را کم کند.', 'Distribute flow and retain soil grains. A clogged filter can reduce discharge.')],
        [t('شیر ورودی', 'Inlet valve'), t('آب را آهسته از پایین وارد کن تا حباب‌ها از بالا خارج شوند. هوای محبوس مسیرهای جریان را می‌بندد.', 'Admit water slowly from below to drive air up and out. Trapped air blocks flow paths.')],
        [t('استوانهٔ جمع‌آوری', 'Measuring cylinder'), t('حجم آب خروجی را طی یک بازهٔ زمانی مشخص اندازه بگیر. در روش بار افتان می‌توانی این حجم را با حاصل‌ضرب سطح لوله در افت ارتفاع کنترل کنی.', 'Measure outflow volume over a timed interval. For falling head check it against standpipe area times head loss.')],
      ],
      options: [t('ماسه · بار ثابت', 'Sand · constant'), t('ماسهٔ سیلتی · افتان', 'Silty sand · falling')],
      prompt: t('در جریان آرام دارسی، با دو برابر شدن اختلاف بار برای همان نمونهٔ اشباع، دبی چه می‌شود؟', 'In laminar Darcy flow, what happens to discharge when head difference doubles for the same saturated specimen?'),
      answers: [t('نصف می‌شود', 'It halves'), t('دو برابر می‌شود', 'It doubles'), t('ثابت می‌ماند', 'It stays constant')],
      correct: 1, why: t('دبی برابر حاصل‌ضرب ضریب هدایت هیدرولیکی، سطح مقطع و گرادیان هیدرولیکی است.', 'Discharge equals hydraulic conductivity times area times hydraulic gradient.'),
    },
  };
}

export function advancedInstruction(id: Advanced, r: Run, t: Translate): [string, string] {
  const s = r.step;
  if (id === 'shear') {
    if (!s) return [t('نصب نمونه', 'Install specimen'), t('تنش قائم مؤثر را انتخاب کن. نمونهٔ تازه را داخل جعبهٔ قفل‌شده قرار بده. آزمایش را برای سه تنش تکرار می‌کنی.', 'Choose effective normal stress and seat fresh soil in the locked box. Test all three stresses.')];
    if (s === 1) return [t('اعمال بار قائم', 'Apply normal load'), t('صفحه را بنشان و بار را اعمال کن. پیش از شروع برش، زمان لازم برای تحکیم و زهکشی را بده.', 'Seat the platen and load. Allow consolidation and drainage before shearing.')];
    if (s === 2) return [t('آزاد کردن جعبه', 'Release box'), t('پیچ‌های قفل را بردار، فاصلهٔ بین دو نیمه را تنظیم کن و نیروسنج را صفر کن.', 'Remove locking screws, set the gap between halves and zero the force gauge.')];
    if (s === 3) return [t('شروع برش آرام', 'Start slow shear'), t('با لغزنده جعبه را حرکت بده یا اجرای خودکار را بزن. تغییر نیرو را پیش و پس از اوج دنبال کن. حرکت افقی بزرگ‌نمایی شده است.', 'Move the slider or run automatically. Watch the force rise and soften as the lower box moves. Motion is enlarged.')];
    return [t('ثبت تنش اوج', 'Record peak stress'), t('نیروی بیشینه را بر مساحت اولیه تقسیم کن. در این تمرین تنش‌ها اسمی‌اند و کاهش سطح همپوشانی اعمال نمی‌شود.', 'Divide peak force by initial area. These are nominal stresses without an overlap correction.')];
  }
  if (id === 'triaxial') {
    if (!s) return [t('نشاندن پیستون', 'Seat piston'), t('تنش محصورکنندهٔ مؤثر را انتخاب کن. غشا و حلقه‌های آب‌بندی را بررسی کن و پیستون را روی کلاهک بنشان.', 'Select effective confinement, check the membrane and O-rings and seat the piston.')];
    if (s === 1) return [t('اشباع نمونه', 'Saturate'), t('سلول را پر کن و فشار برگشتی را به ۱۰۰ کیلوپاسکال برسان. در این مدل، اشباع پس از این مرحله کامل فرض می‌شود.', 'Fill the chamber and raise back pressure to 100 kPa. Full saturation is assumed after this stage.')];
    if (s === 2) return [t('تحکیم همسان', 'Consolidate'), t('با زهکشی باز، فشار سلول را بالا ببر. پس از تعادل، قطر نمونه ۵۰ و ارتفاع آن ۱۰۰ میلی‌متر است.', 'Raise cell pressure with drainage open. After consolidation the specimen is 50 mm in diameter and 100 mm tall.')];
    if (s === 3) return [t('بارگذاری محوری', 'Apply axial load'), t('کرنش را با لغزنده یا به‌صورت خودکار زیاد کن. قطر نمونه و اختلاف تنش‌های اصلی را تا کرنش ۱۵ درصد دنبال کن.', 'Increase axial strain manually or automatically. Watch the diameter and principal stress difference up to 15% strain.')];
    return [t('ثبت تنش‌های گسیختگی', 'Record failure stresses'), t('در اوج تنش انحرافی، آن را با تنش محصورکنندهٔ مؤثر جمع کن تا تنش اصلی بزرگ به دست آید.', 'Add peak deviator stress to effective confinement to obtain the major effective stress at failure.')];
  }
  if (id === 'atterberg') {
    if (!s) return [t('پر کردن جام', 'Fill cup'), t('خاک عبوری از الک ۴۰ را با آب مخلوط و خمیر یکنواخت را در جام پخش کن. ضخامت در عمیق‌ترین نقطه حدود ۱۰ میلی‌متر است.', 'Mix the No. 40 passing fraction with water. Spread paste about 10 mm deep at the thickest point.')];
    if (s === 1) return [t('ایجاد شیار', 'Cut groove'), t('شیارزن را از وسط خمیر عبور بده و از نمای نزدیک شکل شیار را بررسی کن.', 'Draw the tool through the paste. Inspect the groove up close.')];
    if (s <= 4) return [s === 2 ? t('چرخاندن دسته', 'Turn crank') : t('آزمون خمیر مرطوب‌تر', 'Test wetter paste'),
      s === 2 ? t('تک‌ضربه بزن یا دسته را پیوسته بچرخان. وقتی کف شیار به طول ۱۲٫۷ میلی‌متر بسته شود، شمارنده می‌ایستد.', 'Drop once or turn continuously. Counting stops when the groove bottom closes over 12.7 mm.')
        : t('در این نوبت خمیر با آب بیشتر مخلوط و دوباره شیارزنی شده است. تعداد ضربه‌ها را با نوبت قبلی مقایسه کن.', 'Fresh paste has been remixed with more water and grooved again. Compare the blow count with the previous run.')];
    if (s === 5) return [t('غلتاندن فتیله', 'Roll thread'), t('فتیله را تا قطر ۳٫۲ میلی‌متر بغلتان. هنگام خرد شدن، قطعات را برای تعیین رطوبت جمع کن.', 'Roll the thread to 3.2 mm. Collect pieces when it crumbles for water content testing.')];
    return [t('ثبت دو توزین و محاسبه', 'Record and calculate'), t('میانگین دو تعیین رطوبت فتیله را برای حد خمیری بگیر. حد روانی را در ۲۵ ضربه از منحنی بخوان و اختلاف دو حد را پیدا کن.', 'Average the two thread water contents for PL. Read LL at 25 blows and subtract PL to find PI.')];
  }
  const falling = r.option === 1;
  if (!s) return [t('نصب نمونه و صافی', 'Mount sample'), t('برای ماسه از بار ثابت و برای ماسهٔ سیلتی کم‌نفوذتر از بار افتان استفاده کن. دمای آب ۲۰ درجهٔ سلسیوس است.', 'Use constant head for sand or falling head for less permeable silty sand. Water temperature is 20 °C.')];
  if (s === 1) return [t('اشباع از پایین', 'Saturate from below'), t('شیر پایین را باز کن و خروج حباب‌ها را دنبال کن. پیش از اندازه‌گیری باید هوای محبوس خارج شود.', 'Open the lower inlet. Let the bubbles escape before measuring flow.')];
  if (s === 2) return [t('تنظیم اختلاف بار', 'Set head'), falling ? t('لوله را تا ۴۸ سانتی‌متر بالاتر از خروجی پر کن. آب جبرانی وارد لوله نمی‌شود.', 'Set the standpipe level 48 cm above the outlet. No makeup water is supplied.') : t('اختلاف بار ۲۴ سانتی‌متر را ثابت نگه دار. پس از پایدار شدن جریان، ظرف مدرج را زیر خروجی بگذار.', 'Hold a 24 cm head. Once flow is steady, place the cylinder under the outlet.')];
  if (s === 3) return [t('زمان‌گیری جریان', 'Time the flow'), falling ? t('افت سطح آب را طی ۶۰۰ ثانیهٔ فشرده دنبال کن. با کاهش اختلاف بار، دبی هم کم می‌شود.', 'Watch the level over 600 simulated seconds. Flow slows as the head drops.') : t('حجم آب خروجی را در ۶۰ ثانیهٔ شبیه‌سازی‌شده بخوان. اختلاف بار را هم بررسی کن.', 'Read collected water after 60 simulated seconds. Check that the head stays constant.')];
  return [t('محاسبهٔ هدایت هیدرولیکی', 'Calculate conductivity'), t('طول و مساحت نمونه را به سانتی‌متر و سانتی‌متر مربع وارد رابطه کن. واحد نتیجه سانتی‌متر بر ثانیه است.', 'Use specimen length in cm and area in cm². The result is in cm/s.')];
}
