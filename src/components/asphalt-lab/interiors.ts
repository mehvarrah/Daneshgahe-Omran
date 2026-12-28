import type { Station } from '../../lib/asphalt_lab/plant';
import type { XYZ } from '../road-lab/parts';
import type { Copy } from './course';

export type Detail = { at: XYZ; name: Copy; role: Copy };
function detail(at: XYZ, fa: string, en: string, action: string, actionEn: string): Detail {
  return { at, name: [fa, en], role: [action, actionEn] };
}

export const details: Record<Station, Detail[]> = {
  feed: [
    detail(
      [-9.52, 2.4, 1.56],
      'بین سرد',
      'Cold bin',
      'جدار جداکننده نمی‌گذارد رده‌های مختلف سنگدانه پیش از تغذیه با هم مخلوط شوند.',
      'Partitions keep stockpile fractions separate before feeding.',
    ),
    detail(
      [-7.99, 0.84, 1.64],
      'دریچه و فیدر',
      'Gate & feeder',
      'بازشدگی دریچه و سرعت فیدر، دبی هر رده را تعیین می‌کنند.',
      'Gate opening and feeder speed determine the rate of each fraction.',
    ),
    detail(
      [-5.19, 0.94, 1.62],
      'نوار انتقال',
      'Transfer belt',
      'مصالح خروجی بین‌ها را جمع می‌کند و به دهانهٔ ورودی خشک‌کن می‌رساند.',
      'Carries the combined feed to the inlet of the dryer.',
    ),
  ],
  dryer: [
    detail(
      [-2.42, 2.25, 1.65],
      'پرهٔ بالابر',
      'Flight',
      'سنگدانه را از کف درام برمی‌دارد و در مسیر گاز داغ می‌ریزد.',
      'Lifts and showers aggregate across the hot gases.',
    ),
    detail(
      [0.8, 1.58, 1.61],
      'مشعل',
      'Burner',
      'در انتهای خروج مصالح قرار دارد. گاز داغ خلاف مسیر حرکت سنگدانه جریان دارد.',
      'At the discharge end, it sends hot gas against the flow of stone.',
    ),
    detail(
      [-2.75, 0.83, 2.23],
      'رینگ و غلتک',
      'Tyres & rollers',
      'وزن درام را تحمل می‌کنند و امکان دوران آن را می‌دهند.',
      'The support rings ride on rollers as the drum rotates.',
    ),
  ],
  filter: [
    detail(
      [-5.57, 3.54, -2.46],
      'کیسه‌های فیلتر',
      'Filter bags',
      'گاز از بافت فیلتر عبور می‌کند و ذرات روی سطح کیسه می‌مانند.',
      'Gas passes through the fabric. Entrained particles stay on the surface.',
    ),
    detail(
      [-6.45, 1.59, -2.4],
      'قیف جمع‌آوری',
      'Dust hopper',
      'غبار جداشده از کیسه‌ها اینجا جمع می‌شود. برگشت آن به مخلوط نیاز به کنترل دارد.',
      'Dislodged dust collects here before metered return or disposal.',
    ),
    detail(
      [-2.55, 7, -3.45],
      'دودکش',
      'Stack',
      'بعد از غبارگیری و مکش فن، گاز از این مسیر خارج می‌شود.',
      'Filtered gas is exhausted after the induced-draft fan.',
    ),
  ],
  lift: [
    detail(
      [1.86, 0.52, 1.65],
      'پای بالابر',
      'Boot',
      'محل ورود سنگدانهٔ خشک و گرم از خشک‌کن است.',
      'Receives dry, hot stone from the dryer.',
    ),
    detail(
      [1.89, 4.7, 1.87],
      'قاشق و زنجیر',
      'Bucket & chain',
      'قاشق‌های یک طرف بالا می‌روند و از سمت دیگر خالی برمی‌گردند.',
      'Buckets ascend loaded and return empty on the opposite side.',
    ),
    detail(
      [2.35, 9.52, 1.6],
      'سر بالابر',
      'Head pulley',
      'با برگشت زنجیر، مصالح از شوت به سرند می‌ریزند.',
      'The chain turns over, emptying the buckets into the screen chute.',
    ),
  ],
  screen: [
    detail(
      [4.3, 8.78, 1.51],
      'طبقات سرند',
      'Screen decks',
      'چشمه‌های درشت‌تر بالا هستند. ریزدانه از چشمه عبور می‌کند و به طبقهٔ زیر می‌رسد.',
      'Coarse openings are on top. Fines pass through to smaller openings below.',
    ),
    detail(
      [3.58, 7.39, 1.8],
      'بین گرم',
      'Hot bin',
      'سنگدانهٔ خشکِ هر بازهٔ اندازه تا لحظهٔ توزین جدا ذخیره می‌شود.',
      'Each size fraction is held separately after drying until it is weighed.',
    ),
    detail(
      [5.58, 6.23, 1.61],
      'دریچهٔ تخلیه',
      'Bin gate',
      'به فرمان سامانهٔ توزین، سهم این رده به قیف ترازو می‌ریزد.',
      'Meters the selected fraction into the aggregate weigh hopper.',
    ),
  ],
  weigh: [
    detail(
      [1.72, 6.37, -2.55],
      'سیلوی فیلر',
      'Filler silo',
      'پودر معدنی را خشک و جدا از سنگدانهٔ مرطوب نگه می‌دارد.',
      'Stores mineral powder separately from damp aggregate.',
    ),
    detail(
      [2.35, 3.11, -1.69],
      'مارپیچ',
      'Screw feeder',
      'با چرخش پرهٔ مارپیچی، پودر به ترازوی فیلر منتقل می‌شود.',
      'The screw transports powder to the filler scale.',
    ),
    detail(
      [4.72, 5.51, 0.7],
      'قیف توزین',
      'Weigh hopper',
      'حسگرهای وزن، جرم افزوده از هر بین گرم را ثبت می‌کنند.',
      'Load cells measure each addition from the hot bins.',
    ),
  ],
  binder: [
    detail(
      [9.64, 3.4, -2.15],
      'مخزن عایق',
      'Insulated tank',
      'عایق اتلاف حرارت قیر را کم می‌کند.',
      'Insulation reduces heat loss from the binder.',
    ),
    detail(
      [8.69, 0.67, -0.82],
      'پمپ قیر',
      'Binder pump',
      'قیر را از مخزن به ظرف توزین منتقل می‌کند.',
      'Moves binder to its weigh bucket.',
    ),
    detail(
      [6.43, 5.82, -0.82],
      'خط انتقال',
      'Heated line',
      'گرم نگه داشتن لوله از افزایش بیش از حد گرانروی در مسیر جلوگیری می‌کند.',
      'Heating limits excessive viscosity rise along the line.',
    ),
  ],
  mix: [
    detail(
      [3.72, 4.29, 1.65],
      'لولهٔ پاشش',
      'Spray bar',
      'قیر توزین‌شده را در عرض مخلوط‌کن پخش می‌کند.',
      'Distributes weighed binder over the dry mix.',
    ),
    detail(
      [5.13, 3.81, 2.05],
      'بازو و پارو',
      'Arms & paddles',
      'دو محور خلاف هم می‌چرخند تا دانه‌ها زیرورو و به قیر آغشته شوند.',
      'Counter-rotating shafts turn the stone to coat it with binder.',
    ),
    detail(
      [4.45, 2.85, 1.62],
      'دریچهٔ کف',
      'Bottom gate',
      'پس از اختلاط باز می‌شود و پیش از ورود بچ بعدی بسته می‌شود.',
      'Opens after mixing and closes before the next charge.',
    ),
  ],
  truck: [
    detail(
      [4.43, 2.7, 1.65],
      'دهانهٔ بارگیری',
      'Loadout gate',
      'محصول را مستقیم در اتاق بار می‌ریزد.',
      'Drops the batch straight into the truck body.',
    ),
    detail(
      [4.3, 1.46, 2.33],
      'اتاق بار',
      'Truck bed',
      'بارگیری در چند نقطه به کاهش جداشدگی درشت‌دانه و ریزدانه کمک می‌کند.',
      'Loading in several drops helps reduce segregation.',
    ),
    detail(
      [6.52, 1.67, 1.6],
      'حمل تا فینیشر',
      'Haul to paver',
      'پس از کنترل بار، آن را برای کاهش اتلاف دما می‌پوشانند.',
      'The load is checked and covered to limit heat loss en route to the paver.',
    ),
  ],
};
