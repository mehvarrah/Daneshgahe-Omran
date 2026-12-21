import { useId, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  dampingRatios,
  endTime,
  periods,
  recordSpectrum,
  spectrumPoint,
} from '../../lib/chopra/chopra_ch06_spectrum';

const views = [
  ['pseudoG', 'شبه‌شتاب', 'Pseudo A'],
  ['displacementMm', 'جابه‌جایی', 'Motion'],
  ['history', 'تاریخچه', 'History'],
] as const;
type View = (typeof views)[number][0];
const initial = periods.indexOf(0.5);

function SpectrumPlot({
  fa,
  view,
  curve,
  point,
}: {
  fa: boolean;
  view: View;
  curve: ReturnType<typeof recordSpectrum>;
  point: ReturnType<typeof spectrumPoint>;
}) {
  const gradient = useId();
  const time = view === 'history';
  const accel = view === 'pseudoG';
  const samples = time ? point.history : curve.map((p) => ({ x: p.period, y: p[view] }));
  const max = Math.max(...samples.map((p) => Math.abs(p.y)));
  const scale = accel ? Math.ceil(max * 5) / 5 : Math.ceil(max / (time ? 5 : 50)) * (time ? 5 : 50);
  const x = (n: number) => 36 + (270 * n) / (time ? endTime : 3);
  const y = (n: number) => (time ? 74 - (59 * n) / scale : 133 - (118 * n) / scale);
  const px = x(time ? point.peakTime : point.period);
  const py = y(time ? point.peakMm : point[view]);
  const path = samples.map((p) => x(p.x).toFixed(2) + ',' + y(p.y).toFixed(2)).join(' ');
  const metric = time ? 'u (mm)' : accel ? 'A (g)' : 'D (mm)';
  const label = time
    ? fa
      ? 'جابه‌جایی نسبی بام'
      : 'Relative roof motion'
    : accel
      ? fa
        ? 'طیف شبه‌شتاب'
        : 'Pseudo-acceleration'
      : fa
        ? 'طیف جابه‌جایی'
        : 'Displacement spectrum';
  const value = time ? point.peakMm : point[view];
  const result = value.toFixed(accel ? 3 : 1) + (accel ? ' g' : ' mm');
  return (
    <figure className="bg-[#092746] rounded-[20px] text-sky-50 px-2.5 py-3 bg-[radial-gradient(ellipse_at_55%_0%,#104779,transparent_80%)]">
      <figcaption className="flex items-center justify-between gap-1 px-2 text-sm">
        <span>{label}</span>
        <span dir="ltr" className="text-cyan-100">
          {metric}
        </span>
      </figcaption>
      <svg
        viewBox="0 0 324 169"
        role="img"
        aria-label={label + ' · ' + result}
        direction="ltr"
        className="block w-full max-h-80"
      >
        <defs>
          <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#39daff" stopOpacity=".4" />
            <stop offset="1" stopColor="#39daff" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {(time ? [0, 3, 6, 9, 11] : [0, 1, 2, 3]).map((t) => (
          <g key={t}>
            <path d={`M${x(t)} 12v121`} stroke="#89caff" strokeOpacity=".24" strokeDasharray="3 4" />
            <text x={x(t)} y={155} fontSize={14} fill="#cdeaff" textAnchor="middle">
              {t}s
            </text>
          </g>
        ))}
        {(time ? [-scale, 0, scale] : [0, scale / 2, scale]).map((n) => (
          <g key={n}>
            <path d={`M36 ${y(n)}h270`} stroke="#89caff" strokeOpacity={n === 0 ? 0.55 : 0.24} />
            <text x="31" y={y(n) + 4} fontSize={14} fill="#cdeaff" textAnchor="end">
              {n}
            </text>
          </g>
        ))}
        {!time && <polygon points={`${x(periods[0])},133 ${path} 306,133`} fill={`url(#${gradient})`} />}
        <polyline
          points={path}
          fill="none"
          stroke="#4ae6ff"
          strokeWidth={time ? 1.7 : 2.4}
          strokeLinejoin="round"
        />
        <path d={`M36 ${py}H${px} M${px} 12V133`} stroke="#ffe0a6" strokeDasharray="4 3" />
        <circle cx={px} cy={py} r={8} fill="#ffca69" opacity=".22" />
        <circle cx={px} cy={py} r={4.5} fill="#ffd585" stroke="#162b43" strokeWidth={1.6} />
      </svg>
      <div
        dir="ltr"
        className="flex flex-wrap gap-1 items-center justify-between border-t border-sky-100/20 px-1 pt-2 tabular-nums"
      >
        <span className="text-sm">
          {time ? 't = ' + point.peakTime.toFixed(3) : 'Tₙ = ' + point.period.toFixed(2)} s
        </span>
        <output className="font-bold text-lg text-[#ffda97]">{result}</output>
      </div>
    </figure>
  );
}

