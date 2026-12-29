import React, { useId, useRef, useState } from 'react';
import { Bookmark, CheckCircle2, ChevronLeft, ChevronRight, CircleHelp, Eye, PencilLine, RotateCcw, Target, XCircle } from 'lucide-react';
import {
  getPracticeGroups, updateAttempt, type Attempt, type PracticeAction, type PracticeQuestion, type PracticeSource,
} from '../../lib/learning/lesson_practice';
import { RichMathText } from './TextbookMath';
import { LessonEquation } from './LessonEquation';
import { useAcademicReader } from '../reader/AcademicReaderContext';

const action = 'min-h-12 rounded-2xl inline-flex items-center justify-center gap-2 text-base font-bold cursor-pointer px-3 py-2';
const primary = action + ' bg-[#0062cb] hover:bg-[#0054b5] text-white disabled:bg-[#dce7f1] disabled:text-[#516980] dark:disabled:bg-[#263f55] dark:disabled:text-[#aec5da] disabled:cursor-default';
const secondary = action + ' lg-btn-clear text-[#104f91] dark:text-[#a7d6ff] disabled:opacity-40 disabled:cursor-default';

export function LessonPractice({ source, fa }: { source: PracticeSource; fa: boolean }) {
  const titleId = useId();
  const { written, quiz } = getPracticeGroups(source, fa);
  const [quizSelected, setQuizSelected] = useState(!written.length);
  const { isReaderActive } = useAcademicReader();
  const readiness = 'readiness' in source;
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const both = written.length > 0 && quiz.length > 0;
  const title = readiness ? (fa ? 'سنجش آمادگی' : 'Readiness check')
    : both ? (fa ? 'تمرین و آزمون' : 'Practice and quiz')
    : written.length ? (fa ? 'تمرین تشریحی' : 'Written practice') : (fa ? 'آزمون' : 'Quiz');
  if (!written.length && !quiz.length) return null;

  return (
    <section aria-labelledby={titleId} className="lg-card rounded-[24px] p-3 sm:p-5 space-y-4 text-[#102b42] dark:text-[#eff7ff]">
      <h2 id={titleId} className="flex items-center gap-2 text-lg font-bold">
        <Target size={21} className="text-[#0065cf] dark:text-[#8dcaff]" aria-hidden="true" />
        {title}
      </h2>
      {both && !isReaderActive && (
        <div className="flex p-1 rounded-[20px] bg-[#173b59]/[0.065] dark:bg-white/10 gap-1">
          {[false, true].map(isQuiz => {
            const Icon = isQuiz ? CircleHelp : PencilLine;
            return (
              <button key={String(isQuiz)} type="button" aria-pressed={quizSelected === isQuiz}
                className="flex-1 flex justify-center items-center gap-1.5 min-h-11 rounded-2xl text-base font-bold cursor-pointer aria-pressed:bg-white dark:aria-pressed:bg-[#22476b] aria-pressed:text-[#0056b8] dark:aria-pressed:text-white aria-pressed:shadow-sm"
                onClick={() => setQuizSelected(isQuiz)}>
                <Icon size={17} aria-hidden="true" />
                {isQuiz ? (fa ? 'آزمون' : 'Quiz') : (fa ? 'تشریحی' : 'Written')}
                <span className="text-sm font-medium">{number(isQuiz ? quiz.length : written.length)}</span>
              </button>
            );
          })}
        </div>
      )}
      {[written, quiz].map((items, i) => items.length > 0 && (
        <div key={i} hidden={!isReaderActive && (i === 1) !== quizSelected}>
          <PracticeSet items={items} fa={fa} continuous={isReaderActive} />
        </div>
      ))}
    </section>
  );
}

