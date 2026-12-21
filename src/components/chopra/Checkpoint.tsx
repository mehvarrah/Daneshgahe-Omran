import { useState } from 'react';

export interface CheckQuestion {
  question: [string, string];
  options: [[string, string, string], [string, string, string]];
  answer: 0 | 1 | 2;
  feedback: [[string, string], [string, string], [string, string]];
}

export function Checkpoint({ fa, checks }: { fa: boolean; checks: CheckQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const check = checks[index];
  const lang = fa ? 0 : 1;
  const last = index === checks.length - 1;
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en');
  return (
    <section
      data-testid="chapter-checkpoint"
      className="rounded-[22px] border border-blue-500/20 bg-[#007aff]/6 dark:bg-[#007aff]/12 p-4 sm:p-5 space-y-3"
    >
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
