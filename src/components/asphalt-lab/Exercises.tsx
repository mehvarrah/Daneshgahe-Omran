import { useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { batchBalance, type Station } from '../../lib/asphalt_lab/plant';
import type { Copy } from './course';

type Props = { fa: boolean; go: (s: Station) => void };
export function Balance({ fa, go }: Props) {
  const [mix, setMix] = useState(2000),
    [pct, setPct] = useState(5),
    [moisture, setMoisture] = useState(3);
  const a = batchBalance(mix, pct, moisture);
  const num = new Intl.NumberFormat(fa ? 'fa-IR' : 'en', { maximumFractionDigits: 2 });
  const kg = fa ? 'کیلوگرم' : 'kg';
  const ranges = [
    { label: fa ? 'جرم محصول' : 'Batch mass', value: mix, set: setMix, min: 1000, max: 3000, step: 100 },
    {
      label: fa ? 'قیر از کل مخلوط' : 'Binder by total mass',
      value: pct,
      set: setPct,
      min: 4,
      max: 7,
      step: 0.1,
    },
    {
      label: fa ? 'رطوبت بر پایهٔ خشک' : 'Moisture on dry basis',
      value: moisture,
      set: setMoisture,
      min: 0,
      max: 8,
      step: 0.5,
    },
  ];
  const rows: [Station, string, number][] = [
    ['feed', fa ? 'خوراک مرطوب' : 'Wet feed', a.wetFeed],
    ['dryer', fa ? 'آب تبخیرشده' : 'Water removed', a.water],
    ['screen', fa ? 'سنگدانهٔ خشک' : 'Dry aggregate', a.dryFeed],
    ['weigh', fa ? 'فیلر افزوده' : 'Added filler', a.filler],
    ['binder', fa ? 'قیر' : 'Binder', a.binder],
  ];
  return (
    <>
      <h2>{fa ? 'تراز جرم یک بچ' : 'Batch mass balance'}</h2>
      <p>
        {fa
          ? 'رطوبت را بیشتر کن. چرا با وجود افزایش خوراک، جرم قیر ثابت می‌ماند؟'
          : 'Increase moisture. Why does binder mass stay constant while wet feed rises?'}
      </p>
      {ranges.map(({ label, value, set, min, max, step }, i) => (
        <label className="ap-range" key={i}>
          <span>
            {label}
            <b>
              {num.format(value)} {i ? '%' : kg}
            </b>
          </span>
          <input
            type="range"
            dir="ltr"
            aria-label={label}
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => set(Number(e.currentTarget.value))}
          />
        </label>
      ))}
      <div className="ap-ledger">
        {rows.map(([k, label, value]) => (
          <button type="button" key={k} onClick={() => go(k)}>
            <span>{label}</span>
            <b>
              {num.format(value)} {kg}
            </b>
          </button>
        ))}
      </div>
      <p className="ap-tip" aria-live="polite">
        {fa ? 'جرم محصول = سنگدانهٔ خشک + فیلر + قیر' : 'Product = dry aggregate + filler + binder'}
        <b dir="ltr">
          {num.format(a.dryFeed)} + {num.format(a.filler)} + {num.format(a.binder)} = {num.format(mix)} kg
        </b>
      </p>
      <small>
        {fa
          ? 'مدل آموزشی با فیلر افزودهٔ ۴٪ از کل جرم خشک معدنی، تبخیر کامل آب و بدون افت خالص غبار. درصدها نسخهٔ اجرایی نیستند.'
          : 'Educational example with added filler at 4% of dry mineral mass, full evaporation and no net dust loss. Not a job mix specification.'}
      </small>
    </>
  );
}