function PracticeSet({ items, fa, continuous }: { items: PracticeQuestion[]; fa: boolean; continuous: boolean }) {
  const [index, setIndex] = useState(0);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const top = useRef<HTMLDivElement>(null);
  const number = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const Next = fa ? ChevronLeft : ChevronRight;
  const Prev = fa ? ChevronRight : ChevronLeft;
  const solved = items.filter(q => attempts[q.id]?.result === 'solved').length;
  const review = items.findIndex(q => attempts[q.id]?.result === 'review');
  const pending = items.findIndex(q => !attempts[q.id]?.result);
  const last = index === items.length - 1;
  const revisit = review >= 0 && review !== index ? review : pending;

  function move(to: number) {
    setIndex(to);
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  return (
    <div className="space-y-3">
      {!continuous && items.length > 1 && (
        <div ref={top} tabIndex={-1} className="space-y-2 scroll-mt-24 rounded-lg focus-visible:outline-2 focus-visible:outline-[#007aff]">
          <div className="flex flex-wrap justify-between gap-2 text-sm font-medium text-[#42627c] dark:text-[#bbd7eb]">
            <span aria-live="polite">{fa ? `سؤال ${number(index + 1)} از ${number(items.length)}` : `Question ${index + 1} of ${items.length}`}</span>
            <span>{fa ? `${number(solved)} درست` : `${solved} correct`}</span>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {items.map((q, i) => {
              const result = attempts[q.id]?.result;
              return <span key={q.id} className={`h-1.5 flex-1 rounded-full ${result === 'solved' ? 'bg-emerald-600 dark:bg-emerald-400'
                : result === 'review' ? 'bg-amber-500' : i === index ? 'bg-[#007aff]' : 'bg-[#173b59]/12 dark:bg-white/20'}`} />;
            })}
          </div>
        </div>
      )}

      {items.map((q, i) => (continuous || i === index) && (
        <QuestionCard key={q.id} question={q} attempt={attempts[q.id] ?? {}} fa={fa}
          onAction={event => setAttempts(prev => ({ ...prev, [q.id]: updateAttempt(q, prev[q.id] ?? {}, event) }))} />
      ))}

      {!continuous && items.length > 1 && (
        <div className="flex justify-between items-center gap-2 border-t uni-divider pt-3">
          <button type="button" disabled={!index} onClick={() => move(index - 1)} className={secondary}>
            <Prev size={17} aria-hidden="true" />{fa ? 'قبلی' : 'Prev'}
          </button>
          {!last ? (
            <button type="button" onClick={() => move(index + 1)} className={secondary}>
              {fa ? 'سؤال بعدی' : 'Next question'}<Next size={17} aria-hidden="true" />
            </button>
          ) : solved === items.length ? (
            <span role="status" className="font-bold text-emerald-800 dark:text-emerald-300">{fa ? 'همه را درست حل کردی' : 'All correct'}</span>
          ) : revisit >= 0 && revisit !== index && (
            <button type="button" onClick={() => move(revisit)} className={secondary}>
              {fa ? `برگشت به سؤال ${number(revisit + 1)}` : `Revisit Q${revisit + 1}`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function QuestionCard({ question, attempt, fa, onAction }: {
  question: PracticeQuestion; attempt: Attempt; fa: boolean; onAction: (action: PracticeAction) => void;
}) {
  const id = useId();
  const form = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const { choices } = question;
  const { result, choice, revealed } = attempt;
  const correct = result === 'solved';
  const FeedbackIcon = correct ? CheckCircle2 : choices ? XCircle : Bookmark;

  function showFeedback(type: 'check' | 'reveal') {
    onAction({ type });
    requestAnimationFrame(() => {
      const area = feedback.current;
      if (!area || !form.current) return;
      // The submit button disappears. Keep keyboard focus here and clear the mobile dock.
      area.focus({ preventScroll: true });
      const mobile = window.matchMedia('(width < 64rem)').matches;
      const overflow = form.current.getBoundingClientRect().bottom - window.innerHeight + (mobile ? 100 : 24);
      const offset = Math.min(overflow, area.getBoundingClientRect().top - (mobile ? 136 : 80));
      if (offset > 0) window.scrollBy({ top: offset, behavior: 'instant' });
    });
  }

  function retry() {
    onAction({ type: 'retry' });
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('input, textarea')?.focus());
  }

  return (
    <div ref={form} className="space-y-3 min-w-0 [overflow-wrap:anywhere]">
      <div className="rounded-2xl px-3.5 py-3 bg-[#007aff]/[0.06] dark:bg-[#389cff]/10 space-y-1">
        {question.category && <div className="text-sm text-[#0056b8] dark:text-[#8dcaff] font-bold">{question.category}</div>}
        <p id={id} className="text-base leading-8 font-medium"><RichMathText text={question.question} /></p>
      </div>
      {choices ? (
        <div role="radiogroup" aria-labelledby={id} className="grid gap-2 sm:grid-cols-2">
          {choices.options.map((option, i) => {
            const selected = choice === i;
            const key = revealed && choices.correct === i;
            const wrong = selected && result === 'review';
            return (
              <label key={i} className={`flex items-center gap-2 rounded-2xl px-3 py-2 min-h-12 border text-base leading-7 ${!result ? 'cursor-pointer' : ''}
                ${key ? 'border-emerald-600 bg-emerald-500/10' : wrong ? 'border-rose-500 bg-rose-500/10'
                  : selected ? 'border-[#007aff] bg-[#007aff]/10' : 'border-[#173b59]/15 dark:border-white/20'}`}>
                <input type="radio" name={id} checked={selected} disabled={!!result} className="size-5 shrink-0 accent-[#0065cf] scroll-mt-36 scroll-mb-28"
                  onChange={() => onAction({ type: 'choose', choice: i })} />
                <RichMathText text={option} disableInteractive className="min-w-0 flex-1" />
                {key && <CheckCircle2 size={19} aria-hidden="true" className="shrink-0 text-emerald-700 dark:text-emerald-300" />}
                {wrong && <XCircle size={19} aria-hidden="true" className="shrink-0 text-rose-700 dark:text-rose-300" />}
              </label>
            );
          })}
        </div>
      ) : (
        <label className="block space-y-1.5">
          <span className="block text-base font-semibold">{fa ? 'راه‌حل تو' : 'Your solution'}</span>
          <textarea rows={3} dir="auto" readOnly={revealed} value={attempt.draft ?? ''}
            onChange={e => onAction({ type: 'write', draft: e.target.value })}
            placeholder={fa ? 'محاسبات یا جواب نهایی را اینجا بنویس…' : 'Write your steps or final answer…'}
            className="block w-full scroll-mt-36 scroll-mb-28 p-3 text-base leading-7 rounded-2xl border border-[#173b59]/25 dark:border-white/25 bg-white/80 dark:bg-[#0b1722] focus-visible:outline-[#007aff]" />
          <span className="block text-sm text-[#48637a] dark:text-[#b6cee0]">
            {fa ? 'اختیاری است و با خروج از درس پاک می‌شود.' : 'Optional. Cleared when you leave this lesson.'}
          </span>
        </label>
      )}

      {choices && !result && (
        <button type="button" className={`${primary} w-full`} disabled={choice === undefined} onClick={() => showFeedback('check')}>
          {fa ? 'بررسی پاسخ' : 'Check answer'}
        </button>
      )}

      <div ref={feedback} tabIndex={-1} className="space-y-3 rounded-xl focus-visible:outline-2 focus-visible:outline-[#007aff] focus-visible:outline-offset-2" aria-live="polite">
        {result && (
          <div className={`flex gap-2 items-center text-base font-bold ${correct ? 'text-emerald-800 dark:text-emerald-300' : choices ? 'text-rose-800 dark:text-rose-300' : 'text-[#0056b8] dark:text-[#8dcaff]'}`}>
            <FeedbackIcon size={20} className="shrink-0" aria-hidden="true" />
            {correct ? (fa ? 'درست حل کردی' : 'Correct') : choices ? (fa ? 'این گزینه درست نیست.' : 'That choice is incorrect.')
              : (fa ? 'برای مرور علامت زدی.' : 'Marked for review.')}
          </div>
        )}
        {revealed && (
          <div className="rounded-2xl border border-[#173b59]/15 dark:border-white/15 p-3 space-y-2">
            <div className="text-base font-bold text-[#0056b8] dark:text-[#8dcaff]">
              {choices ? (fa ? `پاسخ درست، گزینهٔ ${(choices.correct + 1).toLocaleString('fa-IR')}` : `Correct answer · Option ${choices.correct + 1}`)
                : (fa ? 'راه‌حل پیشنهادی' : 'Worked solution')}
            </div>
            <p className="text-base leading-8"><RichMathText text={question.solution} /></p>
            {question.equation && <LessonEquation expr={question.equation} fa={fa} />}
          </div>
        )}
      </div>
      {!choices && revealed && (
        <div className="flex gap-2 flex-wrap">
          {(['solved', 'review'] as const).map(mark => (
            <button key={mark} type="button" aria-pressed={result === mark} onClick={() => onAction({ type: 'rate', result: mark })}
              className={`${secondary} flex-auto aria-pressed:ring-2 aria-pressed:ring-[#007aff]`}>
              {mark === 'solved' ? (fa ? 'درست حل کردم' : 'I got it right') : (fa ? 'نیاز به مرور' : 'Review later')}
            </button>
          ))}
        </div>
      )}
      {(result || !choices) && (
        <div className="flex flex-wrap gap-2">
          {(result || revealed) && <button type="button" onClick={retry} className={`${revealed ? secondary : primary} flex-auto`}>
            <RotateCcw size={17} aria-hidden="true" />{fa ? 'تلاش دوباره' : 'Try again'}
          </button>}
          {!revealed && <button type="button" onClick={() => showFeedback('reveal')} className={`${choices ? secondary : primary} flex-auto`}>
            <Eye size={18} aria-hidden="true" />{fa ? 'نمایش راه‌حل' : 'Show solution'}
          </button>}
        </div>
      )}
    </div>
  );
}
