import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { TextbookMath } from '../TextbookMath';
import { TimeStepLab } from './TimeStepLab';

const sections = [
  {
    ref: '5.1 – 5.2',
    fa: 'بین دو نمونهٔ شتاب چه می‌گذرد؟',
    en: 'What happens between samples?',
    introFa:
      'در فصل قبل بار را تابعی از زمان می‌دانستیم. شتاب‌نگار فقط عددهای جدا از هم می‌دهد. فرض کن در فاصلهٔ ۰٫۰۲ ثانیه، شتاب زمین از ۰٫۲ به ۰٫۶ متر بر مجذور ثانیه برسد. اگر دو نمونه را با خط وصل کنیم، شتاب وسط بازه ۰٫۴ است.',
    introEn:
      'An accelerometer gives discrete values. If ground acceleration goes from 0.2 to 0.6 m/s² over 0.02 s, joining the samples with a straight line gives 0.4 m/s² halfway through.',
    formula: String.raw`p(t)=-m\,\ddot u_g(t)`,
    takeFa:
      'برای جرم ۱۰ تُنی، بار مؤثر وسط بازه منفی ۴ کیلونیوتن است. علامت منفی از نوشتن تعادل با جابه‌جایی نسبی می‌آید. در سیستم خطی، حل دقیقِ این بار خطی‌شده ممکن است. اگر بین نمونه‌ها قله‌ای ثبت نشده باشد، درون‌یابی آن را برنمی‌گرداند.',
    takeEn:
      'For a 10 t mass, the effective load at the midpoint is −4 kN. The minus sign follows from using relative displacement. The exact linear-system response to this interpolated load still misses any unrecorded peak.',
  },
  {
    ref: '5.3 – 5.4',
    fa: 'تعادل را در کدام لحظه می‌نویسیم؟',
    en: 'When do we enforce equilibrium?',
    introFa:
      'در تفاضل مرکزی، شتابِ همین لحظه را از تعادل پیدا می‌کنیم. برای قاب بدون میرایی، دو جابه‌جایی آخر و همین شتاب کافی‌اند تا نقطهٔ بعدی را بسازیم.',
    introEn:
      'Central difference enforces equilibrium at the current time. For an undamped frame, the latest two displacements and current acceleration give the next point.',
    formula: String.raw`u_{i+1}=2u_i-u_{i-1}+\ddot u_i\,\Delta t^2`,
    takeFa:
      'در نیومارک، شتاب انتهای گام هم وارد رابطه می‌شود. تعادل را در همان انتها حل می‌کنیم. در هر دو گزینهٔ نیومارکِ نمودار، گاما برابر ۱/۲ است. بتا برای شتاب متوسط ۱/۴ و برای شتاب خطی ۱/۶ است. برای دیدن اثر انتخاب بتا، تعداد گام‌ها را ثابت نگه دار و روش را عوض کن.',
    takeEn:
      'Newmark uses acceleration at the end of the step and enforces equilibrium there. Both Newmark options use γ = 1/2. Average acceleration uses β = 1/4 and linear acceleration uses β = 1/6. Switch between them at the same step count.',
  },
  {
    ref: '5.5',
    fa: 'از کجا بفهمیم گام کافی است؟',
    en: 'Is the time step small enough?',
    introFa:
      'برای قاب خطیِ بدون میرایی، شرط زیر را برای تفاضل مرکزی بررسی کن. اگر دوره یک ثانیه باشد، گام ۰٫۳۳ ثانیه از حد پایداری می‌گذرد. گام ۰٫۲۵ ثانیه پایدار است، اما ممکن است زمان رسیدن قله‌ها را به‌هم بزند.',
    introEn:
      'For undamped linear vibration, check the central difference limit below. At a period of 1 s, 0.33 s exceeds the limit. A 0.25 s step is stable but can still shift peak times.',
    formula: String.raw`\frac{\Delta t}{T_n}<\frac{1}{\pi}\approx 0.318`,
    takeFa:
      'حد شتاب خطی حدود ۰٫۵۵۱ دوره است. شتاب متوسط در این مدل محدودیت پایداری ندارد. برای سنجش دقت، با ۱۰ گام در هر دوره شروع کن، گام زمانی را دو بار نصف کن و خطای دوره را مقایسه کن. در تحلیل واقعی همین کار را با کمیتی مثل بیشینهٔ دریفت طبقه انجام بده.',
    takeEn:
      'The linear acceleration limit is about 0.551 periods. Average acceleration is unconditionally stable for this model. Start with ten steps per period and halve the time step twice. Compare period errors. For a real analysis, check convergence of a design quantity such as peak storey drift.',
  },
  {
    ref: '5.6 – 5.7',
    fa: 'اگر قاب در همین گام تسلیم شود چه؟',
    en: 'What if the frame yields during the step?',
    introFa:
      'بعد از تسلیم، سختی اولیه دیگر شیب منحنی نیرو و جابه‌جایی نیست. در نیومارک غیرخطی، در انتهای گام یک جابه‌جایی حدس می‌زنیم. اختلاف بار خارجی با مجموع نیروی اینرسی، میرایی و نیروی بازگرداننده را با R نشان می‌دهیم.',
    introEn:
      'After yielding, the initial stiffness no longer gives the local slope. In nonlinear Newmark, try an end displacement. R is the applied load minus inertia, damping and restoring forces.',
    formula: String.raw`\delta u=\frac{R}{\widehat k_T}`,
    takeFa:
      'اگر نیروی نامتعادل ۶ کیلونیوتن و سختی مماسی مؤثر ۳۰۰۰ کیلونیوتن بر متر باشد، تصحیح نیوتن ۲ میلی‌متر است. این مقدار را به حدس قبلی اضافه کن و نیروها را دوباره بسنج. وقتی معیار همگرایی برقرار شد، وضعیت مصالح را ثبت کن و به گام بعد برو.',
    takeEn:
      'A 6 kN residual and 3000 kN/m effective tangent give a 2 mm Newton correction. Add it to the trial displacement and reevaluate the forces. Commit the material state and advance only after convergence.',
  },
];

