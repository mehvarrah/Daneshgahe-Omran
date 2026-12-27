import { lazy, Suspense, useState } from 'react';
import type { LangMode } from '../../contracts/app';
import { designFrame, inelasticStudio } from '../../lib/chopra/chopra_ch07_response';
import { TextbookMath } from '../lesson/TextbookMath';
import { ChapterPages, ChapterTabs, useChapterTab } from './ChapterReading';
import { Checkpoint, type CheckQuestion } from './Checkpoint';
import { YieldLab } from './YieldLab';

const Multimedia = lazy(() =>
  import('./ChopraMultimediaStudio').then((m) => ({ default: m.ChopraMultimediaStudio }))
);
const parts = [
  {
    sec: '§7.1–7.2',
    titleFa: 'قاب چه چیزی را به خاطر می‌سپارد؟',
    titleEn: 'What does the frame remember?',
    intro: [
      'یک گیرهٔ کاغذ را کمی خم کن و رها کن. حالا بیشتر خم کن. بار دوم، حتی با برداشتن دستت هم بخشی از خم باقی می‌ماند. یک ستون فولادی هم می‌تواند از مرز برگشت‌پذیری، یعنی تسلیم، عبور کند.',
      'Bend a paper clip slightly and let go. Now bend it further. This time a kink remains after you release it. A steel column can also cross this threshold, called yield.',
    ],
    formula: String.raw`u_y=f_y/k,\qquad f_o=ku_o=mA`,
    note: [
      'برای مقایسه، دو قاب با جرم، میرایی و سختی اولیهٔ یکسان بساز. قاب خطی در اوج حرکت به نیروی fₒ می‌رسد. در قاب الاستوپلاستیک ایده‌آل، با رسیدن به نیروی تسلیم، تغییرشکل می‌تواند با نیروی ثابت ادامه پیدا کند. موقع برگشت، شیب دوباره k است.',
      'Compare frames with the same mass, damping and initial stiffness. The linear frame reaches a peak force fₒ. The perfectly plastic frame can keep moving at its yield force. On unloading its slope returns to k.',
    ],
    prompt: [
      'چرا روی نمودار برای یک جابه‌جایی چند نیرو می‌بینم؟',
      'Why are there several forces at one displacement?',
    ],
    solution: [
      'مسیر رفت و برگشت متفاوت است. برای یافتن نیرو باید بدانیم قاب قبلاً چقدر تغییرشکل پلاستیک داشته است. در مدل ایده‌آل، اگر از جابه‌جایی ۳۰ میلی‌متر با تغییرشکل تسلیم ۱۰ میلی‌متر باربرداری کنیم، نیرو در ۲۰ میلی‌متر صفر می‌شود.',
      'Force depends on prior plastic deformation. Unload from the positive plastic plateau at 30 mm with yield deformation 10 mm. The restoring force reaches zero at 20 mm.',
    ],
  },
  {
    sec: '§7.3–7.4',
    titleFa: 'حرکت کمتر، شکل‌پذیری بیشتر؟',
    titleEn: 'Less motion, more ductility?',
    intro: [
      'در شکل ۷٫۴٫۳، قاب نیم‌ثانیه‌ای با میرایی ۵٪ را ببین. اوج خطی ۲٫۲۵ اینچ است. با یک‌چهارم مقاومت، اوج به ۱٫۷۵ اینچ می‌رسد. برای محاسبهٔ شکل‌پذیری باید ببینی این حرکت چند برابر جابه‌جایی تسلیم است.',
      'In Fig. 7.4.3 the 0.5 s frame with 5% damping has an elastic peak of 2.25 in. With one-quarter of the strength it peaks at 1.75 in. How many times its yield deformation is that?',
    ],
    formula: String.raw`\mu=R_y\frac{u_m}{u_o}=4\frac{1.75}{2.25}\simeq 3.11`,
    note: [
      'ضریب کاهش مقاومت را انتخاب کردیم و تقاضای شکل‌پذیری را از پاسخ به دست آوردیم. ظرفیت شکل‌پذیری به مصالح و جزئیات اتصال بستگی دارد. برای قضاوت دربارهٔ قاب، این ظرفیت را با تقاضا مقایسه کن.',
      'We chose a strength reduction and measured the ductility demand. Materials and detailing determine the available capacity. Compare that capacity with the demand.',
    ],
    prompt: [
      'دو برابر کردن شتاب زمین چه ارتباطی با نصف کردن مقاومت دارد؟',
      'How is doubling ground acceleration like halving strength?',
    ],
    solution: [
      'طبق رابطهٔ ۷٫۳٫۴، در مدل ایده‌آل با جرم، سختی و میرایی ثابت و شروع از سکون، هر دو کار نسبت شتاب زمین به شتاب تسلیم را دو برابر می‌کنند. تاریخچهٔ نرمال‌شده یکسان است. جابه‌جایی واقعی به مقدار جابه‌جایی تسلیم هم بستگی دارد.',
      'In Eq. 7.3.4, for an initially stationary elastoplastic system with fixed mass, stiffness and damping, either change doubles ground acceleration relative to yield acceleration. Normalized histories agree. Physical displacements also depend on yield deformation.',
    ],
  },
  {
    sec: '§7.5–7.6',
    titleFa: 'اگر شکل‌پذیری را از اول تعیین کنیم چه؟',
    titleEn: 'What if ductility is the target?',
    intro: [
      'این بار شکل‌پذیری هدف را ۴ بگیر. با دوره و میرایی ثابت چند مقاومت را امتحان کن. بین نتایج نزدیک به هدف در مقیاس لگاریتمی درون‌یابی کن، دوباره تحلیل کن و خطا را بسنج. با تکرار همین کار برای دوره‌های دیگر، طیف شکل‌پذیری ثابت ساخته می‌شود.',
      'Target a ductility of 4. At fixed period and damping try several strengths. Interpolate between nearby results in log space, rerun and check the error. Repeat at other periods to build a constant-ductility spectrum.',
    ],
    formula: String.raw`D_y=u_y,\quad A_y=\omega_n^2D_y,\quad u_m=\mu D_y`,
    note: [
      'در بخش ۷٫۶، برای همان قاب نیم‌ثانیه‌ای و هدف ۴، از طیف ال‌سنترو مقدار ۰٫۱۷۹ برای نسبت نیروی تسلیم به وزن خوانده می‌شود. جابه‌جایی تسلیم حدود ۰٫۴۳۸ اینچ و اوج حرکت حدود ۱٫۷۵ اینچ است.',
      'For the same half-second frame and a target of 4, §7.6 reads a yield force of 0.179 times the weight from the El Centro spectrum. Yield deformation is about 0.438 in and peak motion about 1.75 in.',
    ],
    prompt: [
      'اگر دو مقاومت به یک تقاضا برسند کدام را برداریم؟',
      'What if two strengths give the same demand?',
    ],
    solution: [
      'شکل ۷٫۵٫۱ را ببین. با تغییر مقاومت ممکن است طرف غالب حرکت بام عوض شود. منحنی همیشه یکنواخت نیست. چوپرا برای طراحی از میان جواب‌ها بزرگ‌ترین مقاومت تسلیم را انتخاب می‌کند.',
      'In Fig. 7.5.1 the dominant direction of motion can switch as strength changes. The curve need not be monotonic. For design Chopra selects the largest yield strength among the solutions.',
    ],
  },
  {
    sec: '§7.7–7.8',
    titleFa: 'چرا دورهٔ قاب مهم است؟',
    titleEn: 'Why does the period matter?',
    intro: [
      'دورهٔ این فصل را از سختی اولیه می‌گیریم. در انتهای بسیار بلنددوره، جرم تقریباً ساکن می‌ماند و زمین زیر آن جابه‌جا می‌شود. در نتیجه اوج حرکت نسبی برای قاب خطی و قاب تسلیم‌شونده به هم نزدیک می‌شود.',
      'The period here uses initial stiffness. At very long periods the mass stays nearly still as the ground moves beneath it. The two frames then have similar peak relative displacements.',
    ],
    formula: String.raw`\frac{u_m}{u_o}=\frac{\mu}{R_y}\quad\Longrightarrow\quad u_m\approx u_o\;\Rightarrow\;\mu\approx R_y`,
    note: [
      'در ناحیهٔ حساس به سرعت، برای یک رکورد مشخص ممکن است هر یک از دو قاب بیشتر حرکت کند. در انتهای بسیار کوتاه‌دوره، حتی کمی کاهش مقاومت می‌تواند تقاضای شکل‌پذیری زیادی ایجاد کند. مرز ناحیه‌ها به رکورد وابسته است.',
      'In the velocity-sensitive range either frame may move more for a particular record. At very short periods a small loss of strength can create large ductility demand. Region boundaries depend on the motion.',
    ],
    prompt: [
      'می‌شود تسلیم را با یک درصد میرایی ثابت جایگزین کرد؟',
      'Can one damping ratio represent yielding?',
    ],
    solution: [
      'اثر این دو با دوره و شدت تغییرشکل فرق می‌کند. در شکل ۷٫۸٫۱ اثر افزایش میرایی در ناحیهٔ حساس به سرعت محسوس‌تر است و با بیشتر شدن تغییرشکل غیرالاستیک، سهم آن در کاهش پاسخ کمتر می‌شود.',
      'Their effects change with period and inelastic deformation. In Fig. 7.8.1 extra damping is particularly effective in the velocity-sensitive range. Its benefit decreases as inelastic deformation grows.',
    ],
  },
  {
    sec: '§7.9–7.10',
    titleFa: 'انرژی در کدام قطعه تلف می‌شود؟',
    titleEn: 'Where does the energy go?',
    intro: [
      'وقتی قاب از سکون شروع می‌کند، کار نیروی مؤثر زلزله صرف حرکت نسبی، ذخیرهٔ برگشت‌پذیر انرژی و اتلاف از راه میرایی و تسلیم می‌شود. مساحت یک حلقهٔ بستهٔ نیرو و تغییرشکل، انرژی تلف‌شده در آن چرخه است.',
      'Starting from rest, effective earthquake work goes into relative motion, recoverable strain energy, viscous dissipation and yielding. The area of a closed force–deformation loop measures the energy dissipated in that cycle.',
    ],
    formula: String.raw`E_I=E_K+E_S+E_D+E_Y`,
    note: [
      'به جای آنکه ستون بارها وارد تسلیم شود، می‌توان بخشی از اتلاف را به قطعه‌ای تعویض‌پذیر سپرد. در مهاربند کمانش‌تاب، هستهٔ فلزی تسلیم می‌شود. در میراگر اصطکاکی لغزش و در میراگر ویسکوز عبور سیال انرژی را تلف می‌کند. میراگر ویسکوالاستیک هم سختی دارد و هم اتلاف.',
      'A replaceable device can take part of this demand off a column. A buckling-restrained brace yields its steel core. A friction damper slips, a viscous damper moves fluid, and a viscoelastic device combines stiffness and dissipation.',
    ],
    prompt: [
      'اگر زلزله یکی باشد، انرژی ورودی به دو قاب هم برابر است؟',
      'Does the same earthquake supply the same energy?',
    ],
    solution: [
      'کار به مسیر حرکت بستگی دارد. در شکل ۷٫۹٫۱ قاب‌ها دوره و میرایی اولیهٔ یکسان دارند، اما به دلیل اختلاف سرعت نسبی، انرژی دریافتی آن‌ها متفاوت است.',
      'Work depends on the motion. In Fig. 7.9.1 the frames share period and damping, yet different relative velocities lead to different input energies.',
    ],
  },
  {
    sec: '§7.11–7.13',
    titleFa: 'از طیف به تصمیم طراحی',
    titleEn: 'From spectra to design choices',
    intro: [
      'برای قاب جدید، از شکل‌پذیری مجاز شروع کن و نیروی تسلیم لازم را پیدا کن. برای قاب موجود، مقاومت را از مشخصات سازه بگیر و تقاضای تغییرشکل را تخمین بزن. در برگهٔ مثال هر دو مسیر را روی یک قاب امتحان کن.',
      'Design a new frame by starting with allowable ductility and finding the required strength. For an existing frame, use its known strength to estimate deformation demand. Try both routes in Examples.',
    ],
    formula: String.raw`f_y=\frac{A_y}{g}W,\quad u_m=\mu A_y\left(\frac{T_n}{2\pi}\right)^2`,
    note: [
      'در طراحی بر پایهٔ تغییرمکان، از حد حرکت قابل‌قبول شروع می‌کنیم. برای پایهٔ پل با یک مفصل پلاستیک، سهم پلاستیک حرکت رأس تقریباً ارتفاع ضرب در دوران پلاستیک است. با انتخاب مقطع، سختی و تغییرشکل تسلیم را دوباره حساب می‌کنیم.',
      'Displacement-based design starts from acceptable movement. For a pier with a single plastic hinge, the plastic part of top displacement is approximately height times plastic rotation. Recheck stiffness and yield deformation after sizing the section.',
    ],
    prompt: [
      'چرا طیف طرح با طیف یک زلزله دقیقاً منطبق نمی‌شود؟',
      'Why do design and response spectra differ?',
    ],
    solution: [
      'طیف پاسخ از یک رکورد می‌آید. در روش بخش ۷٫۱۱، طیف طرح الاستیک را با یک رابطهٔ هموار برای کاهش مقاومت اصلاح می‌کنیم. این تقریب بخشی از فراز و فرود رکورد را حذف می‌کند. شکل‌های ۷٫۱۳٫۱ و ۷٫۱۳٫۲ را با هم مقایسه کن.',
      'A response spectrum belongs to one record. Section 7.11 applies a smooth strength-reduction model to an elastic design spectrum. That approximation loses some of the record-specific variation. Compare Figs. 7.13.1 and 7.13.2.',
    ],
  },
];

