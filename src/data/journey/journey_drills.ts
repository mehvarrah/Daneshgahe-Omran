import type { Pair } from '../journey';

interface Drill {
  title: Pair;
  lesson: string;
  guide: Pair;
  example: string;
  prompts: [Pair, Pair];
  answers: [number, number];
  workings: [string, string];
}

// Short worked examples precede two independent transfer problems. SI units throughout.
export const drills: Record<string, Drill> = {
  volume: {
    title: ['حجم بتن و تبدیل واحدهای SI', 'Concrete volume & SI units'], lesson: 'f12_a4',
    guide: ['برای محاسبهٔ دقیق حجم بتن پی (و جلوگیری از خطای رایج تبدیل واحد در مسائل کنکور و اجرا)، طول، عرض و ضخامت پی مستطیلی را به متر تبدیل کن و در هم ضرب کن. هر ۱۰۰ سانتی‌متر یک متر است. فعلاً پرت بتن را صفر بگیر.',
      'Convert the length, width and thickness of a rectangular footing to metres and multiply. There are 100 cm in 1 m. Ignore waste.'],
    example: '$V = 3\\,\\text{m} \\times 2\\,\\text{m} \\times 0.5\\,\\text{m} = 3\\,\\text{m}^3$',
    prompts: [
      ['پی ۴ متر طول، ۳ متر عرض و نیم متر ضخامت دارد. چند متر مکعب بتن لازم است؟', 'A footing is 4 m long, 3 m wide and half a metre thick. How many cubic metres of concrete?'],
      ['برای دو پی یکسان، هر کدام به ابعاد ۵ در ۲ متر و ضخامت ۴۰ سانتی‌متر، در مجموع چند متر مکعب بتن لازم است؟', 'Two identical footings are each 5 m by 2 m and 40 cm thick. How many cubic metres in total?'],
    ], answers: [6, 8], workings: ['4 × 3 × 0.5 = 6 m³', '40 cm = 0.4 m → 2 × 5 × 2 × 0.4 = 8 m³'],
  },
  moment: {
    title: ['گشتاور و بازوی نیرو (مبانی استاتیک)', 'Moment & lever arm (Statics)'], lesson: 'f1_moments',
    guide: ['اندازهٔ گشتاور برابر است با نیرو ضرب در فاصلهٔ عمودی خط اثر نیرو تا محور دوران (بازوی نیرو). این رابطه پایهٔ تمام مسائل تعادل استاتیکی و تحلیل سازه در کنکور است.',
      'The moment magnitude equals force times the perpendicular distance from its line of action to the pivot.'],
    example: '$M = F \\cdot d = 10\\,\\text{N} \\times 0.5\\,\\text{m} = 5\\,\\text{N·m}$',
    prompts: [
      ['نیروی ۳۰ نیوتنی عمود بر انتهای آچاری به طول ۲ متر وارد می‌شود. اندازهٔ گشتاور چند نیوتن‌متر است؟', 'A 30 N force acts perpendicular to the end of a 2 m wrench. Find the moment in N·m.'],
      ['برای ایجاد گشتاور ۴۰ نیوتن‌متر با بازوی نیم‌متری، چند نیوتن نیرو لازم است؟', 'How many newtons produce 40 N·m with a 0.5 m moment arm?'],
    ], answers: [60, 80], workings: ['30 × 2 = 60 N·m', 'F = M / d = 40 / 0.5 = 80 N'],
  },
  stress: {
    title: ['تنش محوری و واحد مگاپاسکال (MPa)', 'Axial stress & MPa units'], lesson: 'f6_tension',
    guide: ['تنش میانگین محوری یعنی نیروی محوری تقسیم بر مساحت مقطع. هر نیوتن بر میلی‌متر مربع برابر یک مگاپاسکال است. هر کیلونیوتن هزار نیوتن است.',
      'Average axial stress is axial force divided by cross-sectional area. One N/mm² equals one MPa. One kN equals 1,000 N.'],
    example: '$\\sigma = \\dfrac{F}{A} = \\dfrac{600\\,\\text{N}}{30\\,\\text{mm}^2} = 20\\,\\text{MPa}$',
    prompts: [
      ['میله‌ای با سطح مقطع ۱۰۰ میلی‌متر مربع تحت کشش ۲۰۰۰ نیوتن است. تنش میانگین چند مگاپاسکال است؟', 'A rod of area 100 mm² carries 2,000 N in tension. Find the mean stress in MPa.'],
      ['کابلی با سطح مقطع ۲۰۰ میلی‌متر مربع تحت کشش ۱۰ کیلونیوتن است. تنش میانگین چند مگاپاسکال است؟', 'A cable of area 200 mm² carries 10 kN in tension. Find the mean stress in MPa.'],
    ], answers: [20, 50], workings: ['2000 / 100 = 20 MPa', '10 kN = 10000 N → 10000 / 200 = 50 MPa'],
  },
  strain: {
    title: ['کرنش محوری', 'Axial strain'], lesson: 'ch02',
    guide: ['برای کرنش مهندسی، افزایش طول را بر طول اولیه تقسیم کن. واحد طول‌ها باید یکسان باشد. برای تبدیل به درصد، نتیجه را در ۱۰۰ ضرب کن.',
      'Divide the change in length by the original length in the same units. Multiply by 100 for percentage strain.'],
    example: '$\\varepsilon = \\dfrac{\\Delta L}{L_0} = \\dfrac{2\\,\\text{mm}}{100\\,\\text{mm}} = 0.02 = 2\\%$',
    prompts: [
      ['میله‌ای به طول اولیهٔ ۴۰۰ میلی‌متر، ۴ میلی‌متر بلندتر شده است. کرنش چند درصد است؟', 'A 400 mm rod extends by 4 mm. Find percentage strain.'],
      ['کرنش کششی ۰٫۲ درصد در عضوی به طول اولیهٔ ۳ متر چند میلی‌متر افزایش طول می‌دهد؟', 'How many millimetres does a 3 m member extend under 0.2% tensile strain?'],
    ], answers: [1, 6], workings: ['4 / 400 × 100 = 1%', '0.002 × 3000 = 6 mm'],
  },
  axial: {
    title: ['تغییر طول محوری', 'Axial extension'], lesson: 'ch05',
    guide: ['در میلهٔ منشوری خطی و الاستیک با نیروی محوری ثابت، افزایش طول برابر حاصل‌ضرب تنش در طول اولیه تقسیم بر مدول یانگ است. تنش و مدول را هم‌واحد بنویس.',
      'For a linear elastic prismatic bar with constant axial force, multiply stress by length and divide by Young’s modulus. Use matching stress units.'],
    example: '$\\Delta L = \\dfrac{\\sigma L}{E} = \\dfrac{50 \\times 4000}{200000} = 1\\,\\text{mm}$',
    prompts: [
      ['تنش کششی ۱۰۰ و مدول ۲۰۰۰۰۰ مگاپاسکال است. میلهٔ ۴ متری چند میلی‌متر بلندتر می‌شود؟', 'Stress 100 MPa, modulus 200,000 MPa. Find the extension of a 4 m bar in mm.'],
      ['برای افزایش طول ۳ میلی‌متر در طول اولیهٔ ۶ متر با مدول ۲۰۰ گیگاپاسکال، تنش کششی چند مگاپاسکال است؟', 'For a 3 mm extension over 6 m with modulus 200 GPa, find the tensile stress in MPa.'],
    ], answers: [2, 100], workings: ['100 × 4000 / 200000 = 2 mm', '200000 × 3 / 6000 = 100 MPa'],
  },
  torsion: {
    title: ['پیچش محور دایره‌ای', 'Circular shaft torsion'], lesson: 'ch06',
    guide: ['در پیچش الاستیک یک محور دایره‌ای توپر، تنش برشی در مرکز صفر است و با فاصله از مرکز به شکل خطی زیاد می‌شود.',
      'In elastic torsion of a solid circular shaft, shear stress is zero at the centre and increases linearly with radius.'],
    example: '$\\tau(r) = \\tau_{\\max} \\cdot \\dfrac{r}{R}$',
    prompts: [
      ['در سطح بیرونی تنش برشی ۸۰ مگاپاسکال است. در نصف شعاع چند مگاپاسکال است؟', 'Outer shear stress is 80 MPa. What is the stress at half the radius in MPa?'],
      ['شعاع محور ۳۰ میلی‌متر است. در فاصلهٔ ۱۰ میلی‌متری از مرکز تنش ۲۵ مگاپاسکال است. بیشینه چند مگاپاسکال است؟', 'At 10 mm from the centre of a shaft of radius 30 mm, stress is 25 MPa. Find the maximum in MPa.'],
    ], answers: [40, 75], workings: ['80 × 0.5 = 40 MPa', '25 × 30 / 10 = 75 MPa'],
  },
  bending: {
    title: ['تنش خمشی', 'Bending stress'], lesson: 'ch08',
    guide: ['در خمش سادهٔ الاستیک، اندازهٔ بیشینهٔ تنش خمشی برابر لنگر تقسیم بر مدول مقطع الاستیک است. هر کیلونیوتن‌متر یک میلیون نیوتن‌میلی‌متر است.',
      'In simple elastic bending, divide moment magnitude by elastic section modulus to get maximum stress magnitude. Each kN·m is one million N·mm.'],
    example: '$\\sigma_{\\max} = \\dfrac{M}{S} = \\dfrac{10^6}{20000} = 50\\,\\text{MPa}$',
    prompts: [
      ['برای لنگر ۲ کیلونیوتن‌متر و مدول مقطع ۲۰۰۰۰ میلی‌متر مکعب، بیشینهٔ تنش چند مگاپاسکال است؟', 'With moment 2 kN·m and section modulus 20,000 mm³, find peak stress in MPa.'],
      ['اگر حد تنش ۱۲۰ مگاپاسکال و مدول مقطع ۵۰۰۰۰ میلی‌متر مکعب باشد، لنگر متناظر چند کیلونیوتن‌متر است؟', 'For a stress limit of 120 MPa and section modulus 50,000 mm³, find the corresponding moment in kN·m.'],
    ], answers: [100, 6], workings: ['2000000 / 20000 = 100 MPa', '120 × 50000 / 1000000 = 6 kN·m'],
  },
  reaction: {
    title: ['واکنش پایهٔ پل', 'Bridge reaction'], lesson: 'f2_det_beams_nvm',
    guide: ['پل را یک تیر ساده و بی‌وزن با دو تکیه‌گاه انتهایی فرض کن. برای بار نقطه‌ای، واکنش سمت راست برابر بار ضرب در فاصله از چپ، تقسیم بر طول دهانه است. مجموع دو واکنش برابر بار است.',
      'Model the bridge as a weightless simply supported beam. For a point load, right reaction equals load times distance from the left divided by span. Both reactions sum to the load.'],
    example: '$R_B = \\dfrac{P \\cdot a}{L} = \\dfrac{12 \\times 2}{6} = 4\\,\\text{kN}$',
    prompts: [
      ['بار ۲۰ کیلونیوتنی وسط دهانهٔ ۸ متری است. واکنش راست چند کیلونیوتن است؟', 'A 20 kN point load sits halfway along an 8 m span. Find the right reaction in kN.'],
      ['بار ۳۰ کیلونیوتنی در فاصلهٔ ۲ متری از چپِ دهانهٔ ۱۰ متری است. واکنش چپ چند کیلونیوتن است؟', 'A 30 kN point load is 2 m from the left end of a 10 m span. Find the left reaction in kN.'],
    ], answers: [10, 24], workings: ['20 × 4 / 8 = 10 kN', '30 − 30 × 2 / 10 = 24 kN'],
  },
  pressure: {
    title: ['تنش مؤثر خاک', 'Effective soil stress'], lesson: 'f3_effective_stress',
    guide: ['در خاک اشباع، فشار آب حفره‌ای را از تنش کل کم کن تا تنش مؤثر به‌دست بیاید. در این تمرین تنش فشاری مثبت است.',
      'For saturated soil, subtract pore water pressure from total stress to obtain effective stress. Compression is positive here.'],
    example: "$\\sigma' = \\sigma - u = 110 - 40 = 70\\,\\text{kPa}$",
    prompts: [
      ['تنش کل ۱۷۰ و فشار آب ۶۰ کیلوپاسکال است. تنش مؤثر چند کیلوپاسکال است؟', 'Total stress is 170 kPa and pore pressure 60 kPa. Find effective stress in kPa.'],
      ['تنش کل ۱۷۰ کیلوپاسکال ثابت است. فشار آب از ۶۰ به ۹۰ می‌رسد. تنش مؤثر نهایی چند کیلوپاسکال است؟', 'Total stress stays at 170 kPa. Pore pressure rises from 60 to 90 kPa. Find final effective stress in kPa.'],
    ], answers: [110, 80], workings: ['170 − 60 = 110 kPa', '170 − 90 = 80 kPa'],
  },
  flow: {
    title: ['دبی کانال', 'Channel discharge'], lesson: 'f8_open_channel',
    guide: ['دبی حجمی جریان از ضرب مساحت مقطع خیس در سرعت متوسط به دست می‌آید. در کانال مستطیلی مساحت خیس برابر عرض ضرب در عمق آب است.',
      'Multiply wetted cross-sectional area by mean velocity for discharge. In a rectangular channel the area equals width times water depth.'],
    example: '$Q = A \\cdot v = 2\\,\\text{m}^2 \\times 3\\,\\text{m/s} = 6\\,\\text{m}^3/\\text{s}$',
    prompts: [
      ['عرض کانال مستطیلی ۴، عمق آب ۲ متر و سرعت متوسط ۳ متر بر ثانیه است. دبی چند متر مکعب بر ثانیه است؟', 'A rectangular channel is 4 m wide, water depth 2 m and mean velocity 3 m/s. Find discharge in m³/s.'],
      ['اگر دبی ۲۴ متر مکعب بر ثانیه و مساحت مقطع خیس ۱۲ متر مربع باشد، سرعت متوسط چند متر بر ثانیه است؟', 'For a discharge of 24 m³/s and wetted area of 12 m², find mean velocity in m/s.'],
    ], answers: [24, 2], workings: ['4 × 2 × 3 = 24 m³/s', '24 / 12 = 2 m/s'],
  },
};

export const vocabulary: Record<string, { title: Pair; words: [string, string, string][] }> = {
  loads: { title: ['واژگان بارگذاری', 'Loading vocabulary'], words: [
    ['load', 'بار', 'The beam carries a distributed ___.'],
    ['deflection', 'خیز', 'The vertical displacement at midspan is called ___.'],
    ['support', 'تکیه‌گاه', 'A roller is a type of ___.'],
  ] },
  materials: { title: ['واژگان مصالح', 'Materials vocabulary'], words: [
    ['curing', 'عمل‌آوری', 'Maintaining moisture in fresh concrete is part of ___.'],
    ['aggregate', 'سنگدانه', 'Gravel is a coarse ___.'],
    ['reinforcement', 'آرماتور', 'Steel bars provide tensile ___ in concrete beams.'],
  ] },
  site: { title: ['واژگان کارگاه', 'Site vocabulary'], words: [
    ['excavation', 'خاک‌برداری', 'Removing soil to create a basement is called ___.'],
    ['compaction', 'تراکم', 'Densifying fill with a roller is called ___.'],
    ['settlement', 'نشست', 'Downward movement of a foundation is called ___.'],
  ] },
};