export function SpectrumLab({ fa }: { fa: boolean }) {
  const [index, setIndex] = useState(initial);
  const [damping, setDamping] = useState<number>(0.05);
  const [view, setView] = useState<View>('pseudoG');
  const curve = useMemo(() => recordSpectrum(damping), [damping]);
  const point = useMemo(() => spectrumPoint(periods[index], damping, true), [index, damping]);
  const slider = useId();
  const text = (f: string, e: string) => (fa ? f : e);
  const time = view === 'history';
  return (
    <section data-testid="ch06-spectrum-lab" className="lg-card rounded-[26px] p-3 sm:p-5 space-y-3">
      <div className="px-1 pt-1 space-y-1">
        <h2 className="font-black text-xl sm:text-2xl">
          {text('کدام قاب بیشتر می‌لرزد؟', 'Which frame moves more?')}
        </h2>
        <p className="max-w-[65ch]">
          {text(
            'در ۱۱ ثانیهٔ اول ال‌سنترو، پاسخ دو قاب با دوره‌های نیم و یک ثانیه را مقایسه کن.',
            'Compare the 0.5 s and 1 s frames over the first 11 seconds of El Centro.'
          )}
        </p>
      </div>
      <div className="grid items-center gap-3 xl:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 space-y-2">
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#005bb0]/7 dark:bg-white/10"
            role="group"
            aria-label={text('نوع نمودار', 'Plot type')}
          >
            {views.map(([key, f, e]) => (
              <button
                type="button"
                key={key}
                aria-pressed={key === view}
                onClick={() => setView(key)}
                className="cursor-pointer rounded-xl min-h-11 font-bold text-sm aria-pressed:bg-[#0062cb] aria-pressed:text-white"
              >
                {text(f, e)}
              </button>
            ))}
          </div>
          <SpectrumPlot fa={fa} view={view} curve={curve} point={point} />
        </div>
        <div className="space-y-2 px-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={slider} className="font-bold sr-only">
              {text('دورهٔ طبیعی', 'Natural period')}
            </label>
            <bdi dir="ltr" className="font-bold text-[#005abb] dark:text-sky-300 tabular-nums">
              Tₙ = {point.period.toFixed(2)} s
            </bdi>
            <input
              id={slider}
              dir="ltr"
              type="range"
              min={periods[0]}
              max={periods[periods.length - 1]}
              step={0.05}
              value={point.period}
              aria-valuetext={point.period.toFixed(2) + text(' ثانیه', ' seconds')}
              onChange={(e) => setIndex(Math.round((e.currentTarget.valueAsNumber - periods[0]) / 0.05))}
              className="block flex-1 min-w-0 h-11 accent-[#0065cf] dark:accent-sky-300 cursor-pointer"
            />
            <button
              type="button"
              className="lg-btn-clear size-11 rounded-xl grid place-items-center cursor-pointer"
              aria-label={text('بازنشانی آزمایش', 'Reset experiment')}
              onClick={() => {
                setIndex(initial);
                setDamping(0.05);
                setView('pseudoG');
              }}
            >
              <RotateCcw size={17} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold">{text('میرایی', 'Damping')}</span>
            <div
              className="flex flex-1 p-1 gap-1 rounded-2xl bg-[#005bb0]/7 dark:bg-white/10"
              role="group"
              aria-label={text('نسبت میرایی', 'Damping ratio')}
            >
              {dampingRatios.map((r) => (
                <button
                  type="button"
                  dir="ltr"
                  key={r}
                  aria-pressed={r === damping}
                  onClick={() => setDamping(r)}
                  className="min-h-11 flex-1 cursor-pointer font-bold text-sm rounded-xl aria-pressed:bg-[#0062cb] aria-pressed:text-white"
                >
                  {Math.round(r * 100)}%
                </button>
              ))}
            </div>
          </div>
          <div className="border-s-[3px] border-sky-400 ps-3 leading-8">
            {time
              ? text(
                  'نقطهٔ طلایی دورترین فاصلهٔ بام از موقعیت تعادل نسبت به پایه است. قدر مطلقش را در نمودار جابه‌جایی پیدا کن.',
                  'The gold dot marks the largest excursion relative to the base. Find its magnitude in the displacement spectrum.'
                )
              : text(
                  'هر نقطه پاسخ یکی از ۵۹ قاب است. «تاریخچه» را بزن تا لحظهٔ بیشترین تغییرشکل همین قاب را ببینی.',
                  'Each point represents one of 59 frames. Select History to see when this frame deforms most.'
                )}
          </div>
        </div>
      </div>
      <details className="border-t uni-divider">
        <summary className="cursor-pointer font-bold min-h-11 pt-3">
          {text('این نقطه چطور محاسبه شد؟', 'How was this point calculated?')}
        </summary>
        <dl className="space-y-2 py-3">
          {[
            [text('بیشینهٔ تغییرشکل', 'Peak deformation'), point.displacementMm.toFixed(1) + ' mm'],
            [text('شبه‌سرعت', 'Pseudo-velocity'), point.pseudoVelocity.toFixed(3) + ' m/s'],
            [text('اوج سرعت نسبی', 'Peak relative speed'), point.peakVelocity.toFixed(3) + ' m/s'],
            [text('شبه‌شتاب', 'Pseudo-acceleration'), point.pseudoG.toFixed(3) + ' g'],
            [text('اوج شتاب مطلق بام', 'Peak absolute roof acceleration'), point.absoluteG.toFixed(3) + ' g'],
          ].map(([label, val]) => (
            <div key={label} className="flex items-baseline justify-between gap-2">
              <dt>{label}</dt>
              <dd className="shrink-0 font-bold tabular-nums" dir="ltr">
                {val}
              </dd>
            </div>
          ))}
        </dl>
        <p>
          {text(
            'ال‌سنترو ۱۹۴۰، مؤلفهٔ شمالی‌جنوبی، جدول A6.1 ضمیمهٔ ۶. از ۵۵۱ نمونه با فاصلهٔ ۰٫۰۲ ثانیه و درون‌یابی خطی استفاده شده است. حل از سکون با نیومارک شتاب متوسط و گام ۰٫۰۰۲ ثانیه انجام می‌شود. فقط قله‌های همین بازه در طیف آمده‌اند.',
            'El Centro 1940 NS, Appendix 6, Table A6.1. We linearly interpolate 551 samples spaced 0.02 s apart and use Newmark average acceleration with a 0.002 s step from rest. Peaks cover this excerpt only.'
          )}
        </p>
      </details>
    </section>
  );
}
