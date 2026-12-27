import { lazy, Suspense, useState } from 'react';
import type { LangMode } from '../../contracts/app';
import { corners, tankPeriods, tankResponse } from '../../lib/chopra/chopra_ch06_spectrum';
import { createRecordStudio } from '../../lib/chopra/chopra_ch06_studio';
import { TextbookMath } from '../lesson/TextbookMath';
import { ChapterPages, ChapterTabs, useChapterTab } from './ChapterReading';
import { Checkpoint, type CheckQuestion } from './Checkpoint';
import { SpectrumLab } from './SpectrumLab';

const Multimedia = lazy(() =>
  import('./ChopraMultimediaStudio').then((m) => ({ default: m.ChopraMultimediaStudio }))
);
const parts = [
  {
    sec: '§6.1–6.2',
    titleFa: 'زلزله از کجا وارد معادله می‌شود؟',
    titleEn: 'How does an earthquake enter the equation?',
    intro: [
      'پای یک قاب را روی میز لرزه ببند. میز به راست حرکت می‌کند و جرم بام به‌دلیل لَختی عقب می‌ماند. آنچه ستون را خم می‌کند اختلاف حرکت بام و پایه است. این اختلاف را با u نشان می‌دهیم.',
      'Bolt a frame to a shake table. As the table moves right, inertia makes the roof lag behind. The difference between roof and base motion bends the columns. Call this relative displacement u.',
    ],
    formula: String.raw`m\ddot u+c\dot u+ku=-m\ddot u_g`,
    note: [
      'جهت مثبت را به راست بگیر. اگر قاب از سکون شروع کند و پایه ناگهان به راست شتاب بگیرد، شتاب نسبی بام در همان لحظه به چپ است. علامت منفی سمت راست معادله همین را می‌گوید.',
      'Take right as positive. If the base accelerates to the right from rest, the initial relative acceleration is to the left. This is the minus sign on the right.',
    ],
    prompt: [
      'آیا دو برابر شدن جرم همیشه پاسخ را دو برابر می‌کند؟',
      'Does doubling mass always double the motion?',
    ],
    solution: [
      'اگر جرم، سختی و ضریب میرایی را با هم دو برابر کنیم، با تقسیم معادله بر جرم، همان معادلهٔ قبلی به دست می‌آید. با تحریک و شرایط اولیهٔ یکسان، حرکت نسبی ثابت می‌ماند و نیروی فنر دو برابر می‌شود.',
      'Double mass, stiffness and the damping coefficient together. Dividing by mass recovers the original equation. For the same excitation and initial conditions the motion is unchanged, while the spring force doubles.',
    ],
  },
  {
    sec: '§6.3–6.4',
    titleFa: 'برای ستون و تجهیزات بام چه چیزی را بسنجیم؟',
    titleEn: 'What matters to columns and rooftop equipment?',
    intro: [
      'برای خم‌شدن ستون به جابه‌جایی نسبی بام نیاز داریم. برای نیروی لَختی یک دستگاه صلب و محکم متصل به بام، شتاب مطلق بام را می‌خواهیم. حرکت مطلق از جمع حرکت زمین و حرکت نسبی در همان لحظه به دست می‌آید.',
      'Column bending depends on roof displacement relative to the base. The inertia force on a rigidly attached appliance depends on absolute roof acceleration. Combine ground and relative motion at the same instant.',
    ],
    formula: String.raw`\ddot u^{t}(t)=\ddot u_g(t)+\ddot u(t)`,
    note: [
      'اگر در یک لحظه شتاب زمین ۰٫۳g به راست و شتاب نسبی بام ۰٫۲g به چپ باشد، شتاب مطلق بام ۰٫۱g به راست است. جهت و زمان را نگه دار.',
      'At one instant the ground accelerates 0.3g right and the roof accelerates 0.2g left relative to it. Absolute acceleration is 0.1g right. Keep the signs and the time stamp.',
    ],
    prompt: ['می‌شود دو بیشینه را با هم جمع کرد؟', 'Can we simply add the two peaks?'],
    solution: [
      'ممکن است دو قله در زمان‌های متفاوت یا در جهت‌های مخالف رخ بدهند. اول نمونه‌های هم‌زمان را جمع کن و بعد بیشترین قدر مطلق را پیدا کن.',
      'Peaks may occur at different times or in opposite directions. Add simultaneous samples first, then take the largest magnitude.',
    ],
  },
  {
    sec: '§6.5–6.6',
    titleFa: 'از هزاران نمونه تا یک نقطه روی طیف',
    titleEn: 'From thousands of samples to one point',
    intro: [
      'در آزمایش بخش اول، میرایی را روی ۵٪ بگذار و دورهٔ نیم‌ثانیه را انتخاب کن. در تاریخچه، بام در زمان ۲٫۳۵۴ ثانیه حدود ۵۷٫۱ میلی‌متر به سمت منفی می‌رود. برای طیف فقط اندازهٔ این قله را نگه دار.',
      'Set damping to 5% and period to 0.5 s in the first experiment. At 2.354 s the roof moves about 57.1 mm in the negative direction. For the spectrum keep just the magnitude.',
    ],
    formula: String.raw`D(T_n,\zeta)=\max_t |u(t)|`,
    note: [
      'برای قاب بعدی همین کار را با همان زلزله و میرایی تکرار کن. محور افقی تاریخچه، زمان سپری‌شده است. محور افقی طیف، دورهٔ طبیعی قاب‌هاست. یک نقطهٔ طیف زمان وقوع قله را به ما نمی‌گوید.',
      'Repeat for the next frame with the same input and damping. History uses elapsed time. The spectrum uses natural period. A spectrum ordinate does not retain the time of its peak.',
    ],
    prompt: [
      'پس چرا با افزایش دوره، تغییرشکل بیشتر و شبه‌شتاب کمتر شد؟',
      'How can displacement rise while pseudo-acceleration falls?',
    ],
    solution: [
      'از نیم به یک ثانیه، تغییرشکل تقریباً دو برابر و مجذور فرکانس زاویه‌ای یک‌چهارم می‌شود. حاصل‌ضرب این دو، یعنی شبه‌شتاب، از حدود ۰٫۹۱۹g به ۰٫۴۵۵g می‌رسد. این مقایسه مخصوص همین دو قاب و همین قطعه از رکورد است.',
      'From 0.5 to 1 s the deformation nearly doubles but squared circular frequency falls to one quarter. Their product drops from about 0.919g to 0.455g for these two frames and this record excerpt.',
    ],
  },
  {
    sec: '§6.7–6.8',
    titleFa: 'از حرکت بام تا برش پایه',
    titleEn: 'From roof movement to base shear',
    intro: [
      'در قاب یک‌طبقهٔ خطی با جرم متمرکز، بیشینهٔ نیروی بازگردانندهٔ ستون‌ها برابر سختی جانبی ضرب در بیشینهٔ تغییرشکل است. همین نتیجه را می‌توان از شبه‌شتاب و وزن به دست آورد.',
      'For a linear single-storey frame with lumped mass, peak elastic restoring force is lateral stiffness times peak deformation. Pseudo-acceleration and weight give the same result.',
    ],
    formula: String.raw`V_{b,0}=kD=mA=W\frac{A}{g}`,
    note: [
      'در طیف هموار، معمولاً در دوره‌های کوتاه شتاب، در دوره‌های میانی شبه‌سرعت و در دوره‌های بلند تغییرمکان تقریباً ثابت است. مرز این نواحی به طیف انتخابی بستگی دارد. در زبانهٔ مثال، دورهٔ برج را تغییر بده.',
      'On an idealised smooth spectrum, acceleration, pseudo-velocity and displacement are approximately constant in the short, intermediate and long period bands respectively. Boundaries depend on the spectrum. Try the tank example.',
    ],
    prompt: [
      'اگر وزن ۱۰۰۰ کیلونیوتن و شبه‌شتاب ۰٫۴g باشد چه می‌شود؟',
      'What if the weight is 1,000 kN and pseudo-acceleration is 0.4g?',
    ],
    solution: [
      'نسبت شبه‌شتاب به شتاب گرانش برابر ۰٫۴ است. برش الاستیک ۴۰۰ کیلونیوتن می‌شود. وقتی از وزن استفاده می‌کنی، ضرب دوباره در ۹٫۸۱ خطاست.',
      'The ratio A/g is 0.4. Elastic base shear is 400 kN. Multiplying by 9.81 again would double-count gravity.',
    ],
  },
  {
    sec: '§6.9–6.11',
    titleFa: 'کدام طیف برای طراحی مناسب است؟',
    titleEn: 'Which spectrum should guide design?',
    intro: [
      'فرض کن دورهٔ ساختمان درست در یکی از فرورفتگی‌های طیف ال‌سنترو افتاده است. تغییر جزئی سختی یا زلزله‌ای دیگر ممکن است این مزیت ظاهری را از بین ببرد. برای طراحی، طیف متناسب با خطر محل، خاک، میرایی و ضوابط پروژه را انتخاب می‌کنیم.',
      'Imagine a building period in a trough of the El Centro spectrum. A small stiffness change or another record could erase this apparent benefit. Design uses a spectrum for the site hazard, soil, damping and governing provisions.',
    ],
    formula: String.raw`T_c=2\pi\frac{V_c}{A_c},\quad T_d=2\pi\frac{D_c}{V_c}`,
    note: [
      'در روش آموزشی نیومارک–هال، سطوح شتاب، سرعت و تغییرمکان را از اوج‌های حرکت زمین و ضرایب بزرگ‌نمایی می‌سازیم. محل تقاطع شاخه‌ها دو دورهٔ گوشه را می‌دهد. شتاب را بر حسب متر بر مجذور ثانیه وارد کن.',
      'For the instructional Newmark–Hall construction, magnify ground motion peaks to obtain acceleration, velocity and displacement levels. Their intersections give the two corner periods. Use acceleration in m/s².',
    ],
    prompt: [
      'آیا طیف طرح باید از همهٔ قله‌های هر رکورد بالاتر باشد؟',
      'Must a design spectrum exceed every record peak?',
    ],
    solution: [
      'خیر. حتی طیف آماری صدک ۸۴٫۱ در هر دوره می‌تواند از پاسخ بعضی رکوردها کمتر باشد. برای پروژهٔ واقعی، طیف و روش تحلیل مقرر در ضوابط حاکم را بررسی کن.',
      'No. Even a pointwise 84.1st percentile spectrum may fall below individual records. Use the spectrum and analysis procedure required by the applicable provisions.',
    ],
  },
  {
    sec: '§6.12',
    titleFa: 'فرق شبه‌شتاب با شتاب واقعی بام چیست؟',
    titleEn: 'Pseudo-acceleration or actual roof acceleration?',
    intro: [
      'شبه‌شتاب از بیشینهٔ تغییرشکل ساخته می‌شود. شتاب مطلق بام در هر لحظه به تغییرشکل و سرعت نسبی همان لحظه بستگی دارد. وقتی میرایی داریم، هر دو جمله را باید حساب کنیم.',
      'Pseudo-acceleration comes from peak deformation. Absolute roof acceleration depends on simultaneous relative displacement and velocity. With damping both terms matter.',
    ],
    formula: String.raw`\ddot u^t=-\omega_n^2 u-2\zeta\omega_n\dot u`,
    note: [
      'در قاب نیم‌ثانیه‌ای با میرایی ۱۰٪، از آزمایش بخش اول به «این نقطه چطور محاسبه شد؟» برو. شبه‌شتاب حدود ۰٫۷۰۲g و اوج شتاب مطلق حدود ۰٫۷۱۹g است.',
      'At 0.5 s and 10% damping, open the calculation details in the first experiment. Pseudo-acceleration is about 0.702g and peak absolute acceleration about 0.719g.',
    ],
    prompt: ['اگر میرایی صفر باشد چه؟', 'What changes at zero damping?'],
    solution: [
      'جملهٔ سرعت حذف می‌شود. با گرفتن بیشینهٔ قدر مطلق، اوج شتاب مطلق و شبه‌شتاب دقیقاً برابر می‌شوند. از این رابطه نمی‌توان نتیجه گرفت که شبه‌سرعت هم همیشه برابر بیشینهٔ سرعت نسبی است.',
      'The velocity term vanishes. Taking the maximum magnitude gives exact equality of peak absolute acceleration and pseudo-acceleration. This does not imply equality of pseudo-velocity and peak relative speed.',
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
        {fa ? 'از یک نقطهٔ طیف چه می‌خوانیم؟' : 'Reading a spectrum ordinate'}
      </h2>
      {[
        ['دوره به فرکانس زاویه‌ای', 'Period to angular frequency', String.raw`\omega_n=2\pi/T_n`],
        [
          'تغییرشکل به شبه‌سرعت و شبه‌شتاب',
          'Deformation to pseudo-spectra',
          String.raw`V=\omega_n D,\quad A=\omega_n V`,
        ],
        ['شبه‌شتاب به تغییرشکل', 'Pseudo-acceleration to deformation', String.raw`D=A(T_n/2\pi)^2`],
        [
          'نیرو و لنگر در تراز پایه',
          'Force and moment at the base',
          String.raw`V_{b,0}=W(A/g),\quad M_{b,0}=hV_{b,0}`,
        ],
      ].map(([f, e, formula]) => (
        <div key={formula} className="space-y-2">
          <h3 className="font-bold">{fa ? f : e}</h3>
          <Equation expr={formula} />
        </div>
      ))}
      <p>
        {fa
          ? 'در نمودار سه‌گانه، دوره و شبه‌سرعت را روی محورهای لگاریتمی بخوان. خطوط مورب با شیب مثبت یک، تغییرشکل ثابت و با شیب منفی یک، شبه‌شتاب ثابت را نشان می‌دهند.'
          : 'On a log–log tripartite plot of pseudo-velocity against period, slope +1 indicates constant deformation and slope −1 constant pseudo-acceleration.'}
      </p>
      <p>
        {fa
          ? 'اگر مقدار طیف ۰٫۷۵g باشد، برای محاسبهٔ تغییرشکل از ۷٫۳۶ متر بر مجذور ثانیه استفاده کن. برای محاسبهٔ برش از روی وزن، ضریب ۰٫۷۵ کافی است.'
          : 'For 0.75g use 7.36 m/s² to compute deformation. For base shear from weight use the ratio 0.75.'}
      </p>
    </section>
  );
}

function TankExample({ fa }: { fa: boolean }) {
  const [period, choose] = useState<(typeof tankPeriods)[number]>(0.8);
  const tank = tankResponse(period);
  const text = (f: string, e: string) => (fa ? f : e);
  const [band, equation] = {
    acceleration: [text('شتاب ثابت', 'Constant acceleration'), 'A=2.12(0.40g)'],
    velocity: [
      text('شبه‌سرعت ثابت', 'Constant pseudo-velocity'),
      String.raw`A=\omega_n (0.792\,\mathrm{m/s})`,
    ],
    displacement: [
      text('تغییرمکان ثابت', 'Constant displacement'),
      String.raw`A=\omega_n^2 (0.5004\,\mathrm{m})`,
    ],
  }[tank.band];
  return (
    <section data-testid="ch06-tank" className="lg-card p-4 sm:p-6 rounded-3xl space-y-3">
      <h2 className="text-xl font-black">
        {text('برش پایهٔ برج آب چقدر است؟', 'How much base shear does the tank develop?')}
      </h2>
      <p>
        {text(
          'مخزن ۱۵۰ تنی در ارتفاع ۱۲ متری قرار دارد. پاسخ را با طیف میانهٔ نیومارک–هال و میرایی ۵٪ حساب کن.',
          'A 150 t tank stands 12 m high. Use the median Newmark–Hall spectrum at 5% damping.'
        )}
      </p>
      <details>
        <summary className="font-semibold text-[#005abb] dark:text-sky-300 min-h-11 cursor-pointer py-2">
          {text('داده‌های ساختگاه و دوره‌های گوشه', 'Site inputs and corner periods')}
        </summary>
        <p>
          {text(
            'وزن مخزن ۱۴۷۱٫۵ کیلونیوتن است. با ضرایب گرد شدهٔ مثال سه شاخهٔ اصلی طیف را می‌سازیم.',
            'The tank weighs 1,471.5 kN. Use the rounded example factors for the three main branches.'
          )}
        </p>
        <div className="space-y-2 tabular-nums py-3 text-center" dir="ltr">
          <div>
            A<sub>c</sub> = 2.12 × 0.40g = 0.848g
          </div>
          <div>
            V<sub>c</sub> = 1.65 × 0.48 = 0.792 m/s
          </div>
          <div>
            D<sub>c</sub> = 1.39 × 0.36 = 0.5004 m
          </div>
        </div>
        <Equation expr={parts[4].formula} />
      </details>
      <div dir="ltr" className="flex flex-wrap justify-around gap-1 tabular-nums font-semibold">
        <span>
          T<sub>c</sub> = {corners.tc.toFixed(3)} s
        </span>
        <span>
          T<sub>d</sub> = {corners.td.toFixed(2)} s
        </span>
      </div>
      <div className="space-y-2">
        <h3 className="font-bold">{text('دورهٔ برج را انتخاب کن', 'Choose the tank period')}</h3>
        <div dir="ltr" className="grid grid-cols-4 p-1 gap-1 rounded-2xl bg-[#005bb0]/7 dark:bg-white/10">
          {tankPeriods.map((t) => (
            <button
              type="button"
              key={t}
              aria-pressed={period === t}
              className="cursor-pointer rounded-xl min-h-11 text-sm font-bold aria-pressed:bg-[#0062cb] aria-pressed:text-white"
              onClick={() => choose(t)}
            >
              {t} s
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-3" aria-live="polite">
        <div className="text-center font-bold">{band}</div>
        <Equation expr={equation} />
        <div className="bg-[#092746] text-sky-50 rounded-2xl p-4 grid grid-cols-2 gap-4">
          {[
            [text('شبه‌شتاب', 'Pseudo A'), tank.pseudoG.toFixed(3) + ' g'],
            [text('جابه‌جایی', 'Displacement'), tank.displacementMm.toFixed(1) + ' mm'],
            [text('برش پایه', 'Base shear'), tank.shearKN.toFixed(1) + ' kN'],
            [text('لنگر پایه', 'Moment'), tank.momentKNm.toFixed(0) + ' kN·m'],
          ].map(([label, value]) => (
            <div key={label} className="space-y-1">
              <div className="text-sm">{label}</div>
              <bdi dir="ltr" className="font-bold tabular-nums text-cyan-200">
                {value}
              </bdi>
            </div>
          ))}
        </div>
      </div>
      <details>
        <summary className="cursor-pointer min-h-11 py-2 font-bold">
          {text('گام‌های حل برای همین دوره', 'Steps for this period')}
        </summary>
        <ol className="space-y-3 list-decimal ps-5">
          <li>
            {text(
              'فرکانس زاویه‌ای از تقسیم دو پی بر دوره به دست می‌آید.',
              'Divide two pi by the period to obtain angular frequency.'
            )}{' '}
            <bdi dir="ltr">{tank.omega.toFixed(3)} rad/s</bdi>
          </li>
          <li>
            {text(
              'با رابطهٔ شاخهٔ انتخاب‌شده، شبه‌شتاب را در واحد SI حساب کن.',
              'Use the selected branch to compute acceleration in SI units.'
            )}{' '}
            <bdi dir="ltr">{(tank.shearKN / 150).toFixed(3)} m/s²</bdi>
          </li>
          <li>
            {text(
              'برای تغییرشکل، شبه‌شتاب را بر مجذور فرکانس زاویه‌ای تقسیم کن. برای برش، آن را در جرم ۱۵۰ تنی و برای لنگر، برش را در ارتفاع ۱۲ متری ضرب کن.',
              'Divide by squared angular frequency for deformation. Multiply acceleration by the 150 t mass for shear, then multiply shear by 12 m for moment.'
            )}
          </li>
        </ol>
      </details>
      <p className="border-s-[3px] border-sky-400 ps-3">
        {text(
          'دوره را از ۰٫۸ به ۲ ثانیه تغییر بده. هر دو نقطه روی شاخهٔ شبه‌سرعت ثابت‌اند. برش کمتر می‌شود، اما فضای بیشتری برای حرکت مخزن لازم داری.',
          'Switch from 0.8 to 2 s. Both points lie on the constant pseudo-velocity branch. Shear drops while the clearance needed for tank movement increases.'
        )}
      </p>
    </section>
  );
}

const checks: CheckQuestion[] = [
  {
    question: [
      'نقطه‌ای در دورهٔ ۰٫۵ ثانیه روی طیف جابه‌جایی، ۵۷ میلی‌متر است. کدام کمیت را از این نقطه می‌خوانی؟',
      'At a period of 0.5 s the displacement spectrum reads 57 mm. What does that point tell you?',
    ],
    options: [
      ['زمان قله', 'اوج نسبی', 'حرکت زمین'],
      ['Peak time', 'Peak drift', 'Ground motion'],
    ],
    answer: 1,
    feedback: [
      [
        'نیم‌ثانیه دورهٔ قاب است. لحظهٔ اوج را در تاریخچه پیدا می‌کنی.',
        '0.5 s is the frame period. Use the time history for the instant of peak motion.',
      ],
      [
        'درست است. ۵۷ میلی‌متر بیشترین فاصلهٔ بام از موقعیت تعادل نسبت به پایه است.',
        'Correct. It is the largest magnitude of roof displacement relative to the base.',
      ],
      [
        'حرکت زمین ورودی تحلیل است. نقطهٔ طیف نتیجهٔ حل یک قاب مشخص است.',
        'Ground motion is the input. This ordinate represents one frame’s response.',
      ],
    ],
  },
  {
    question: [
      'با وزن ۱۵۰۰ کیلونیوتن و شبه‌شتاب ۰٫۴g، برش پایهٔ الاستیک چند کیلونیوتن است؟',
      'For 1,500 kN weight and 0.4g pseudo-acceleration, what is the elastic base shear in kN?',
    ],
    options: [
      ['۶۰۰', '۵۸۸۶', '۳۷۵۰'],
      ['600', '5,886', '3,750'],
    ],
    answer: 0,
    feedback: [
      [
        'درست است. وزن را در نسبت ۰٫۴ ضرب می‌کنیم.',
        'Correct. Multiply the weight by the dimensionless ratio 0.4.',
      ],
      [
        'شتاب گرانش در وزن لحاظ شده است. دوباره در ۹٫۸۱ ضرب نکن.',
        'Weight already includes gravity. Avoid multiplying by 9.81 twice.',
      ],
      [
        'نسبت شبه‌شتاب به شتاب گرانش، ضریب ضرب در وزن است.',
        'Multiply the weight by A/g instead of dividing by it.',
      ],
    ],
  },
  {
    question: [
      'برای محاسبهٔ نیروی لَختی دستگاهی که صلب به بام متصل است، کدام شتاب را لازم داری؟',
      'Which acceleration governs inertia force on equipment rigidly attached to the roof?',
    ],
    options: [
      ['شتاب زمین', 'شبه‌شتاب', 'مطلق بام'],
      ['Ground', 'Pseudo', 'Absolute roof'],
    ],
    answer: 2,
    feedback: [
      [
        'سازه می‌تواند حرکت زمین را تقویت یا تضعیف کند. پاسخ خود بام را در نظر بگیر.',
        'The frame can amplify or attenuate ground motion. Consider the roof response.',
      ],
      [
        'شبه‌شتاب نیروی فنر را می‌دهد. با وجود میرایی، شتاب مطلق می‌تواند با آن فرق کند.',
        'Pseudo-acceleration gives spring force per mass. Damping can make absolute acceleration differ.',
      ],
      [
        'درست است. دستگاه همراه بام حرکت می‌کند. جرم آن را در شتاب مطلق بام ضرب کن.',
        'Correct. Multiply equipment mass by absolute roof acceleration.',
      ],
    ],
  },
];

export default function ChopraCh06TextbookStudio({ langMode }: { langMode: LangMode }) {
  const fa = langMode !== 'en';
  const lang = fa ? 0 : 1;
  const { activeTab, select } = useChapterTab();
  const [recordStudio] = useState(createRecordStudio);
  return (
    <section
      className="chopra-studio space-y-3 text-base leading-8"
      dir={fa ? 'rtl' : 'ltr'}
      data-testid="chopra-ch06-studio"
    >
      <ChapterTabs chapter={6} fa={fa} active={activeTab} select={select} />
      {activeTab === 'textbook' && (
        <ChapterPages chapter={6} fa={fa} parts={parts} intro={<SpectrumLab fa={fa} />}>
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
          <Multimedia recordStudio={recordStudio} lessonId="f7_ch06" langMode={langMode} />
        </Suspense>
      )}
      {activeTab === 'diagrams_tables' && <Formulas fa={fa} />}
      {activeTab === 'seismic_clinic' && <TankExample fa={fa} />}
      {activeTab === 'synthesis' && <Checkpoint checks={checks} fa={fa} />}
    </section>
  );
}
