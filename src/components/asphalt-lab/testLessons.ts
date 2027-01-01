import { binders, mixes, type Station } from '../../lib/asphalt_lab/experiments';
import type { Lesson, Translate } from '../soil-lab/lessonTypes';

type Step = [action: string, detail: string];
export interface TestLesson extends Lesson {
  steps: [Step, Step, Step];
  formula: string;
  interpretation: string;
}

export const titlesEn = {
  marshall: 'Marshall stability and flow', density: 'Density and air voids',
  penetration: 'Bitumen penetration', softening: 'Ring and ball',
};

export function testLessons(t: Translate): Record<Station, TestLesson> {
  const mixOptions = mixes.map(m => m.Pb.toFixed(1) + '%');
  const binderOptions = binders.map(a => t('قیر ', 'Binder ') + a.name);
  return {
    marshall: {
      title: t('استقامت و روانی مارشال', titlesEn.marshall),
      summary: t('تأثیر درصد قیر بر منحنی بار و تغییرشکل', 'How binder content changes the load curve'),
      ref: 'ASTM D6927', lessonId: 'f4_mix_lab', options: mixOptions,
      tools: [
        [t('قاب بارگذاری', 'Loading frame'), t('فک‌ها با سرعت ثابت ۵۰٫۸ میلی‌متر بر دقیقه به هم نزدیک می‌شوند.', 'The heads close at 50.8 mm/min.')],
        [t('فک‌های منحنی', 'Breaking heads'), t('قوس دو فک با محیط قرص تماس دارد و بار را در راستای قطر وارد می‌کند.', 'The curved heads apply load across the diameter.')],
        [t('قرص آسفالت', 'Specimen'), t('ارتفاع قرص ۶۳٫۵ و قطر آن ۱۰۱٫۶ میلی‌متر است. در این مثال ضریب تصحیح ارتفاع یک است.', 'This specimen is 63.5 mm high and 101.6 mm in diameter. The height correction factor is one.')],
        [t('ساعت‌های اندازه‌گیری', 'Load and flow gauges'), t('ساعت بالا نیرو و ساعت پایین جابه‌جایی را نشان می‌دهد. هر دو را در لحظهٔ اوج نیرو بخوان.', 'The top gauge shows load and the lower one shows travel. Read both at peak load.')],
      ],
      steps: [
        [t('جاگذاری قرص', 'Insert specimen'), t('درصد قیر از جرم کل مخلوط را انتخاب کن. قرص از حمام ۶۰ درجه بیرون آمده است. حدس بزن کدام درصد بیشترین بار را تحمل می‌کند.', 'Select binder by total mix mass. The specimen was conditioned at 60 °C. Predict which mix will carry the largest load.')],
        [t('تنظیم فک و صفر کردن', 'Seat and zero'), t('فک بالا را به قرص برسان تا لقی اولیه وارد عدد روانی نشود.', 'Seat the upper head so its initial clearance is excluded from flow.')],
        [t('اعمال بار', 'Apply load'), t('بارگذاری را شروع کن یا لغزنده را حرکت بده. نیروی اوج و جابه‌جایی متناظر را پیدا کن.', 'Start loading or move the slider. Locate peak force and the corresponding travel.')],
      ],
      formula: 'S = max F(x)  ·  Flow = x at S',
      interpretation: t('در این منحنی، روانی همان جابه‌جایی در اوج بار است. برای انتخاب درصد قیر، فضای خالی را هم برای همان مخلوط بررسی کن.', 'Flow here is travel at peak load. Also check voids for the same mix before choosing binder content.'),
      prompt: t('بعد از اوج بار، جابه‌جایی همچنان زیاد شد. کدام مقدار را برای روانی می‌نویسی؟', 'Travel kept increasing after peak load. Which reading gives flow?'),
      answers: [t('آخرین جابه‌جایی', 'Final travel'), t('جابه‌جایی در اوج بار', 'Travel at peak load')], correct: 1,
      why: t('آخرین قرائت شامل تغییرشکل پس از افت بار هم هست.', 'The final reading includes deformation after the load has fallen.'),
    },
    density: {
      title: t('چگالی و فضای خالی', titlesEn.density),
      summary: t('سه توزین برای تعیین درصد هوای مخلوط', 'Find air voids from three weighings'),
      ref: 'ASTM D2726 / D3203', lessonId: 'f4_mix_lab', options: mixOptions,
      tools: [
        [t('ترازوی خشک', 'Bench scale'), t('جرم خشک و جرم اشباع با سطح خشک را در هوا بخوان.', 'Measure dry and saturated surface-dry masses in air.')],
        [t('مخزن آب', 'Water tank'), t('حباب چسبیده به قرص، جرم ظاهری زیر آب را کمتر نشان می‌دهد.', 'Trapped bubbles reduce the apparent submerged mass.')],
        [t('سبد معلق', 'Suspended basket'), t('وزن سبد در آب از قبل صفر شده است. سبد نباید به کف مخزن برسد.', 'The submerged basket is tared. Keep it clear of the tank floor.')],
        [t('مغزه', 'Core'), t('نمونهٔ متراکم آب کمی جذب می‌کند. این روش برای مخلوط بسیار متخلخل مناسب نیست.', 'This compacted sample absorbs little water. Highly porous mixes need another method.')],
      ],
      steps: [
        [t('توزین خشک', 'Weigh dry'), t('درصد قیر را از جرم کل انتخاب کن. جرم خشک قرص در هوا را با A ثبت کن.', 'Choose binder by total mass. Record the dry mass in air as A.')],
        [t('توزین زیر آب', 'Weigh submerged'), t('قرص را در سبد غوطه‌ور کن و پس از خروج حباب‌ها، جرم ظاهری را با C بخوان.', 'Immerse the specimen, remove bubbles and read its apparent mass C.')],
        [t('توزین سطح خشک', 'Weigh surface-dry'), t('آب آزاد سطح را بگیر و جرم اشباع با سطح خشک را با B ثبت کن. اختلاف B و C جرم آب جابه‌جا شده است.', 'Blot surface water and record saturated surface-dry mass B. B minus C is the mass of displaced water.')],
      ],
      formula: 'Gmb = A / (B − C)  ·  Va = 100 (1 − Gmb / Gmm)',
      interpretation: t('چگالی نسبی بیشینهٔ هر مخلوط از آزمایش جداگانه داده شده است. هرچه چگالی نسبی حجمی به آن نزدیک‌تر باشد، درصد هوا کمتر است.', 'Maximum specific gravity is supplied by a separate test. As bulk gravity approaches that value, air voids decrease.'),
      prompt: t('اگر روی قرص آب آزاد بماند، درصد هوای محاسبه‌شده چه تغییری می‌کند؟', 'How does excess surface water affect calculated air voids?'),
      answers: [t('زیاد می‌شود', 'They increase'), t('کم می‌شود', 'They decrease')], correct: 0,
      why: t('جرم B بیش‌برآورد می‌شود. مخرج بزرگ‌تر، چگالی حجمی را کمتر نشان می‌دهد.', 'Excess water raises B, increasing the denominator and reducing calculated bulk gravity.'),
    },
    penetration: {
      title: t('درجهٔ نفوذ قیر', titlesEn.penetration),
      summary: t('مقایسهٔ سفتی قیرها با سوزن استاندارد', 'Compare binder consistency with a needle'),
      ref: 'ASTM D5', lessonId: 'f4_materials', options: binderOptions,
      tools: [
        [t('ظرف نمونه', 'Sample cup'), t('حمام آب دمای قیر را هنگام نفوذ ثابت نگه می‌دارد.', 'A water bath keeps the binder at the test temperature.')],
        [t('بازوی نگهدارنده', 'Support arm'), t('مجموع جرم سوزن و وزنه در این آزمایش ۱۰۰ گرم است.', 'Needle and weights have a combined mass of 100 g.')],
        [t('سوزن', 'Needle'), t('نوک سوزن در شروع با سطح قیر تماس دارد. برای هر قرائت محل تازه‌ای انتخاب می‌شود.', 'Start at the surface and use a fresh spot for each release.')],
        [t('درجه‌سنج', 'Penetration dial'), t('هر واحد روی صفحه برابر یک دهم میلی‌متر است.', 'One dial unit is one tenth of a millimetre.')],
      ],
      steps: [
        [t('تنظیم دما', 'Condition binder'), t('یکی از سه قیر را انتخاب کن. همه در دمای ۲۵ درجهٔ سلسیوس مقایسه می‌شوند.', 'Choose a binder. Compare all three at 25 °C.')],
        [t('تنظیم نقطهٔ صفر', 'Set contact zero'), t('سوزن را تا تماس با سطح قیر پایین بیاور و ساعت را صفر کن.', 'Bring the tip into contact with the surface and zero the dial.')],
        [t('سه بار رها کردن سوزن', 'Run three releases'), t('در سه نقطه، سوزن با جرم کل ۱۰۰ گرم به مدت ۵ ثانیه آزاد می‌شود. عمق‌ها را مقایسه کن.', 'Compare three depths, each measured under 100 g for 5 s at a fresh spot.')],
      ],
      formula: 'P = (P₁ + P₂ + P₃) / 3  ·  1 dmm = 0.1 mm',
      interpretation: t('در شرایط یکسان، نفوذ بیشتر نشانهٔ قیر نرم‌تر است. دما و زمان آزمایش را همراه عدد گزارش کن.', 'Greater penetration under equal conditions indicates softer binder. Report time and temperature with the result.'),
      prompt: t('نفوذ ۶۵ واحدی معادل چند میلی‌متر است؟', 'How deep is a reading of 65 dmm?'),
      answers: ['65 mm', '6.5 mm'], correct: 1,
      why: t('عدد ساعت را بر ده تقسیم کن تا عمق بر حسب میلی‌متر به دست بیاید.', 'Divide the dial reading by ten to get millimetres.'),
    },
    softening: {
      title: t('نقطهٔ نرمی قیر', titlesEn.softening),
      summary: t('آزمایش حلقه و گوی در حمام آب', 'Observe two rings in a heated water bath'),
      ref: 'ASTM D36', lessonId: 'f4_materials', options: binderOptions,
      tools: [
        [t('حمام آب', 'Water bath'), t('دمای آب در این مثال هر دقیقه ۵ درجهٔ سلسیوس بالا می‌رود.', 'Here the bath heats at 5 °C per minute.')],
        [t('حلقه‌های برنجی', 'Brass rings'), t('هر دو حلقه با یک قیر پر می‌شوند. صفحهٔ زیرین پایان حرکت را مشخص می‌کند.', 'Both rings hold the same binder. The lower plate marks the endpoint.')],
        [t('گوی فولادی', 'Steel ball'), t('با نرم شدن قیر، گوی و لایهٔ قیر زیر آن به سمت صفحه حرکت می‌کنند.', 'As binder softens, the ball and binder film descend toward the plate.')],
        [t('دماسنج', 'Thermometer'), t('دمای حمام را هنگام تماس هر نمونه با صفحه بخوان.', 'Read the bath temperature when each sample touches the plate.')],
      ],
      steps: [
        [t('هم‌دما کردن حلقه‌ها', 'Condition rings'), t('دو حلقه را با قیر یکسان آماده کن و در حمام ۵ درجهٔ سلسیوس قرار بده.', 'Condition two rings of the same binder in a 5 °C bath.')],
        [t('قرار دادن گوی‌ها', 'Place balls'), t('هر گوی را روی مرکز یکی از حلقه‌ها بگذار تا بارگذاری متقارن باشد.', 'Centre a steel ball on each ring for symmetric loading.')],
        [t('گرم کردن حمام', 'Heat bath'), t('با افزایش دما، تماس هر نمونه با صفحهٔ پایین را جداگانه ثبت کن. سرعت گرم شدن ۵ درجه در دقیقه است.', 'Heat at 5 °C/min. Record the temperature at each contact with the lower plate.')],
      ],
      formula: 'Tᵣᵦ = (T₁ + T₂) / 2',
      interpretation: t('نقطهٔ نرمی میانگین دو دمای تماس است. آن را برای همان قیر با درجهٔ نفوذ مقایسه کن.', 'Average the two contact temperatures. Compare this result with penetration for the same binder.'),
      prompt: t('کدام دما را به‌عنوان نقطهٔ نرمی این نمونه گزارش می‌کنی؟', 'Which temperature do you report for this pair?'),
      answers: [t('میانگین دو دمای تماس', 'Mean contact temperature'), t('دمای آخرین تماس', 'Last contact temperature')], correct: 0,
      why: t('دمای آخر فقط رفتار یکی از دو نمونه را نشان می‌دهد.', 'The last contact represents only one of the two samples.'),
    },
  };
}