function Equation({ expr }: { expr: string }) {
  return (
    <div dir="ltr" className="bg-[#007aff]/5 dark:bg-white/5 px-2 py-3 rounded-xl overflow-x-auto">
      <TextbookMath expr={expr} />
    </div>
  );
}

function Formulas({ fa }: { fa: boolean }) {
  return (
    <section className="lg-card rounded-3xl p-4 sm:p-6 space-y-4">
      <h2 className="text-xl font-black">
        {fa ? 'از تعریف تا تقریب طراحی' : 'Definitions and design approximations'}
      </h2>
      {[
        [
          'مقاومت نرمال‌شده و ضریب کاهش',
          'Normalized yield strength and reduction',
          String.raw`\bar f_y=\frac{f_y}{f_o}=\frac{u_y}{u_o}=\frac{1}{R_y}`,
        ],
        ['تقاضای شکل‌پذیری', 'Ductility demand', String.raw`\mu=\max_t|u(t)|/u_y`],
        [
          'حرکت نسبی با نیروی وابسته به مسیر',
          'Relative motion with path-dependent force',
          String.raw`m\ddot u+c\dot u+f_S=-m\ddot u_g`,
        ],
        [
          'طیف شکل‌پذیری ثابت',
          'Constant-ductility spectrum',
          String.raw`A_y=\omega_n V_y=\omega_n^2 D_y=f_y/m`,
        ],
        [
          'کار نیروی مؤثر و سرعت نسبی',
          'Effective work and relative velocity',
          String.raw`E_I=-\int_0^t m\ddot u_g\,\dot u\,dt`,
        ],
        [
          'تقریب بخش ۷٫۱۱ در شاخه‌های اصلی طیف طرح',
          'Main design branches in §7.11',
          String.raw`R_y\approx \begin{cases}1 & T_n<T_a\\ \sqrt{2\mu-1}&T_b\le T_n\le T'_c\\ \mu & T_n\ge T_c\end{cases}`,
        ],
      ].map(([f, e, formula]) => (
        <div key={e} className="space-y-2">
          <h3 className="font-bold">{fa ? f : e}</h3>
          <Equation expr={formula} />
        </div>
      ))}
      <p>
        {fa
          ? 'بین شاخه‌ها روی نمودار دو‌لگاریتمی خط بکش. محل برخورد شاخه‌های شتاب و سرعت بعد از کاهش مقاومت به دورهٔ کوتاه‌تری می‌رود.'
          : 'Join adjacent branches on log–log axes. After reduction, the acceleration and velocity plateaus meet at a shorter period.'}
      </p>
      <Equation expr={String.raw`T'_c=T_c\,\frac{\sqrt{2\mu-1}}{\mu}`} />
      <p>
        {fa
          ? 'اصطلاح «انرژی برابر» به برابر گرفتن مساحت زیر دو منحنی بارگذاری یک‌طرفه اشاره دارد. در زلزله، انرژی ورودی به دو سازه می‌تواند متفاوت باشد.'
          : '“Equal energy” refers to matching areas under monotonic loading curves. Earthquake input energies can differ.'}
      </p>
    </section>
  );
}

