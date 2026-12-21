import { useId, useState } from 'react';
import { ResponsePlot } from './ResponsePlot';
import { RotateCcw } from 'lucide-react';
import type { NumericalMethodId } from '../../lib/chopra/chopra_dynamics_engine';
import { cycles, exactDisplacementMm, sampleResponse } from '../../lib/chopra/chopra_ch05_response';

const methods = [
  ['newmark_avg', 'شتاب متوسط', 'Average accel.'],
  ['newmark_lin', 'شتاب خطی', 'Linear accel.'],
  ['central_diff', 'تفاضل مرکزی', 'Central diff.'],
] as const;

const reference = Array.from({ length: 181 }, (_, i) => {
  const time = (i * cycles) / 180;
  return { time, mm: exactDisplacementMm(time) };
});
export function TimeStepLab({ fa }: { fa: boolean }) {
  const [method, setMethod] = useState<NumericalMethodId>('newmark_avg');
  const [count, setCount] = useState(8);
  const result = sampleResponse(method, count);
  const { points, periodError } = result;
  const central = method === 'central_diff';
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en');
  const slider = useId();
  return (
    <section
      className="lg-card rounded-[26px] p-3 sm:p-5 space-y-4 text-[#12324f] dark:text-sky-50"
      data-testid="ch05-time-lab"
    >
      <div className="px-1 pt-1 space-y-1">
        <h2 className="font-black text-xl sm:text-2xl">
          {fa ? 'چرا قله‌ها جابه‌جا می‌شوند؟' : 'Why do the peaks shift?'}
        </h2>
        <p className="text-base leading-8 max-w-[65ch]">
          {fa
            ? 'بام یک قاب را ۱۰ میلی‌متر می‌کشیم و رها می‌کنیم. بدون میرایی، بام باید هر ثانیه به همین نقطه برگردد. به قلهٔ ثانیهٔ سوم دقت کن.'
            : 'Pull a roof 10 mm sideways and release it from rest. Without damping it should return to that point every second. Watch the peak at three seconds.'}
        </p>
      </div>
      <div className="grid gap-3 xl:grid-cols-[1.25fr_1fr] items-center">
        <ResponsePlot
          fa={fa}
          points={points}
          reference={reference}
          metric={
            periodError === null
              ? fa
                ? 'ناپایدار · مقیاس محور تغییر کرد'
                : 'Unstable · axis rescaled'
              : fa
                ? 'خطای دورهٔ تناوب'
                : 'Period error'
          }
          value={
            periodError === null
              ? `u(3s) = ${points[points.length - 1].mm.toFixed(0)} mm`
              : `${periodError > 0 ? '+' : ''}${periodError.toFixed(2)}%`
          }
        />
        <div className="space-y-3">
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#005bb0]/7 dark:bg-white/10"
            role="group"
            aria-label={fa ? 'روش حل' : 'Integration method'}
          >
            {methods.map(([id, label, en]) => (
              <button
                type="button"
                key={id}
                aria-pressed={method === id}
                onClick={() => setMethod(id)}
                className="min-h-11 rounded-xl text-sm font-bold px-1 cursor-pointer aria-pressed:text-white aria-pressed:bg-[#0062cb] hover:bg-[#007aff]/10"
              >
                {fa ? label : en}
              </button>
            ))}
          </div>
          <div className="px-1">
            <div className="flex items-center justify-between gap-1 flex-wrap">
              <label htmlFor={slider} className="font-semibold">
                {fa ? `${number.format(count)} گام در هر دوره` : `${count} steps per period`}
              </label>
              <span className="text-[#005ab9] dark:text-sky-300 tabular-nums" dir="ltr">
                Δt = {result.dt.toFixed(3)} s
              </span>
            </div>
            <input
              id={slider}
              type="range"
              dir="ltr"
              min="3"
              max="40"
              step="1"
              value={count}
              onChange={(event) => setCount(event.target.valueAsNumber)}
              className="block w-full accent-[#0065cf] dark:accent-sky-300 cursor-pointer h-11"
            />
            <div className="flex gap-2 flex-wrap text-sm font-semibold">
              <button
                type="button"
                onClick={() => setCount(count * 2)}
                disabled={count > 20}
                className="flex-1 rounded-xl min-h-11 bg-[#007aff]/10 px-2 cursor-pointer disabled:opacity-45 disabled:cursor-default"
              >
                {fa ? 'نصف کردن گام' : 'Halve Δt'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCount(3);
                  setMethod('central_diff');
                }}
                className="rounded-xl min-h-11 bg-[#007aff]/10 px-3 cursor-pointer"
              >
                {fa ? 'ناپایداری' : 'Instability'}
              </button>
              <button
                type="button"
                aria-label={fa ? 'بازنشانی آزمایش' : 'Reset experiment'}
                className="size-11 grid place-items-center cursor-pointer rounded-xl lg-btn-clear"
                onClick={() => {
                  setMethod('newmark_avg');
                  setCount(8);
                }}
              >
                <RotateCcw size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
      <p className="border-s-[3px] border-sky-500 ps-3 text-base leading-8 max-w-[68ch]">
        {result.periodError === null
          ? fa
            ? 'گام از حد پایداری تفاضل مرکزی بزرگ‌تر است. رشد دامنه در این مدل خطای حل است. با ۴ گام دوباره امتحان کن.'
            : 'The step exceeds the central difference stability limit. The growing amplitude is numerical. Try four steps.'
          : central
            ? fa
              ? 'تفاضل مرکزی دوره را کوتاه‌تر نشان می‌دهد. قله‌ها زودتر می‌رسند. تعداد گام‌ها را بیشتر کن و فاصلهٔ دو منحنی را ببین.'
              : 'Central difference shortens the apparent period. Peaks arrive early. Increase the step count to compare the curves.'
            : fa
              ? 'در این روش نیومارک، دوره کمی بلندتر می‌شود و قله‌ها دیرتر می‌رسند. حتی اگر دامنه رشد نکند، زمان اوج ممکن است اشتباه باشد.'
              : 'This Newmark method elongates the period. Peaks arrive late even when the amplitude stays bounded.'}
      </p>
    </section>
  );
}

// Same initial conditions and solver as the experiment. No interpolation between time steps.
export function PeriodComparison({ fa }: { fa: boolean }) {
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en');
  return (
    <table className="w-full table-fixed text-center text-[0.875rem] sm:text-base text-[#163855] dark:text-sky-50">
      <caption className="pb-3 text-start font-bold text-base">
        {fa ? 'خطای دوره در ارتعاش آزاد بدون میرایی' : 'Period error in undamped free vibration'}
      </caption>
      <thead>
        <tr className="bg-[#007aff]/10">
          <th className="py-2" scope="col">
            {fa ? 'گام در دوره' : 'Steps per cycle'}
          </th>
          {methods.map(([id, label, en]) => (
            <th key={id} scope="col" className="py-2">
              {fa ? label : en}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[3, 10, 20, 40].map((n) => (
          <tr key={n} className="border-b uni-divider">
            <th scope="row" className="py-3">
              {number.format(n)}
            </th>
            {methods.map(([method]) => {
              const { periodError } = sampleResponse(method, n);
              return (
                <td key={method} className="tabular-nums">
                  {periodError === null ? (
                    fa ? (
                      'ناپایدار'
                    ) : (
                      'Unstable'
                    )
                  ) : (
                    <bdi dir="ltr">
                      {periodError > 0 ? '+' : ''}
                      {periodError.toFixed(2)}%
                    </bdi>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