type Question = { station: Station; prompt: Copy; choices: Copy[]; answer: number; why: Copy };
const questions: Question[] = [
  {
    station: 'dryer',
    prompt: [
      'در این کارخانه قیر کجا به سنگدانه اضافه می‌شود؟',
      'Where is binder added to aggregate in this plant?',
    ],
    choices: [
      ['خشک‌کن', 'Dryer'],
      ['مخلوط‌کن دو‌محوره', 'Twin-shaft pugmill'],
      ['بالابر', 'Elevator'],
    ],
    answer: 1,
    why: [
      'در کارخانهٔ بچ، خشک‌کن فقط سنگدانه را گرم و خشک می‌کند. قیر پس از توزین در مخلوط‌کن پاشیده می‌شود.',
      'A batch dryer heats and dries aggregate. Metered binder is sprayed into the pugmill.',
    ],
  },
  {
    station: 'screen',
    prompt: [
      'دانه‌های درشت در سیلوی ریزدانه دیده شده‌اند. ابتدا چه چیزی را بررسی می‌کنی؟',
      'Oversize particles appear in the fine hot bin. What should you check first?',
    ],
    choices: [
      ['سلامت توری سرند', 'Screen integrity'],
      ['دمای قیر', 'Binder temperature'],
      ['بار کامیون', 'Truck payload'],
    ],
    answer: 0,
    why: [
      'پارگی توری می‌تواند دانه‌های بزرگ را به بخش ریزتر راه دهد.',
      'A torn screen can let larger particles enter a finer fraction.',
    ],
  },
  {
    station: 'binder',
    prompt: [
      'برای ۲٬۰۰۰ کیلوگرم محصول با ۵٪ قیر از جرم کل، چند کیلوگرم قیر لازم است؟',
      'A 2,000 kg batch contains 5% binder by total mass. How much binder is required?',
    ],
    choices: [
      ['۹۵', '95'],
      ['۱۰۵', '105'],
      ['۱۰۰', '100'],
    ],
    answer: 2,
    why: [
      'پنج درصدِ ۲٬۰۰۰ برابر ۱۰۰ کیلوگرم است. ۱٬۹۰۰ کیلوگرم باقی‌مانده شامل فیلر هم هست.',
      '5% of 2,000 kg is 100 kg. The remaining 1,900 kg includes filler.',
    ],
  },
  {
    station: 'filter',
    prompt: [
      'در مسیر گاز خروجی، کدام جزء غبار را از گاز جدا می‌کند؟',
      'Which component separates dust from the exhaust gas?',
    ],
    choices: [
      ['فیلترهای کیسه‌ای', 'Fabric filters'],
      ['دودکش', 'Stack'],
      ['سیلوی سرد', 'Cold bin'],
    ],
    answer: 0,
    why: [
      'غبار در غبارگیر جدا می‌شود. دودکش مسیر خروج گاز پس از تصفیه است.',
      'Dust is collected on filter bags. The stack discharges the filtered gas.',
    ],
  },
];
export function Checkpoint({ fa, go }: Props) {
  const [i, setI] = useState(0),
    [selected, setSelected] = useState<number | null>(null);
  const [solved, setSolved] = useState(0);
  const l = fa ? 0 : 1;
  const f = (n: number) => n.toLocaleString(fa ? 'fa-IR' : 'en');
  const q = questions[i];
  if (!q)
    return (
      <div className="ap-result">
        <strong>
          {f(solved)} / {f(questions.length)}
        </strong>
        <h2>{fa ? 'پایان تمرین کارخانه' : 'Practice complete'}</h2>
        <p>
          {fa
            ? 'درصد قیر و رطوبت را در تراز جرم تغییر بده و ورودی خشک‌کن را مقایسه کن.'
            : 'Try varying binder and moisture in Mass balance and compare the dryer feed.'}
        </p>
        <button
          className="ap-primary"
          onClick={() => {
            setI(0);
            setSelected(null);
            setSolved(0);
            go(questions[0].station);
          }}
        >
          <RotateCcw size={17} />
          {fa ? 'تمرین دوباره' : 'Retry'}
        </button>
      </div>
    );
  return (
    <>
      <small>
        {fa ? 'پرسش' : 'Question'} {f(i + 1)} / {f(questions.length)}
      </small>
      <h2>{q.prompt[l]}</h2>
      {q.choices.map((option, j) => (
        <button
          type="button"
          key={j}
          className="ap-choice"
          aria-pressed={selected === j}
          data-answer={selected === null ? '' : q.answer === j ? 'right' : selected === j ? 'wrong' : ''}
          onClick={() => {
            if (selected !== null) return;
            setSelected(j);
            if (j === q.answer) setSolved((s) => s + 1);
          }}
        >
          <span>{f(j + 1)}</span>
          {option[l]}
          {selected !== null && j === q.answer && <Check size={17} />}
        </button>
      ))}
      {selected !== null && (
        <>
          <p className="ap-tip" role="status">
            <b>
              {selected === q.answer
                ? fa
                  ? 'درست است'
                  : 'Correct'
                : fa
                  ? 'پاسخ درست را ببین'
                  : 'Review the correct choice'}
            </b>
            {q.why[l]}
          </p>
          <button
            className="ap-primary"
            onClick={() => {
              setI(i + 1);
              setSelected(null);
              if (questions[i + 1]) go(questions[i + 1].station);
            }}
          >
            {i + 1 === questions.length ? (fa ? 'نتیجه' : 'Results') : fa ? 'سؤال بعدی' : 'Next question'}
            <ArrowRight size={17} className="ap-next-arrow" />
          </button>
        </>
      )}
    </>
  );
}