function FrameExample({ fa }: { fa: boolean }) {
  const [target, setTarget] = useState(4);
  const inverse = target === 0;
  const r = designFrame(inverse ? { fyOverW: 0.512 } : { mu: target });
  const t = (f: string, e: string) => (fa ? f : e);
  return (
    <section className="lg-card rounded-3xl p-4 sm:p-6 space-y-4" data-testid="ch07-example">
      <h2 className="text-xl font-black">{t('یک قاب، دو سؤال', 'One frame, two questions')}</h2>
      <p>
        {t(
          'مثال‌های ۷٫۱ و ۷٫۲ را کنار هم حل کن. قاب یک‌طبقه با دورهٔ ۰٫۲۵ ثانیه و میرایی ۵٪ روی شاخهٔ شتاب ثابت قرار دارد. شتاب اوج زمین ۰٫۵g است.',
          'Work through Examples 7.1 and 7.2. The 0.25 s single-storey frame has 5% damping and lies on the acceleration plateau. PGA is 0.5g.'
        )}
      </p>
      <Equation expr={String.raw`A/g=2.71\times 0.5=1.355`} />
      <div
        role="group"
        aria-label={t('هدف طراحی', 'Design goal')}
        className="grid grid-cols-2 sm:grid-cols-4 p-1 gap-1 bg-[#005bb0]/7 dark:bg-white/10 rounded-2xl"
      >
        {[1, 4, 8, 0].map((n) => (
          <button
            type="button"
            className="min-h-12 cursor-pointer rounded-xl font-bold aria-pressed:bg-[#0062cb] aria-pressed:text-white"
            aria-pressed={target === n}
            onClick={() => setTarget(n)}
            key={n}
          >
            {n ? <bdi dir="ltr">μ = {n}</bdi> : t('قاب موجود', 'Existing')}
          </button>
        ))}
      </div>
      <p>
        {inverse
          ? t(
              'مقاومت تسلیم قاب موجود ۰٫۵۱۲ برابر وزن آن است. این قاب به چه شکل‌پذیری نیاز دارد؟',
              'The existing frame yields at 0.512 times its weight. What ductility does it need?'
            )
          : t(
              'برای این شکل‌پذیری چه سهمی از وزن قاب را به‌عنوان نیروی جانبی در نظر بگیریم؟',
              'What fraction of the frame weight is needed as lateral yield strength?'
            )}
      </p>
      <Equation
        expr={
          inverse
            ? String.raw`R_y=\frac{1.355}{0.512}\simeq 2.646`
            : String.raw`R_y=\sqrt{2\mu-1}\simeq ${r.Ry.toFixed(3)}`
        }
      />
      <Equation
        expr={
          inverse
            ? String.raw`\mu=\frac{1+R_y^2}{2}\simeq ${r.mu.toFixed(2)}`
            : String.raw`\frac{f_y}{W}=\frac{1.355}{R_y}\simeq ${r.fyOverW.toFixed(3)}`
        }
      />
      <div aria-live="polite" className="rounded-2xl p-4 bg-[#09345d] text-white space-y-2">
        {[
          [t('نیروی تسلیم', 'Yield strength'), r.fyOverW.toFixed(3) + ' W', r.fyOverW / 1.355, 'bg-sky-300'],
          [
            t('اوج تغییرشکل', 'Peak deformation'),
            (r.umIn * 25.4).toFixed(1) + ' mm',
            r.umIn / designFrame({ mu: 8 }).umIn,
            'bg-amber-300',
          ],
        ].map(([label, val, fraction, color]) => (
          <div key={label} className="pb-2">
            <div className="flex items-center justify-between gap-1 flex-wrap">
              <span>{label}</span>
              <bdi dir="ltr" className="font-bold">
                {val}
              </bdi>
            </div>
            <div className="h-2 rounded-full bg-white/15" aria-hidden="true">
              <div
                className={'h-full rounded-full ' + color}
                style={{ width: 100 * Number(fraction) + '%' }}
              />
            </div>
          </div>
        ))}
        <p className="text-sm text-sky-100">
          {t(
            'مقیاس هر نوار، بیشترین مقدار همان کمیت در سه طرح است.',
            'Each bar uses the largest value of its own quantity across the three designs.'
          )}
        </p>
      </div>
      <p>
        {t(
          'عددها را با جدول مثال ۷٫۱ مقایسه کن. برای هماهنگی با کتاب، شتاب گرانش را ۳۸۶ اینچ بر مجذور ثانیه گرفته‌ایم.',
          'Compare with Example 7.1. The calculation uses the book’s gravity of 386 in/s².'
        )}
      </p>
      <Equation expr={String.raw`u_m=\mu u_y\simeq ${r.umIn.toFixed(3)}\;\mathrm{in}`} />
      <details className="border-t uni-divider">
        <summary className="cursor-pointer font-bold min-h-11 pt-3">
          {t('مثال ۷٫۳ · چرا طراحی پایهٔ پل تکرار می‌شود؟', 'Example 7.3 · Why iterate on a bridge pier?')}
        </summary>
        <p className="pt-3">
          {t(
            'برای پایه‌ای به ارتفاع ۳۶۰ اینچ، دوران پلاستیک مجاز ۰٫۰۲ رادیان است. با فرض اولیهٔ ۱٫۸ اینچ برای تغییرشکل تسلیم، حرکت هدف را پیدا کن.',
            'The 360 in pier permits 0.02 rad of plastic rotation. Start with an assumed yield deformation of 1.8 in and find the target motion.'
          )}
        </p>
        <Equation expr={String.raw`u_m=1.8+360(0.02)=9\;\mathrm{in}`} />
        <p>
          {t(
            'طیف برای شکل‌پذیری ۵، دورهٔ ۱٫۰۲۴ ثانیه می‌دهد. با سختی گرد‌شدهٔ گام اول، نیروی تسلیم لازم را حساب کن. مقطع انتخابی در دور اول، تغییرشکل تسلیم ۳٫۳۱ اینچ می‌دهد و پس از چهار دور به ۳٫۱۸ اینچ می‌رسیم.',
            'For ductility 5 the spectrum gives 1.024 s. Compute the required strength from the rounded first stiffness estimate. The selected section gives a new yield displacement of 3.31 in. After four passes it settles at 3.18 in.'
          )}
        </p>
        <Equation expr={String.raw`f_y=164.9(1.8)=296.82\;\mathrm{kip}`} />
        <p>
          {t(
            'عدد سطر اول جدول E7.3 در نسخهٔ متنی با این ضرب سازگار نیست. اینجا از رابطهٔ ۷٫۱۲٫۷ و اعداد گرد‌شدهٔ حل استفاده کرده‌ایم.',
            'The first row of Table E7.3 in the text copy disagrees with this product. This calculation uses Eq. 7.12.7 and the rounded inputs from the solution.'
          )}
        </p>
      </details>
    </section>
  );
}

