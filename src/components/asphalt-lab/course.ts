import type { View } from '../../lib/asphalt_lab/plant';

export type Copy = readonly [string, string];
type Stop = { name: Copy; body: Copy; tip: Copy };
export const course: Record<View, Stop> = {
  all: {
    name: ['از سنگدانه تا آسفالت گرم', 'From stone to hot mix'],
    body: [
      'در کارخانهٔ ناپیوسته (بچ)، سنگدانه‌ها خشک و دانه‌بندی می‌شوند. در هر نوبت، مقدار مشخصی سنگدانه، فیلر و قیر وارد مخلوط‌کن می‌شود.',
      'A batch plant dries and screens aggregate. Each batch combines weighed amounts of hot aggregate, mineral filler and bitumen in a separate mixer.',
    ],
    tip: ['روی هر دستگاه بزن یا تور ۹ مرحله‌ای را شروع کن.', 'Tap a machine or start the nine-stop tour.'],
  },
  feed: {
    name: ['بین‌های سرد و نوار نقاله', 'Cold bins & belt'],
    body: [
      'هر بین سرد یک ردهٔ سنگدانه را نگه می‌دارد. فیدر زیر هر بین سهم آن را روی نوار مشترک تنظیم می‌کند. نوار شیب‌دار مصالح مرطوب را به خشک‌کن می‌رساند.',
      'Each bin holds a different size fraction. Feeders meter each fraction onto a common belt. The inclined conveyor carries damp aggregate to the dryer.',
    ],
    tip: [
      'تمام سهم‌های خوراک باید با طرح اختلاط سازگار باشند.',
      'Feed rates must match the target gradation.',
    ],
  },
  dryer: {
    name: ['خشک‌کن دوار و مشعل', 'Rotary dryer & burner'],
    body: [
      'پره‌های داخل استوانه، سنگدانه را بالا می‌برند و در مسیر گاز داغ می‌ریزند. در این مدل، گاز و سنگدانه خلاف جهت هم حرکت می‌کنند تا رطوبت تبخیر شود.',
      'Flights lift and shower stone through hot gas. Here gas travels against the aggregate flow, heating the particles and evaporating moisture.',
    ],
    tip: [
      'قیر در این نوع کارخانه وارد خشک‌کن نمی‌شود.',
      'In this type of plant the dryer receives no bitumen.',
    ],
  },
  filter: {
    name: ['غبارگیر کیسه‌ای و دودکش', 'Baghouse & stack'],
    body: [
      'این شاخه مسیر گاز است. مکنده، گاز غبارآلود خشک‌کن را از فیلترهای پارچه‌ای عبور می‌دهد. ذرات در قیف جمع می‌شوند و گاز تصفیه‌شده از دودکش خارج می‌شود.',
      'This is a parallel gas path. A fan draws exhaust through fabric filters. Dust collects in the hopper and filtered gas exits through the stack.',
    ],
    tip: [
      'بازگشت غبار به مخلوط باید طبق طرح کنترل شود.',
      'Dust return must be controlled by the approved mix design.',
    ],
  },
  lift: {
    name: ['بالابر قاشقی گرم', 'Hot elevator'],
    body: [
      'سنگدانهٔ داغ از خروجی خشک‌کن به پای بالابر می‌رسد. قاشق‌های متصل به زنجیر آن را بالا می‌برند و در بالای برج روی سرند می‌ریزند.',
      'Hot aggregate enters the elevator boot. Buckets on a moving chain lift it and tip it onto the vibrating screen at the top of the tower.',
    ],
    tip: [
      'بالابر ارتفاع را تغییر می‌دهد، سرند اندازه‌ها را جدا می‌کند.',
      'The elevator lifts. The screen separates sizes.',
    ],
  },
  screen: {
    name: ['سرند لرزشی و بین‌های گرم', 'Screen & hot bins'],
    body: [
      'سرند، سنگدانه‌های خشک و داغ را بر اساس اندازه جدا می‌کند. هر رده تا زمان توزین در یک بین گرم می‌ماند. تفاوتش با بین سرد، محل آن بعد از خشک‌کن و سرند است.',
      'Several vibrating screen decks sort hot stone by size. Separate hot bins hold each fraction until the next batch is weighed.',
    ],
    tip: ['پارگی توری می‌تواند دانه‌بندی محصول را تغییر دهد.', 'A torn screen can change the mix gradation.'],
  },
  weigh: {
    name: ['ترازوی مصالح و سیلوی فیلر', 'Weigh hopper & filler'],
    body: [
      'دریچه‌های سیلوهای گرم به ترتیب باز می‌شوند. ترازو سهم سنگدانه‌ها را می‌سنجد. پودر معدنی خشک از سیلوی سفید با مارپیچ به واحد توزین فیلر می‌رسد.',
      'Hot-bin gates meter each fraction into the weigh hopper. A screw conveyor carries dry mineral powder from the white silo to a separate filler scale.',
    ],
    tip: ['فیلر بخشی از جرم خشک مصالح معدنی است.', 'Filler is part of the dry mineral mass.'],
  },
  binder: {
    name: ['مخزن قیر و پمپ', 'Binder tanks & pump'],
    body: [
      'قیر در مخزن عایق به حالت قابل پمپاژ نگه داشته می‌شود. پمپ از راه لولهٔ گرم، قیر را به ظرف توزین می‌فرستد تا به اندازهٔ لازم در مخلوط‌کن پاشیده شود.',
      'An insulated tank keeps binder pumpable. A heated line feeds the binder weigh bucket. The metered binder is then sprayed into the mixer.',
    ],
    tip: [
      'دمای مناسب به نوع قیر و طرح تأییدشده وابسته است.',
      'Temperatures depend on binder grade and the approved mix.',
    ],
  },
  mix: {
    name: ['مخلوط‌کن دو‌محوره', 'Twin-shaft pugmill'],
    body: [
      'پره‌ها ابتدا مصالح و فیلر را خشک مخلوط می‌کنند. سپس قیر پاشیده می‌شود و دو محور با چرخش مخالف، سنگدانه‌ها را به فیلم قیر می‌پوشانند.',
      'Paddles first dry-mix the fractions and filler. After binder injection, counter-rotating shafts coat the particles with a film of binder.',
    ],
    tip: [
      'در نمای برش، تغییر رنگ مصالح و باز شدن دریچه را ببین.',
      'Use cutaway to see coating and the discharge gate.',
    ],
  },
  truck: {
    name: ['تخلیه و حمل', 'Loadout & haul'],
    body: [
      'دریچهٔ زیر مخلوط‌کن باز می‌شود. این کارخانه بچ را مستقیم در کامیون تخلیه می‌کند. در برخی کارخانه‌ها مخلوط ابتدا به سیلوی ذخیرهٔ گرم می‌رود.',
      'The bottom gate opens. This plant drops each batch directly into the truck. Other plants may first transfer the mix into an insulated surge silo.',
    ],
    tip: [
      'کنترل دما و جلوگیری از جداشدگی تا فینیشر ادامه دارد.',
      'Control temperature loss and segregation through delivery.',
    ],
  },
};
