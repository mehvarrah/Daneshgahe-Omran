import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { bridgeCrossing, fiveStoryFrame } from '../../lib/chopra/chopra_ch08_rayleigh';
import { TextbookMath } from '../lesson/TextbookMath';

const choice =
  'flex-1 rounded-xl min-h-11 px-1 text-sm font-bold cursor-pointer aria-pressed:bg-[#0062cb] aria-pressed:text-white';

function Bridge({ fa, mph }: { fa: boolean; mph: number }) {
  const t = (f: string, e: string) => (fa ? f : e);
  const r = useMemo(() => bridgeCrossing(mph), [mph]);
  const [time, setTime] = useState(r.peakTime);
  const [playing, setPlaying] = useState(false);
  const from = useRef(0);
  useEffect(() => {
    if (!playing) return;
    const began = performance.now();
    let frame: number;
    function tick(now: number) {
      const seconds = Math.min(r.duration, from.current + Math.max(0, now - began) / 1000);
      setTime(seconds);
      if (seconds === r.duration) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, r]);
  function seek(at: number) {
    setPlaying(false);
    setTime(at);
  }
  const s = time / r.transit;
  const ratio = r.response(time);
  const y = (p: number) => 54 + 25 * ratio * Math.sin(Math.PI * p);
  const phase = s > 1 ? t('ارتعاش آزاد', 'Free vibration') : t('چرخ روی پل', 'On span');
  const curve = useMemo(
    () =>
      Array.from(
        { length: 301 },
        (_, i) => 23 + (274 * i) / 300 + ',' + (159 - 28 * r.response((r.duration * i) / 300))
      ).join(' '),
    [r]
  );
  const cx = 23 + 274 * s;
  return (
    <>
      <div className="rounded-3xl p-3 sm:p-4 bg-[radial-gradient(ellipse_at_75%_0%,#104c74,#092746_63%,#071f39)] text-white">
        <div className="flex items-center justify-between gap-2 text-sm font-bold px-1">
          <span>{phase}</span>
          <bdi dir="ltr" className="tabular-nums">
            u / uₛₜ = {ratio.toFixed(3)}
          </bdi>
        </div>
        <svg
          viewBox="0 0 320 198"
          direction="ltr"
          className="w-full max-h-[312px]"
          role="img"
          aria-label={t(
            'پل ساده زیر بار چرخ متحرک و تاریخچهٔ خیز وسط دهانه',
            'Simply supported bridge with a moving wheel and midspan deflection history'
          )}
        >
          <g stroke="#c6e7ff" strokeWidth="1">
            <path d="M23 54H297" strokeDasharray="4 4" opacity=".58" />
            <path d="M23 57l-10 14h20zM297 57l-10 14h20z" fill="#6ba6c7" />
            <path d="M9 73h28M283 79h28M160 24v67" strokeDasharray="3 3" opacity=".65" />
            {[290, 297, 304].map((x) => (
              <circle key={x} cx={x} cy="75" r="2" fill="#81c1ef" />
            ))}
          </g>
          <polyline
            points={Array.from({ length: 81 }, (_, i) => 23 + (274 * i) / 80 + ',' + y(i / 80)).join(' ')}
            stroke="#68e6ff"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="160" cy={y(0.5)} r="4" fill="#ffc65d" stroke="#fff" />
          {s <= 1 && (
            <g transform={`translate(${cx} ${y(s) - 15})`}>
              <circle r="12" fill="#092746" stroke="#aeccea" strokeWidth="2" />
              <g
                transform={`rotate(${((cx - 23) * 180) / (12 * Math.PI)})`}
                stroke="#bce6ff"
                strokeWidth="1.5"
              >
                <path d="M0 -10V10 M-10 0H10 M-7 -7L7 7 M-7 7L7 -7" />
              </g>
              <circle r="4" fill="#ffc65d" />
              <path d="M0 -29V-15 M-4 -20l4 5 4-5" fill="none" stroke="#ffc65d" strokeWidth="2" />
            </g>
          )}
          <path d="M23 105h274M23 159h274" stroke="#cfe9ff" strokeOpacity=".3" />
          <g fill="#cfe9ff" fontSize="12">
            <text x="23" y="98">
              0
            </text>
            <text x="160" y="98" textAnchor="middle">
              100 ft
            </text>
            <text x="297" y="98" textAnchor="end">
              200 ft
            </text>
            <text x="23" y="190">
              0 s
            </text>
            <text x="297" y="190" textAnchor="end">
              {r.duration.toFixed(2)} s
            </text>
            <text x="2" y="133">
              1
            </text>
            <text x="2" y="163">
              0
            </text>
          </g>
          <path
            d={`M23 131h274 M${23 + (274 * r.transit) / r.duration} 112V172`}
            stroke="#c6e7ff"
            strokeOpacity=".5"
            strokeDasharray="3 3"
          />
          <polyline points={curve} stroke="#5ce5ff" fill="none" strokeWidth="1.8" />
          <path d={`M${23 + (274 * time) / r.duration} 110v63`} stroke="#ffce72" opacity=".65" />
          <circle
            cx={23 + (274 * time) / r.duration}
            cy={159 - 28 * ratio}
            r="4.3"
            fill="#ffbf42"
            stroke="#fff"
          />
        </svg>
        <div dir="ltr" className="flex gap-2 items-center">
          <button
            type="button"
            className="grid place-items-center size-11 shrink-0 rounded-full bg-white text-[#05376c] cursor-pointer"
            aria-label={playing ? t('مکث', 'Pause') : t('پخش عبور چرخ', 'Play crossing')}
            onClick={() => {
              if (!playing) from.current = time === r.peakTime || time >= r.duration ? 0 : time;
              setPlaying(!playing);
            }}
          >
            {playing ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
          </button>
          <input
            aria-label={t('زمان عبور', 'Crossing time')}
            type="range"
            min={0}
            step="any"
            max={r.duration}
            value={time}
            onChange={(e) => seek(e.currentTarget.valueAsNumber)}
            className="flex-1 min-w-0 h-11 cursor-pointer accent-cyan-300"
          />
          <span className="text-sm tabular-nums">{time.toFixed(3)} s</span>
        </div>
      </div>
      <div className="flex p-1 gap-1 rounded-2xl bg-[#005bb0]/7 dark:bg-white/10">
        {(
          [
            [t('وسط دهانه', 'Centre'), r.transit / 2],
            [t('اوج خیز', 'Peak'), r.peakTime],
            [t('خروج چرخ', 'Exit'), r.transit],
          ] as const
        ).map(([label, at]) => (
          <button
            type="button"
            key={label}
            aria-pressed={time === at}
            className={choice}
            onClick={() => seek(at)}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}

function Frame({ fa }: { fa: boolean }) {
  const [stat, setStat] = useState(false);
  const r = fiveStoryFrame(stat);
  const t = (f: string, e: string) => (fa ? f : e);
  return (
    <div data-testid="ch08-frame" className="space-y-3">
      <h3 className="text-xl font-black">
        {t('کدام شکل برای پنج طبقه بهتر است؟', 'Which shape works for five floors?')}
      </h3>
      <p>
        {t(
          'مثال‌های ۸٫۶ و ۸٫۹ را با هم مقایسه کن. جرم و سختی طبقات یکسان است. در حالت دوم، به هر طبقه نیروی افقی برابر وزن همان طبقه وارد می‌کنیم.',
          'Compare Examples 8.6 and 8.9. Floor masses and story stiffnesses are uniform. The second shape comes from horizontal forces equal to each floor’s weight.'
        )}
      </p>
      <div className="flex p-1 gap-1 rounded-2xl bg-[#005bb0]/7 dark:bg-white/10">
        {[t('خطی', 'Linear'), t('خیز استاتیکی', 'Static deflection')].map((label, i) => (
          <button
            type="button"
            key={i}
            className={choice}
            aria-pressed={stat === !!i}
            onClick={() => setStat(!!i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-2xl bg-[#092746] text-white space-y-3">
        <div className="flex justify-between gap-2 text-sm font-bold">
          <span>{t('طبقه', 'Floor')}</span>
          <span>{t('سهم از حرکت بام', 'Fraction of roof motion')}</span>
        </div>
        {[4, 3, 2, 1, 0].map((i) => (
          <div key={i} className="flex items-center gap-3 text-sm tabular-nums">
            <span>{i + 1}</span>
            <div className="h-2 flex-1 bg-white/10 rounded-full">
              <div className="h-full rounded-full bg-[#65ddff]" style={{ width: 100 * r.psi[i] + '%' }} />
            </div>
            <bdi dir="ltr">{r.psi[i].toFixed(3)}</bdi>
          </div>
        ))}
      </div>
      <div dir="ltr" className="overflow-x-auto py-2">
        <TextbookMath expr={String.raw`\omega_R=${r.coefficient.toFixed(4)}\sqrt{k/m}`} />
      </div>
      <p aria-live="polite">
        {t('خطای بسامد نسبت به حل دقیق', 'Frequency error relative to the exact solution')}{' '}
        <bdi dir="ltr" className="font-bold text-[#005abb] dark:text-sky-300">
          +{r.errorPct.toFixed(2)}%
        </bdi>
      </p>
      <p>
        {stat
          ? t(
              'از پایین به بالا، برش طبقات متناسب با ۵، ۴، ۳، ۲ و ۱ است. با جمع کردن تغییرمکان‌های نسبی، به مقادیر ۵، ۹، ۱۲، ۱۴ و ۱۵ می‌رسی. همه را بر ۱۵ تقسیم کن تا حرکت بام یک شود.',
              'From base to roof the story shears are proportional to 5, 4, 3, 2 and 1. Adding the corresponding drifts gives 5, 9, 12, 14 and 15. Divide by 15 for unit roof motion.'
            )
          : t(
              'به ازای یک واحد حرکت بام، اختلاف حرکت هر دو تراز متوالی ۰٫۲ است. در جمع سختی باید مربع این اختلاف‌ها را وارد کنی.',
              'For a unit roof displacement each story drift is 0.2. Use the squares of these differences in the stiffness sum.'
            )}
      </p>
    </div>
  );
}

export function ChapterExamples({ fa }: { fa: boolean }) {
  const [frame, setFrame] = useState(false);
  const [mph, setSpeed] = useState(55);
  const r = bridgeCrossing(mph);
  const t = (f: string, e: string) => (fa ? f : e);
  return (
    <section className="lg-card rounded-3xl p-3 sm:p-5 space-y-3" data-testid="ch08-examples">
      <div className="flex gap-1 rounded-2xl bg-[#005bb0]/7 dark:bg-white/10 p-1">
        {[t('پل و بار متحرک', 'Moving load'), t('قاب پنج‌طبقه', 'Five floors')].map((name, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={frame === !!i}
            className={choice}
            onClick={() => setFrame(!!i)}
          >
            {name}
          </button>
        ))}
      </div>
      {frame ? (
        <Frame fa={fa} />
      ) : (
        <>
          <h3 className="text-xl font-black">
            {t('بیشترین خیز چه زمانی رخ می‌دهد؟', 'When does the bridge deflect most?')}
          </h3>
          <p>
            {t(
              'مثال ۸٫۴ را اجرا کن. نمودار زیر پل، خیز وسط دهانه را نسبت به خیز استاتیکی نشان می‌دهد. خط عمودی نقطه‌چین زمان خروج چرخ است.',
              'Run Example 8.4. The trace shows midspan deflection divided by static deflection. The dashed vertical line marks the wheel’s exit.'
            )}
          </p>
          <div className="grid gap-3 items-center xl:grid-cols-[1.25fr_1fr]">
            <div className="min-w-0 space-y-2">
              <Bridge key={mph} fa={fa} mph={mph} />
            </div>
            <div className="space-y-3 min-w-0 px-1">
              <label className="flex items-center gap-3 font-semibold">
                {t('سرعت', 'Speed')} <bdi dir="ltr">{mph} mph</bdi>
                <input
                  dir="ltr"
                  className="h-11 min-w-0 flex-1 accent-[#0065cf] dark:accent-sky-300 cursor-pointer"
                  type="range"
                  value={mph}
                  min="20"
                  max="90"
                  step="5"
                  onChange={(e) => setSpeed(e.currentTarget.valueAsNumber)}
                />
              </label>
              <div
                className="flex gap-2 justify-around text-center border-y uni-divider py-3"
                aria-live="polite"
              >
                {[
                  [t('زمان عبور', 'Transit'), r.transit.toFixed(3) + ' s'],
                  [t('زمان اوج', 'Peak time'), r.peakTime.toFixed(3) + ' s'],
                  [t('ضریب ضربه', 'Impact'), r.impact.toFixed(3)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="text-sm">{label}</div>
                    <bdi className="font-bold text-[#005abb] dark:text-sky-300 tabular-nums" dir="ltr">
                      {value}
                    </bdi>
                  </div>
                ))}
              </div>
              <p className="border-s-[3px] border-sky-400 ps-3">
                {t(
                  '«وسط دهانه» و «اوج خیز» را بزن و محل چرخ را مقایسه کن. بعد از خروج چرخ، پل هنوز می‌لرزد.',
                  'Compare Centre and Peak. Watch where the wheel is each time. After it exits the bridge continues to vibrate.'
                )}
              </p>
              <button
                type="button"
                className="lg-btn-clear cursor-pointer font-bold min-h-11 rounded-xl px-3"
                onClick={() => setSpeed(55)}
              >
                {t('سرعت مثال کتاب', 'Book speed')} <bdi dir="ltr">55 mph</bdi>
              </button>
            </div>
          </div>
          <details className="border-t uni-divider">
            <summary className="cursor-pointer font-bold min-h-11 pt-3">
              {t('حل مثال و فرض‌های مدل', 'Solution and assumptions')}
            </summary>
            <p>
              {t(
                'پل ساده ۲۰۰ فوت طول دارد. از شکل سینوسی اول، بار متمرکز با سرعت ثابت و میرایی صفر استفاده می‌کنیم. جرم چرخ ناچیز و خیز نمایش‌داده‌شده بزرگ‌نمایی شده است.',
                'The 200 ft simply supported span uses its first sine mode, a constant-speed moving force and zero damping. Wheel mass is negligible. The deflection is magnified.'
              )}
            </p>
            <div dir="ltr" className="py-2 overflow-x-auto">
              <TextbookMath expr={String.raw`t_d=L/v,\quad \tilde p=P\sin(\pi t/t_d)`} />
            </div>
            <p>
              {t(
                'فقط هنگام عبور بار، نیروی تعمیم‌یافته یک پالس نیم‌سینوسی است. دورهٔ پل ۰٫۷۴۱ ثانیه است. اوج خیز را بر خیز استاتیکی دقیق بار در وسط دهانه تقسیم کن. در سرعت کتاب، افزایش خیز حدود ۱۵٫۶٪ است.',
                'The generalized force is a half-sine pulse during transit and zero after exit. The period is 0.741 s. Divide peak motion by the exact static deflection for a centred force. At the book speed the increase is about 15.6%.'
              )}
            </p>
            <div dir="ltr" className="py-2 overflow-x-auto">
              <TextbookMath expr={String.raw`u_{st}=PL^3/(48EI)`} />
            </div>
          </details>
        </>
      )}
    </section>
  );
}