const checks: CheckQuestion[] = [
  {
    question: [
      'در قاب ایده‌آل با ضریب کاهش ۴، اگر اوج حرکت ۷۵٪ اوج خطی باشد، تقاضای شکل‌پذیری چقدر است؟',
      'With a reduction factor of 4 and a peak 75% of the elastic peak, what is the ductility demand?',
    ],
    options: [
      ['۰٫۷۵', '۳', '۴'],
      ['0.75', '3', '4'],
    ],
    answer: 1,
    feedback: [
      [
        'این نسبت دو اوج است. آن را در ضریب کاهش ضرب کن.',
        'That is the peak ratio. Multiply by the reduction factor.',
      ],
      ['درست است. سه‌چهارم ضرب در چهار می‌شود سه.', 'Correct. Three quarters times four gives three.'],
      [
        'چهار ضریب کاهش است. دو اوج در این سؤال برابر نیستند.',
        'Four is the reduction factor. Here the peaks differ.',
      ],
    ],
  },
  {
    question: [
      'در باربرداری از شاخهٔ پلاستیک مدل ایده‌آل، شیب اولیهٔ برگشت چیست؟',
      'What is the initial unloading slope from the ideal plastic plateau?',
    ],
    options: [
      ['k', '۰', 'k/۲'],
      ['k', '0', 'k/2'],
    ],
    answer: 0,
    feedback: [
      ['درست است. قاب با سختی الاستیک خود برمی‌گردد.', 'Correct. Unloading follows the elastic stiffness.'],
      ['صفر شیب مسیر ادامهٔ تسلیم است.', 'Zero is the slope during continuing yield.'],
      [
        'برای نصف شدن سختی به مدل دیگری نیاز داریم.',
        'Halving the stiffness would require a different model.',
      ],
    ],
  },
  {
    question: [
      'در طیف شکل‌پذیری ثابت، اگر تغییرشکل تسلیم ۱۲ میلی‌متر و شکل‌پذیری ۴ باشد، اوج حرکت چند میلی‌متر است؟',
      'A constant-ductility spectrum gives 12 mm yield deformation for ductility 4. What is the peak in mm?',
    ],
    options: [
      ['۳', '۱۲', '۴۸'],
      ['3', '12', '48'],
    ],
    answer: 2,
    feedback: [
      ['برای بازیابی اوج، در شکل‌پذیری ضرب کن.', 'Multiply by ductility to recover the peak.'],
      ['دوازده نقطهٔ شروع تسلیم است.', 'Twelve is where yield starts.'],
      ['درست است. چهار برابر دوازده، برابر ۴۸ میلی‌متر است.', 'Correct. Four times twelve gives 48 mm.'],
    ],
  },
];

