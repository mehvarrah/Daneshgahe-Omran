import { useId, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { cantileverModeShape } from '../../lib/chopra/chopra_sim_engine';
import {
  initialTower,
  towerProperties,
  trialShapes,
  type TowerModel,
  type TrialShape,
} from '../../lib/chopra/chopra_ch08_rayleigh';
import { TextbookMath } from '../lesson/TextbookMath';

interface TowerProps {
  fa: boolean;
  model: TowerModel;
  change: (next: TowerModel) => void;
}

export function TowerControls({ fa, model, change }: TowerProps) {
  const id = useId();
  return (
    <div className="space-y-2" data-testid="ch08-controls">
      <div
        role="group"
        aria-label={fa ? 'تابع شکل' : 'Trial shape'}
        className="grid grid-cols-3 gap-1 bg-[#005bb0]/7 dark:bg-white/10 rounded-2xl p-1"
      >
        {(Object.keys(trialShapes) as TrialShape[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={model.shape === key}
            onClick={() => change({ ...model, shape: key })}
            className="min-h-11 text-sm font-bold rounded-xl px-1 cursor-pointer aria-pressed:bg-[#0062cb] aria-pressed:text-white"
          >
            {trialShapes[key][fa ? 'fa' : 'en']}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="font-bold text-[15px]">
          {fa ? 'ارتفاع' : 'Height'}{' '}
          <bdi dir="ltr" className="tabular-nums text-[#005abb] dark:text-sky-300">
            {model.height} m
          </bdi>
        </label>
        <input
          id={id}
          value={model.height}
          step={1}
          min={15}
          max={60}
          type="range"
          dir="ltr"
          className="min-w-0 flex-1 h-11 accent-[#0065cf] dark:accent-sky-300 cursor-pointer"
          onChange={(e) => change({ ...model, height: e.currentTarget.valueAsNumber })}
        />
        <button
          type="button"
          onClick={() => change(initialTower)}
          aria-label={fa ? 'بازنشانی دودکش' : 'Reset chimney'}
          className="size-11 lg-btn-clear rounded-xl grid place-items-center cursor-pointer"
        >
          <RotateCcw size={17} />
        </button>
      </div>
    </div>
  );
}

function TowerProbe({ fa, model }: { fa: boolean; model: TowerModel }) {
  const id = useId();
  const [percent, setPercent] = useState(50);
  const trial = trialShapes[model.shape];
  const s = percent / 100;
  const displacement = 100 * trial.shape(s);
  const exact = (r: number) => cantileverModeShape(1, r);
  const x = (r: number) => 61 + 168 * r;
  const y = (r: number) => 187 - 151 * r;
  const line = (shape: (r: number) => number) =>
    Array.from({ length: 61 }, (_, i) => x(shape(i / 60)).toFixed(2) + ',' + y(i / 60).toFixed(2)).join(' ');
  const position = x(trial.shape(s));
  const color = '#5ce5ff';
  return (
    <div className="rounded-[22px] px-3 py-3 bg-[radial-gradient(ellipse_at_68%_0%,#104e7b,#092746_64%,#071f39)] text-white">
      <div className="flex items-center gap-4 text-sm font-bold flex-wrap">
        <span className="flex gap-2 items-center">
          <span className="block h-[3px] w-5 rounded-full bg-[#5ce5ff]" />
          {fa ? 'شکل انتخابی' : 'Trial shape'}
        </span>
        <span className="flex gap-2 items-center">
          <span className="block border-t-2 border-dashed w-5 border-[#ffcf71]" />
          {fa ? 'مود اول دقیق' : 'Exact mode 1'}
        </span>
      </div>
      <svg
        role="img"
        aria-label={
          fa
            ? 'مقایسهٔ شکل فرضی و مود اول طرهٔ یکنواخت'
            : 'Trial shape and first normal mode of a uniform cantilever'
        }
        viewBox="0 0 320 214"
        direction="ltr"
        className="w-full max-h-[302px] mx-auto"
      >
        <defs>
          <linearGradient id={id + 'fill'} x1="0%" x2="95%" y1="0%" y2="10%">
            <stop stopColor="#3fdcff" stopOpacity=".24" />
            <stop offset="1" stopColor="#3fdcff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g stroke="#cbe8ff" opacity=".14" strokeDasharray="3 4">
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <path key={t} d={`M46,${y(t)}H255 M${x(t)},29V187`} />
          ))}
        </g>
        <path d="M61 36V187" stroke="#abd3f6" strokeDasharray="6 5" opacity=".65" />
        <path d="M40 190h42" stroke="#bce6ff" strokeWidth="4" strokeLinecap="round" />
        <path d="M45 191l-6 7m16-7-6 7m16-7-6 7m16-7-6 7m16-7-6 7" stroke="#bce6ff" opacity=".7" />
        <polyline points={line(trial.shape) + ' 61,36'} fill={`url(#${id}fill)`} />
        <polyline
          points={line(trial.shape)}
          stroke={color}
          fill="none"
          strokeWidth="9"
          strokeOpacity=".22"
          strokeLinecap="round"
        />
        <polyline
          points={line(trial.shape)}
          stroke={color}
          fill="none"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <polyline
          points={line(exact)}
          stroke="#ffcf71"
          fill="none"
          strokeWidth="2.3"
          strokeDasharray="4.5 4"
        />
        <g fill="#c5e6ff" fontSize="13">
          <text x="52" y="21" textAnchor="middle">
            x/L
          </text>
          <text x="148" y="21" textAnchor="middle">
            100 mm
          </text>
          <text x="35" y="40" textAnchor="end">
            1
          </text>
          <text x="35" y="116" textAnchor="end">
            ½
          </text>
          <text x="35" y="191" textAnchor="end">
            0
          </text>
          <path d="M65 31H225M71 27l-6 4 6 4M219 27l6 4-6 4" stroke="#c5e6ff" fill="none" />
        </g>
        <path d={`M61,${y(s)}H245`} stroke={color} strokeDasharray="3 3" opacity=".7" />
        <circle cx={x(exact(s))} cy={y(s)} r="3.5" fill="#ffcf71" />
        <circle cx={position} cy={y(s)} r="10" fill={color} opacity=".2" />
        <circle cx={position} cy={y(s)} r="5" stroke="white" fill="#008ad2" strokeWidth="2" />
        <g transform={`translate(245 ${y(s) - 13})`}>
          <rect width="74" height="26" rx="9" fill="#d2f6ff" />
          <text x="37" y="17.5" fill="#053561" fontSize="13" fontWeight="bold" textAnchor="middle">
            {displacement.toFixed(1)} mm
          </text>
        </g>
      </svg>
      <div className="flex items-center gap-2">
        <label className="text-sm font-bold" htmlFor={id}>
          {fa ? 'تراز' : 'Elevation'} <bdi dir="ltr">{(model.height * s).toFixed(1)} m</bdi>
        </label>
        <input
          type="range"
          id={id}
          min={0}
          max={100}
          step={5}
          value={percent}
          aria-valuetext={percent + '%, ' + displacement.toFixed(1) + ' mm'}
          onChange={(e) => setPercent(e.currentTarget.valueAsNumber)}
          dir="ltr"
          className="flex-1 h-11 min-w-0 accent-[#6ce7ff] cursor-pointer"
        />
        <span className="tabular-nums text-sm" dir="ltr">
          {percent}%
        </span>
      </div>
    </div>
  );
}

export function RayleighLab(props: TowerProps) {
  const { fa, model } = props;
  const t = (f: string, e: string) => (fa ? f : e);
  const r = towerProperties(model);
  const notes = {
    cubic: t(
      'این شکل از خمش طره زیر نیرویی در نوک به دست می‌آید. بین سه حدس، نزدیک‌ترین بسامد را می‌دهد.',
      'This is the static shape under a tip load. Of the three trials it gives the closest frequency.'
    ),
    cosine: t(
      'شکل «بار نوک» را هم امتحان کن. کدام بسامد به جواب دقیق نزدیک‌تر است؟',
      'Try Tip load as well. Which frequency is closer to the exact solution?'
    ),
    quadratic: t(
      'پایه درست بسته شده، اما انحنای سهمی در نوک صفر نیست. این یعنی در انتهای آزاد لنگری فرض کرده‌ایم که وجود ندارد.',
      'The base is clamped correctly, but the parabola has nonzero tip curvature. That implies a moment at the unloaded free end.'
    ),
  };
  return (
    <section data-testid="ch08-rayleigh" className="lg-card rounded-[26px] p-3 sm:p-5 space-y-3">
      <div className="px-1 pt-1 space-y-1">
        <h2 className="font-black text-xl sm:text-2xl">
          {t('وسط دودکش چقدر حرکت می‌کند؟', 'How far does the midpoint move?')}
        </h2>
        <p>
          {t(
            'نوک دودکش ۱۰۰ میلی‌متر جابه‌جا شده. تراز را عوض کن و ببین هر شکل چه جوابی می‌دهد.',
            'The chimney tip moves 100 mm. Slide the probe and compare the predictions of three shapes.'
          )}
        </p>
      </div>
      <div className="grid gap-3 items-center xl:grid-cols-[1.25fr_1fr]">
        <TowerProbe fa={fa} model={model} />
        <div className="min-w-0 space-y-3 px-1">
          <TowerControls {...props} />
          <div
            className="flex justify-around text-center border-y uni-divider py-2 tabular-nums"
            aria-live="polite"
          >
            {[
              [t('دوره', 'Period'), r.period.toFixed(3) + ' s'],
              [t('بسامد زاویه‌ای', 'Frequency'), r.omega.toFixed(2) + ' rad/s'],
              [t('خطای بسامد', 'Error'), '+' + r.errorPct.toFixed(1) + '%'],
            ].map(([label, result]) => (
              <div key={label}>
                <div className="text-sm">{label}</div>
                <bdi dir="ltr" className="block text-[15px] font-bold text-[#005abb] dark:text-sky-300">
                  {result}
                </bdi>
              </div>
            ))}
          </div>
          <p className="border-s-[3px] border-sky-400 ps-3">{notes[model.shape]}</p>
        </div>
      </div>
      <details className="border-t uni-divider">
        <summary className="cursor-pointer font-bold min-h-11 pt-3">
          {t('محاسبات و مقایسه با جدول ۸٫۵٫۱', 'Calculation and comparison with Table 8.5.1')}
        </summary>
        <p className="pt-2">
          {t(
            'برای تمرین دانشگاه، جرم واحد طول را ۴ تن بر متر و سختی خمشی را ۱۸ میلیون کیلونیوتن مترمربع گرفته‌ایم. تغییرشکل در شکل بزرگ‌نمایی شده است.',
            'This university exercise assumes a mass density of 4 t/m and flexural rigidity of 18 million kN m². Deflections are magnified.'
          )}
        </p>
        <div dir="ltr" className="overflow-x-auto py-2">
          <TextbookMath expr={String.raw`s=x/L,\quad ${trialShapes[model.shape].formula}`} />
        </div>
        {[
          [t('جرم تعمیم‌یافته', 'Generalized mass'), r.mass.toFixed(2) + ' t'],
          [t('سختی تعمیم‌یافته', 'Generalized stiffness'), r.stiffness.toFixed(1) + ' kN/m'],
          [t('جرم مؤثر', 'Effective mass'), r.effectiveMass.toFixed(2) + ' t'],
          [t('ضریب بسامد جدول', 'Frequency coefficient'), r.coefficient.toFixed(3)],
          [t('بسامد زاویه‌ای دقیق', 'Exact frequency'), r.exactOmega.toFixed(3) + ' rad/s'],
        ].map(([label, val]) => (
          <div key={label} className="flex justify-between gap-2 flex-wrap">
            <span>{label}</span>
            <bdi dir="ltr" className="font-bold">
              {val}
            </bdi>
          </div>
        ))}
      </details>
    </section>
  );
}