const checks = [
  {
    question: [
      'دورهٔ قاب ۰٫۴ ثانیه است. برای شروع تحلیل با ۱۰ گام در هر دوره، کدام گام را انتخاب می‌کنی؟',
      'The frame period is 0.4 s. Which step gives ten steps per period?',
    ],
    options: [
      ['۰٫۰۴ ثانیه', '۰٫۱۲۷ ثانیه', '۰٫۴ ثانیه'],
      ['0.04 s', '0.127 s', '0.4 s'],
    ],
    answer: 0,
    feedback: [
      [
        'درست است. ۰٫۰۴ برابر یک‌دهم دوره است. با ۰٫۰۲ هم حل کن و تغییر پاسخ را بسنج.',
        'Correct. Repeat with 0.02 s and compare.',
      ],
      [
        'این عدد نزدیک مرز پایداری تفاضل مرکزی است. برای ده گام، دوره را بر ده تقسیم کن.',
        'That is close to the central difference stability limit. Divide the period by ten.',
      ],
      [
        'با این انتخاب فقط یک نقطه در هر دوره داری. حتی اگر حل پایدار بماند، شکل حرکت را از دست می‌دهی.',
        'One sample per cycle cannot capture the motion, even for a stable method.',
      ],
    ],
  },
  {
    question: [
      'در نوسان آزاد بدون میرایی، خطای دوره با روش شتاب متوسط حدود ۳٫۲ درصد است. در محدودهٔ همگرایی، اگر گام را نصف کنی چه خطایی انتظار داری؟',
      'Average acceleration gives a period error of 3.2% in undamped free vibration. In the convergence range, what error do you expect after halving the step?',
    ],
    options: [
      ['۱٫۶٪', '۰٫۸٪', '۳٫۲٪'],
      ['1.6%', '0.8%', '3.2%'],
    ],
    answer: 1,
    feedback: [
      [
        'این پاسخ برای خطای متناسب با گام است. اینجا خطای غالب با مربع گام تغییر می‌کند.',
        'That would be first-order behavior. Here the leading error is quadratic.',
      ],
      [
        'درست است. خطای غالب با مربع گام تغییر می‌کند. در نمودار با ۱۰ و ۲۰ گام آزمایش کن.',
        'Correct. The leading error scales with the square of the step. Compare 10 and 20 steps in the plot.',
      ],
      [
        'پایداری در هر دو حل برقرار است، اما خطای فاز با ریزتر شدن گام تغییر می‌کند.',
        'Both solutions are stable, but their phase errors differ.',
      ],
    ],
  },
  {
    question: [
      'در یک تکرار نیوتن، حدس جابه‌جایی ۸ میلی‌متر است. اگر نیروی نامتعادل منفی ۶ کیلونیوتن و سختی مماسی مؤثر ۳۰۰۰ کیلونیوتن بر متر باشد، حدس بعدی کدام است؟',
      'A Newton trial displacement is 8 mm. The residual is −6 kN and the effective tangent is 3000 kN/m. What is the next trial displacement?',
    ],
    options: [
      ['۱۰ میلی‌متر', '۲ میلی‌متر', '۶ میلی‌متر'],
      ['10 mm', '2 mm', '6 mm'],
    ],
    answer: 2,
    feedback: [
      [
        'به علامت نیرو دقت کن. سختی مثبت است و تصحیح باید منفی باشد.',
        'Check the sign. A positive tangent gives a negative correction for this residual.',
      ],
      [
        '۲ میلی‌متر اندازهٔ تصحیح است. تصحیح را با علامت خودش به حدس قبلی اضافه کن.',
        'This is the magnitude of the correction. Add the signed correction to the previous trial.',
      ],
      [
        'درست است. تصحیح منفی ۰٫۰۰۲ متر است. با حدس تازه، نیروی نامتعادل را دوباره حساب کن و همگرایی را بسنج.',
        'Correct. The correction is −0.002 m. Recompute the residual and check convergence at the new trial.',
      ],
    ],
  },
];