export default function ChopraCh07TextbookStudio({ langMode }: { langMode: LangMode }) {
  const fa = langMode !== 'en';
  const lang = fa ? 0 : 1;
  const { activeTab, select } = useChapterTab();
  return (
    <section
      className="chopra-studio space-y-3 text-base leading-8"
      dir={fa ? 'rtl' : 'ltr'}
      data-testid="chopra-ch07-studio"
    >
      <ChapterTabs chapter={7} fa={fa} active={activeTab} select={select} />
      {activeTab === 'textbook' && (
        <ChapterPages chapter={7} fa={fa} parts={parts} intro={<YieldLab fa={fa} />}>
          {parts.map((p) => (
            <article key={p.sec} className="lg-card rounded-3xl p-4 sm:p-6 space-y-4">
              <h2 className="chopra-print-heading text-lg font-bold">
                <bdi>{p.sec}</bdi> {fa ? p.titleFa : p.titleEn}
              </h2>
              <p>{p.intro[lang]}</p>
              <Equation expr={p.formula} />
              <p>{p.note[lang]}</p>
              <details className="border-t uni-divider pt-2">
                <summary className="cursor-pointer min-h-11 py-2 font-bold text-[#005abb] dark:text-sky-300">
                  {p.prompt[lang]}
                </summary>
                <p>{p.solution[lang]}</p>
              </details>
            </article>
          ))}
        </ChapterPages>
      )}
      {activeTab === 'animations' && (
        <Suspense fallback={<div className="h-72 lg-card rounded-3xl animate-pulse" />}>
          <Multimedia recordStudio={inelasticStudio} lessonId="f7_ch07" langMode={langMode} />
        </Suspense>
      )}
      {activeTab === 'diagrams_tables' && <Formulas fa={fa} />}
      {activeTab === 'seismic_clinic' && <FrameExample fa={fa} />}
      {activeTab === 'synthesis' && <Checkpoint checks={checks} fa={fa} />}
    </section>
  );
}
