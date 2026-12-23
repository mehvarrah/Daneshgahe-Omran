import { useRef, useState } from 'react';

export interface CheckQuestion {
  question: [string, string];
  options: [[string, string, string], [string, string, string]];
  answer: 0 | 1 | 2;
  feedback: [[string, string], [string, string], [string, string]];
}

export interface CheckpointAttemptSummary {
  score: number;
  total: number;
  wrongQuestionIds: string[];
}

export function Checkpoint({
  fa,
  checks,
  questionIds,
  onAttemptComplete,
}: {
  fa: boolean;
  checks: CheckQuestion[];
  questionIds?: readonly string[];
  onAttemptComplete?: (summary: CheckpointAttemptSummary) => void;
}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number>();
  const wrongIndicesRef = useRef<Set<number>>(new Set());
  const reportedPassRef = useRef<boolean>(false);

  const check = checks[index];
  const lang = fa ? 0 : 1;
  const last = index === checks.length - 1;
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en');

  const handleSelectOption = (i: number) => {
    setChoice(i);
    if (i !== check.answer) {
      wrongIndicesRef.current.add(index);
    } else if (last && !reportedPassRef.current && onAttemptComplete) {
      reportedPassRef.current = true;
      const wrongQuestionIds = [...wrongIndicesRef.current]
        .sort((a, b) => a - b)
        .map((qIdx) => questionIds?.[qIdx] ?? `q${qIdx + 1}`);
      onAttemptComplete({
        score: Math.max(0, checks.length - wrongQuestionIds.length),
        total: checks.length,
        wrongQuestionIds,
      });
    }
  };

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
            onClick={() => handleSelectOption(i)}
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
            if (last) {
              wrongIndicesRef.current.clear();
              reportedPassRef.current = false;
              setIndex(0);
            } else {
              setIndex(index + 1);
            }
          }}
          className="min-h-11 w-full rounded-xl font-semibold text-white bg-[#0062cb] cursor-pointer"
        >
          {last ? (fa ? 'تکرار خودآزمایی' : 'Try again') : fa ? 'پرسش بعدی' : 'Next question'}
        </button>
      )}
    </section>
  );
}