function Checkpoint({ fa }: { fa: boolean }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const check = checks[index];
  const lang = fa ? 0 : 1;
  const last = index === checks.length - 1;
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en');
  return (
    <section className="rounded-[22px] border border-blue-500/20 bg-[#007aff]/6 dark:bg-[#007aff]/12 p-4 sm:p-5 space-y-3">
      <h3 className="font-bold text-base text-[#005ab9] dark:text-sky-300">
        {fa ? 'خودآزمایی' : 'Quick check'} · {number.format(index + 1)} {fa ? 'از' : 'of'}{' '}
        {number.format(checks.length)}
      </h3>
      <p className="leading-8" aria-live="polite">
        {check.question[lang]}
      </p>
      <div className="grid grid-cols-3 gap-1.5">
        {check.options[lang].map((option, i) => (
          <button
            type="button"
            key={i}
            onClick={() => setChoice(i)}
            aria-pressed={i === choice}
            className="min-h-12 px-1 text-sm font-bold bg-white dark:bg-[#163654] rounded-xl cursor-pointer aria-pressed:bg-[#0062cb] aria-pressed:text-white"
          >
            {option}
          </button>
        ))}
      </div>
      <div role="status">
        {choice !== undefined && <p className="leading-8">{check.feedback[choice][lang]}</p>}
      </div>
      {choice === check.answer && (
        <button
          type="button"
          onClick={() => {
            setChoice(undefined);
            setIndex(last ? 0 : index + 1);
          }}
          className="min-h-11 w-full rounded-xl font-semibold text-white bg-[#0062cb] cursor-pointer"
        >
          {last ? (fa ? 'تکرار خودآزمایی' : 'Try again') : fa ? 'پرسش بعدی' : 'Next question'}
        </button>
      )}
    </section>
  );
}

export default function ChopraCh05TextbookStudio({ fa }: { fa: boolean }) {
  return (
    <div className="space-y-4 text-[#153653] dark:text-slate-100">
      <TimeStepLab fa={fa} />
      <section className="lg-card rounded-[22px] px-4 py-1 sm:px-5 divide-y divide-[#173b59]/10 dark:divide-white/15">
        {sections.map((s) => (
          <details className="group" key={s.ref}>
            <summary className="flex gap-2 items-center py-4 min-h-14 list-none cursor-pointer [&::-webkit-details-marker]:hidden">
              <span
                dir="ltr"
                className="text-sm font-semibold text-[#005ab9] dark:text-sky-300 tabular-nums shrink-0"
              >
                {s.ref}
              </span>
              <span className="flex-1 font-bold leading-7">{fa ? s.fa : s.en}</span>
              <ChevronDown size={17} className="shrink-0 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="max-w-[65ch] space-y-3 pb-5 text-base leading-8">
              <p>{fa ? s.introFa : s.introEn}</p>
              <div dir="ltr" className="bg-[#007aff]/5 p-2 rounded-xl overflow-x-auto">
                <TextbookMath expr={s.formula} />
              </div>
              <p>{fa ? s.takeFa : s.takeEn}</p>
            </div>
          </details>
        ))}
      </section>
      <Checkpoint fa={fa} />
    </div>
  );
}
