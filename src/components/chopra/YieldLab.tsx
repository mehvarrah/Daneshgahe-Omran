import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { dt, endTime } from '../../lib/chopra/chopra_el_centro_input';
import { yieldResponse } from '../../lib/chopra/chopra_ch07_response';

const buttons =
  'flex-1 rounded-xl min-h-11 px-1 text-sm font-bold cursor-pointer aria-pressed:bg-[#0062cb] aria-pressed:text-white';
const periods = [0.25, 0.5, 1.2];
const reductions = [1, 2, 4, 8];

function Loop({ fa, response: r }: { fa: boolean; response: ReturnType<typeof yieldResponse> }) {
  const t = (f: string, e: string) => (fa ? f : e);
  const [index, setIndex] = useState(r.peak);
  const [playing, setPlaying] = useState(false);
  const start = useRef(r.peak);
  const end = r.u.length - 1;
  useEffect(() => {
    if (!playing) return;
    const began = performance.now();
    let frame: number;
    function tick(now: number) {
      const next = Math.min(end, start.current + Math.round(Math.max(0, now - began) / (1000 * dt)));
      setIndex(next);
      if (next === end) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, end]);

  const seek = (i: number) => {
    setPlaying(false);
    setIndex(i);
  };
  const plot = useMemo(() => {
    const x = (i: number) => 165 + (124 * r.u[i]) / r.peakU;
    const y = (i: number) => 92 - (61 * r.fs[i]) / r.fy;
    // Keep the turning points and both ends of each plastic branch.
    const trace: string[] = [];
    const lengths: number[] = [];
    let length = 0;
    for (let i = 0; i < r.u.length; i++) {
      if (
        i % 5 === 0 ||
        i === r.peak ||
        r.yielding(i) !== r.yielding(i - 1) ||
        r.yielding(i) !== r.yielding(i + 1)
      ) {
        const pair = x(i).toFixed(2) + ',' + y(i).toFixed(2) + ' ';
        trace.push(pair);
        length += pair.length;
      }
      lengths.push(length);
    }
    return { x, y, trace: trace.join(''), lengths };
  }, [r]);
  const { x, y, trace, lengths } = plot;
  const active = r.yielding(index);
  const state = active
    ? t('تسلیم', 'Yielding')
    : index === r.firstRelease
      ? t('عبور نیرو از صفر', 'Zero crossing')
      : index > 0 && (r.u[index] - r.u[index - 1]) * r.fs[index] < 0
        ? t('باربرداری', 'Unloading')
        : t('الاستیک', 'Elastic');
  const stops: [string, number][] = [
    [t('اولین تسلیم', 'First yield'), r.firstYield],
    [t('نیروی صفر', 'Zero force'), r.firstRelease],
    [t('اوج حرکت', 'Peak |u|'), r.peak],
  ];
  const crossing = index === r.firstRelease;
  const time = crossing && r.releaseTime !== undefined ? r.releaseTime : index * dt;
  const displacement = crossing ? r.offset(index) : r.u[index];
  const px = crossing ? 165 + (124 * displacement) / r.peakU : x(index);
  const py = crossing ? 92 : y(index);
  const value = (displacement * 1000).toFixed(1) + ' mm';
  return (
    <div className="min-w-0 space-y-2">
      <div className="rounded-[21px] bg-[radial-gradient(ellipse_at_75%_0%,#104c74,#092746_63%,#071f39)] px-3 py-3 text-white">
        <div className="flex items-center justify-between gap-1 text-sm font-bold">
          <span className="flex items-center gap-2">
            <span className={'rounded-full size-2 ' + (active ? 'bg-amber-300' : 'bg-cyan-300')} />
            {state}
          </span>
          <span dir="ltr" className="tabular-nums">
            u = {value}
          </span>
        </div>
        <svg
          viewBox="0 0 330 181"
          direction="ltr"
          className="w-full max-h-[280px] mx-auto"
          role="img"
          aria-label={t('حلقهٔ نیروی بازگرداننده و تغییرشکل بام', 'Restoring force versus roof deformation')}
        >
          <g stroke="#bce6ff" strokeOpacity=".12">
            {[41, 103, 165, 227, 289].map((x) => (
              <path key={x} d={`M${x},22v140`} />
            ))}
            {[61.5, 122.5].map((y) => (
              <path key={y} d={`M31,${y}h268`} />
            ))}
          </g>
          <path d="M31,31h268 M31,153h268" stroke="#ffc65d" strokeDasharray="4 4" opacity=".8" />
          <path d="M165,18v146 M31,92h268" stroke="#bce6ff" strokeOpacity=".65" />
          <g fontSize="13" fill="#d2edff" textAnchor="middle">
            <text x="165" y="13">
              fₛ / fᵧ
            </text>
            <text x="15" y="35">
              +1
            </text>
            <text x="15" y="157">
              −1
            </text>
            <text x="41" y="176">
              −{(r.peakU * 1000).toFixed(1)}
            </text>
            <text x="165" y="176">
              u (mm)
            </text>
            <text x="289" y="176">
              +{(r.peakU * 1000).toFixed(1)}
            </text>
          </g>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points={trace} stroke="#9cdcff" strokeOpacity=".28" strokeWidth="1.6" />
            <polyline
              points={trace.slice(0, lengths[crossing ? index - 1 : index]) + px + ',' + py}
              stroke="#59e3ff"
              strokeWidth="2.1"
            />
          </g>
          <circle cx={px} cy={py} r="11" fill="#ffc859" opacity=".24" />
          <circle cx={px} cy={py} r="5" fill="#ffbf42" stroke="#fff" strokeWidth="1.6" />
        </svg>
        <div dir="ltr" className="flex items-center gap-2 mt-1">
          <button
            type="button"
            aria-label={playing ? t('مکث', 'Pause') : t('پخش حرکت', 'Play motion')}
            className="grid place-items-center size-11 shrink-0 rounded-full bg-white text-[#05376c] cursor-pointer"
            onClick={() => {
              if (!playing) {
                start.current = index === end ? 0 : index;
              }
              setPlaying(!playing);
            }}
          >
            {playing ? (
              <Pause size={18} />
            ) : index === end ? (
              <RotateCcw size={19} />
            ) : (
              <Play size={18} fill="currentColor" />
            )}
          </button>
          <input
            aria-label={t('زمان رکورد', 'Record time')}
            type="range"
            min={0}
            max={endTime}
            step={dt}
            value={index * dt}
            aria-valuetext={time.toFixed(3) + ' s, ' + value}
            onChange={(e) => seek(Math.round(e.currentTarget.valueAsNumber / dt))}
            className="min-w-0 flex-1 h-11 accent-[#6ce7ff] cursor-pointer"
          />
          <span className="tabular-nums text-sm">{time.toFixed(3)} s</span>
        </div>
      </div>
      <div
        className="flex gap-1 bg-[#005bb0]/7 dark:bg-white/10 rounded-2xl p-1"
        role="group"
        aria-label={t('لحظه‌های مهم', 'Key moments')}
      >
        {stops.map(([label, i]) => (
          <button
            type="button"
            key={label}
            disabled={i < 0}
            onClick={() => seek(i)}
            aria-pressed={i === index}
            className={buttons + ' disabled:opacity-45 disabled:cursor-default'}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="px-1 text-[15px] leading-7">
        {r.firstYield < 0
          ? t(
              'قاب روی همان خط برمی‌گردد. تغییرشکل پلاستیک ندارد.',
              'The frame retraces one line. There is no plastic flow.'
            )
          : index === r.firstRelease
            ? t(
                'نیرو از صفر گذشت. بام هنوز جابه‌جاست و حرکت ادامه دارد.',
                'Force crossed zero. The roof is still displaced and moving.'
              )
            : index === r.peak
              ? t(
                  '«نیروی صفر» را بزن. بام به کجا برگشته است؟',
                  'Tap Zero force. Where has the roof returned to?'
                )
              : active
                ? t(
                    'نیرو ثابت مانده و تغییرشکل پلاستیک در حال افزایش است.',
                    'Force stays constant as plastic deformation accumulates.'
                  )
                : t(
                    'خط روشن مسیر طی‌شده را نشان می‌دهد. خط کم‌رنگ ادامهٔ مسیر را نشان می‌دهد.',
                    'The bright trace follows the motion so far. The faint trace shows what follows.'
                  )}
      </p>
    </div>
  );
}

export function YieldLab({ fa }: { fa: boolean }) {
  const [Tn, setPeriod] = useState(0.5);
  const [Ry, setReduction] = useState(4);
  const r = useMemo(() => yieldResponse({ Tn, Ry, zeta: 0.05, alpha: 0 }), [Tn, Ry]);
  const t = (f: string, e: string) => (fa ? f : e);
  const mm = (x: number) => (x * 1000).toFixed(1) + ' mm';
  return (
    <section data-testid="ch07-yield-lab" className="lg-card rounded-[26px] p-3 sm:p-5 space-y-3">
      <div className="px-1 pt-1 space-y-1">
        <h2 className="font-black text-xl sm:text-2xl">
          {t('وقتی نیرو صفر می‌شود، بام کجاست؟', 'Where is the roof when the force vanishes?')}
        </h2>
        <p>
          {t(
            'حرکت یک قاب را در رکورد ۳۱٫۱۸ ثانیه‌ای ال‌سنترو با میرایی ۵٪ دنبال کن.',
            'Follow a frame with 5% damping through the full 31.18 s El Centro record.'
          )}
        </p>
      </div>
      <div className="grid gap-3 items-center xl:grid-cols-[1.25fr_1fr]">
        <Loop key={Tn + '-' + Ry} fa={fa} response={r} />
        <div className="min-w-0 space-y-3 px-1">
          {[
            { label: t('دوره', 'Period'), values: periods, current: Tn, change: setPeriod, unit: ' s' },
            {
              label: t('کاهش مقاومت', 'Reduction'),
              values: reductions,
              current: Ry,
              change: setReduction,
              unit: '',
            },
          ].map(({ label, values, current, change, unit }) => (
            <div className="flex flex-wrap gap-2 items-center" key={label}>
              <span className="font-semibold text-[15px]">
                {label} <bdi>{unit ? 'Tₙ' : 'Rᵧ'}</bdi>
              </span>
              <div
                className="flex flex-1 min-w-[184px] p-1 gap-1 bg-[#005bb0]/7 dark:bg-white/10 rounded-2xl"
                role="group"
                aria-label={label}
                dir="ltr"
              >
                {values.map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={buttons}
                    aria-pressed={current === n}
                    onClick={() => change(n)}
                  >
                    {n}
                    {unit}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div
            className="flex justify-around text-center border-y uni-divider py-2 tabular-nums"
            aria-live="polite"
          >
            {[
              [t('اوج خطی', 'Elastic peak'), mm(r.elastic.peakU)],
              [t('اوج قاب', 'Frame peak'), mm(r.peakU)],
              [t('شکل‌پذیری', 'Ductility'), 'μ = ' + r.mu.toFixed(2)],
            ].map(([label, result]) => (
              <div key={label}>
                <div className="text-sm">{label}</div>
                <span dir="ltr" className="block font-bold text-[#005abb] dark:text-sky-300">
                  {result}
                </span>
              </div>
            ))}
          </div>
          <p className="border-s-[3px] border-sky-400 ps-3">
            {t(
              'اوج حرکت قاب را بر تغییرشکل تسلیم تقسیم کن.',
              'Divide the frame peak by its yield deformation.'
            )}
            <bdi dir="ltr" className="block font-bold tabular-nums">
              μ ≈ {(r.peakU * 1000).toFixed(2)} / {(r.uy * 1000).toFixed(2)} ≈ {r.mu.toFixed(2)}
            </bdi>
          </p>
        </div>
      </div>
      <details className="border-t uni-divider">
        <summary className="cursor-pointer font-bold min-h-11 pt-3">
          {t('نتیجه با شکل ۷٫۴٫۳ چوپرا می‌خواند؟', 'How does this compare with Fig. 7.4.3?')}
        </summary>
        <p className="pt-2">
          {t(
            'دوره را روی نیم ثانیه بگذار. در کتاب، با کاهش مقاومت به یک‌چهارم، دو اوج ۲٫۲۵ و ۱٫۷۵ اینچ و تقاضای شکل‌پذیری ۳٫۱۱ است. اینجا رکورد شمالی–جنوبی پیوست ۶ را از سکون با روش شتاب متوسط نیومارک حل می‌کنیم.',
            'Set Tₙ to 0.5 s. For one-quarter strength, Chopra reports peaks of 2.25 and 1.75 inches and a demand of 3.11. This model solves the Appendix 6 NS record from rest using Newmark average acceleration.'
          )}
        </p>
        <p className="pt-2">
          {t(
            'محور عمودی نسبت نیروی بازگرداننده به نیروی تسلیم است. مقیاس افقی با اوج هر قاب تنظیم می‌شود. برای سنجش تغییرشکل ماندگار باید تا فروکش کردن ارتعاش صبر کرد.',
            'Force is normalized by yield strength. The horizontal scale fits each peak. Measure permanent deformation once free vibrations have decayed.'
          )}
        </p>
        <p className="pt-2">
          {t(
            'برای قاب خطی نیم‌ثانیه‌ای بدون میرایی، شکل ۷٫۴٫۱ اوج ۳٫۳۴ اینچ را گزارش می‌کند. با درون‌یابی خطی جدول پیوست ۶، هم حل نیومارک و هم حل تحلیلی هر بازه حدود ۳٫۲۳ اینچ می‌دهند. علت دقیق اختلاف روشن نیست.',
            'For the undamped 0.5 s linear frame, Fig. 7.4.1 reports 3.34 in. With linear interpolation of Table A6.1, both Newmark and an analytical solution on each interval give about 3.23 in. The exact reason for the difference remains open.'
          )}
        </p>
      </details>
    </section>
  );
}
