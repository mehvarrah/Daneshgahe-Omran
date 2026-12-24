import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleCheckBig, Lightbulb, RotateCcw, Timer, Trophy, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { loadMission, missionTitle, parseNumber, shuffled, type Item, type Mission, type Question } from '../../lib/journey/missions';
import { plan, recordAnswer, type Mode, type Progress } from '../../lib/journey/progress';
import { createJourneyAttemptId, type JourneyAttemptEvent } from '../../lib/journey/sync_merge';
import { BilingualSubtitle } from '../BilingualSubtitle';
import { RichMathText, TextbookMath } from '../TextbookMath';
import { ArshadPdfCrop } from './ArshadPdfCrop';

export type Run = { mode: Mode; items: Item[]; originNodeId?: string; originStageIndex?: number };
type SessionProps = {
  run: Run;
  p: Progress;
  commit: (progress: Progress, attempt?: JourneyAttemptEvent) => void;
  langMode: LangMode;
  close: () => void;
};
type Response = { value: number; correct: boolean; gain: number };

function Answer({ q, fa, result, submit }: {
  q: Question; fa: boolean; result?: Response; submit: (value: number) => void;
}) {
  const [text, setText] = useState(result ? String(result.value) : '');
  const [choice, setChoice] = useState<number | undefined>(result?.value);
  const input = q.options ? choice : parseNumber(text);
  const isOfficialExam = Boolean(q.examBadge);
  // Keep official Sanjesh option order (1..4) for Konkoor items so solutions match choice numbers exactly
  const order = useMemo(
    () => (isOfficialExam ? (q.options?.map((_, i) => i) ?? []) : shuffled(q.options?.map((_, i) => i) ?? [])),
    [q, isOfficialExam]
  );
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });

  return <form className="trip-answer" onSubmit={event => {
    event.preventDefault();
    if (input !== undefined && !result) submit(input);
  }}>
    {q.examBadge && (
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
        <span>{q.examBadge}</span>
        {q.curriculumAdded && (
          <span className="rounded-md bg-[#E5F2FF] px-2 py-0.5 text-[11px] font-bold text-[#0066D6] dark:bg-[#173B59] dark:text-[#64B5FF]">
            {fa ? 'مبحث به دروس دانشگاه اضافه شد' : 'Topic added to university lesson'}
          </span>
        )}
      </div>
    )}

    {q.passageCrop && q.pdfUrl && (
      <details
        open
        className="mb-3 rounded-2xl border border-[#D5E3EE] bg-[#F2F6FA] p-3 dark:border-[#244766] dark:bg-[#173B59]"
      >
        <summary className="flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
          <BookOpen size={15} />
          <span>
            {fa
              ? `متن رسمی دفترچه: ${q.passageTitle ?? 'درک مطلب / کلوزتست'}`
              : `Official Booklet Passage: ${q.passageTitle ?? 'Reading / Cloze'}`}
          </span>
        </summary>
        {q.passageSummary && (
          <p className="mt-2 text-xs font-medium leading-6 text-[#516B7E] dark:text-[#9AC0DC]">
            {q.passageSummary}
          </p>
        )}
        <ArshadPdfCrop
          pdfUrl={q.pdfUrl}
          pdfPage={q.passageCrop.pdfPage}
          figureBand={q.passageCrop.band}
          caption={
            fa
              ? `${q.passageTitle ?? 'متن رسمی'} · صفحه ${n(q.passageCrop.pdfPage)}`
              : `${q.passageTitle ?? 'Passage'} · Page ${q.passageCrop.pdfPage}`
          }
          fa={fa}
        />
        {q.passageCrop.pdfPage2 && q.passageCrop.band2 && (
          <ArshadPdfCrop
            pdfUrl={q.pdfUrl}
            pdfPage={q.passageCrop.pdfPage2}
            figureBand={q.passageCrop.band2}
            caption={
              fa
                ? `ادامهٔ متن رسمی · صفحه ${n(q.passageCrop.pdfPage2)}`
                : `Passage continued · Page ${q.passageCrop.pdfPage2}`
            }
            fa={fa}
          />
        )}
      </details>
    )}

    <h2 dir={q.english && !/[\u0600-\u06FF]/.test(q.prompt) ? 'ltr' : fa ? 'rtl' : 'ltr'}><RichMathText text={q.prompt}/></h2>

    {q.figureBand && q.pdfUrl && q.pdfPage && (
      <ArshadPdfCrop
        pdfUrl={q.pdfUrl}
        pdfPage={q.pdfPage}
        figureBand={q.figureBand}
        caption={
          fa
            ? `شکل رسمی دفترچه · سؤال ${n(q.questionNumber ?? q.pdfPage)} (صفحه ${n(q.pdfPage)})`
            : `Official Booklet Diagram · Q${q.questionNumber ?? q.pdfPage} (Page ${q.pdfPage})`
        }
        fa={fa}
      />
    )}

    {q.options ? <div className="trip-options" dir={q.english ? 'ltr' : undefined}>
      {order.map(idx => <button key={idx} type="button" disabled={!!result}
        aria-pressed={choice === idx} className={result ? idx === q.answer ? 'correct' : idx === choice ? 'incorrect' : '' : ''}
        onClick={() => setChoice(idx)}>
        <span className="trip-radio">
          {(choice === idx || (result && idx === q.answer))
            ? <Check size={14}/>
            : isOfficialExam ? <span className="text-[11px] font-extrabold tabular-nums">{n(idx + 1)}</span> : null}
        </span>
        <RichMathText text={q.options![idx]} disableInteractive/>
      </button>)}
    </div> : <label>
      {fa ? 'فقط عدد را وارد کن' : 'Enter a number without units'}
      <input type="text" inputMode="decimal" dir="ltr" autoComplete="off" value={text} readOnly={!!result}
        placeholder={fa ? 'پاسخ عددی' : 'Your answer'} onChange={event => setText(event.target.value)} />
      {text && input === undefined && <span role="alert">{fa ? 'عدد مثبت یا صفر بنویس.' : 'Enter a non-negative number.'}</span>}
    </label>}
    {!result && <button className="trip-primary" disabled={input === undefined} type="submit">{fa ? 'ثبت پاسخ' : 'Submit answer'}<Check size={19}/></button>}
  </form>;
}

export function Session({ run, p, commit, langMode, close }: SessionProps) {
  const { mode, items } = run;
  const timed = mode === 'sprint';
  const [data, setData] = useState<Mission[]>([]);
  const [error, fail] = useState(false);
  const [retry, retryLoad] = useState(0);
  const [index, setIndex] = useState(0);
  const [intro, showIntro] = useState(mode !== 'review');
  const [results, setResults] = useState<Record<number, Response>>({});
  const [deadline, setDeadline] = useState(0);
  const [seconds, setSeconds] = useState(300);
  const [initial] = useState(p);
  const feedback = useRef<HTMLDivElement>(null);
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => fa ? a : b;
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });
  const Forward = fa ? ChevronLeft : ChevronRight;
  const resultEntries = Object.values(results);
  const answeredCount = resultEntries.length;
  const correct = resultEntries.filter(r => r.correct).length;
  const result = results[index];
  const finished = index >= items.length || seconds === 0;
  const title = {
    lesson: t('مأموریت', 'Mission'), sprint: t('چالش زمان‌دار', 'Timed challenge'),
    placement: t('تعیین سطح', 'Placement'), review: t('مرور', 'Review'),
  }[mode];

  useEffect(() => {
    let cancelled = false;
    fail(false);
    setData([]);
    const lessons = new Map([...new Set(items.map(item => item.id))].map(id => [id, loadMission(id, fa)]));
    Promise.all(items.map(item => lessons.get(item.id)!)).then(missions => {
      if (!cancelled) setData(missions);
    }).catch(() => { if (!cancelled) fail(true); });
    return () => { cancelled = true; };
  }, [items, fa, retry]);

  useEffect(() => {
    if (!deadline || finished) return;
    const update = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    const timer = setInterval(update, 250);
    return () => clearInterval(timer);
  }, [deadline, finished]);

  useEffect(() => {
    if (timed && finished && correct > (p.best[p.goal] ?? -1)) {
      commit({ ...p, best: { ...p.best, [p.goal]: correct } });
    }
  }, [timed, finished, correct, p, commit]);

  useEffect(() => { window.scrollTo(0, 0); }, [index, intro, finished]);
  useEffect(() => {
    if (result) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [result]);

  const submit = (value: number) => {
    if (deadline && Date.now() >= deadline) { setSeconds(0); return; }
    const item = items[index];
    const ok = data[index].questions[item.slot].answer === value;
    const answeredAt = new Date().toISOString();
    let next = recordAnswer(p, item, ok, mode, new Date(answeredAt));
    const event: JourneyAttemptEvent = {
      attemptId: createJourneyAttemptId(),
      itemId: item.id,
      slot: item.slot,
      ok,
      mode,
      answeredAt,
    };
    if (timed && index + 1 >= items.length) {
      const nextCorrect = correct + (ok ? 1 : 0);
      event.sprintGoal = p.goal;
      event.sprintScore = nextCorrect;
      if (nextCorrect > (next.best[p.goal] ?? -1)) {
        next = { ...next, best: { ...next.best, [p.goal]: nextCorrect } };
      }
    }
    commit(next, event);
    setResults(prev => ({ ...prev, [index]: { value, correct: ok, gain: next.xp - p.xp } }));
    if (timed) setIndex(index + 1);
  };

  function content() {
    if (error) return <div role="alert">{t('درس بارگیری نشد. پیشرفتت حفظ شده.', 'Lesson unavailable. Your progress is safe.')}
      <button className="trip-primary" onClick={() => retryLoad(retry + 1)}><RotateCcw size={18}/>{t('تلاش دوباره', 'Try again')}</button></div>;
    if (!data.length) return <p role="status">{t('در حال آماده‌سازی تمرین…', 'Preparing your practice…')}</p>;
    if (finished) {
      const after = plan(p, new Date());
      const before = plan(initial, new Date());
      const built = after.chapter !== before.chapter || (!after.next && !!before.next);
      return <div className="trip-result">
        <img src="/images/omran-c/review.webp" alt="" width="320" height="240"/>
        <h1>{seconds === 0 ? t('زمان تمام شد', 'Time’s up') : built ? t('یک قطعهٔ پل ساختی!', 'A new bridge panel!') :
          correct === items.length ? t('عالی بود، مهندس!', 'Great work, engineer!') : t('یک قدم جلوتر رفتی', 'One step further')}</h1>
        <div className="trip-score"><Trophy size={22}/>{n(correct)} {t('از', 'of')} {n(items.length)} · {n(p.xp - initial.xp)} {t('امتیاز', 'XP')}</div>
        {mode === 'placement' && <p>{t('برای هر پاسخ درست از همان مأموریت پایه عبور کردی.', 'You placed out of each foundation mission you answered correctly.')}</p>}
        {resultEntries.some(r => !r.correct) && <p>{t('سؤال‌هایی که اشتباه جواب دادی در بخش رفع اشتباه‌ها منتظر تو هستند.',
          'You can try missed questions again under Fix mistakes.')}</p>}
        {after.next && <p>{t('قدم بعدی', 'Up next')} · <strong>{missionTitle(after.next)[i]}</strong></p>}
        <button className="trip-primary" onClick={close}>{t('برگشت به مسیر', 'Back to path')}<Forward size={18}/></button>
        {timed && items.map(({id, slot}, j) => {
          const question = data[j].questions[slot];
          const response = results[j];
          return <details key={`${id}-${slot}-${j}`} data-ifi-faculty={question.facultyId ?? data[j].facultyId}><summary>{missionTitle(id)[i]} · {!response ? t('بی‌پاسخ', 'Unanswered') : response.correct ? t('درست', 'Correct') : t('نیاز به مرور', 'Review')}</summary>
            <p dir={question.english && !/[\u0600-\u06FF]/.test(question.prompt) ? 'ltr' : fa ? 'rtl' : 'ltr'}><RichMathText text={question.prompt}/></p>
            {response && <p>{t('پاسخ تو', 'Your answer')} · <RichMathText text={question.options?.[response.value] ?? String(response.value)}/></p>}
            <p>{t('پاسخ درست', 'Correct answer')} · <RichMathText text={question.options?.[question.answer] ?? String(question.answer)}/></p>
            <p dir="auto"><RichMathText text={question.solution}/></p>
            {question.examTip && (
              <p className="trip-tip"><Lightbulb size={15}/><span><RichMathText text={question.examTip}/></span></p>
            )}
            <Reading url={question.lessonUrl ?? data[j].lessonUrl} label={question.lessonLabel ?? data[j].lessonLabel} fa={fa}/>
          </details>;
        })}
      </div>;
    }

    const mission = data[index];
    const item = items[index];
    const question = mission.questions[item.slot];
    if (intro) return <>
      <div className="trip-mentor">
        <img src="/images/omran-c/review.webp" width="320" height="240" alt=""/>
        <div>
          <small>{t('عمران‌سی', 'Omran-C')}</small>
          <h1>{mode === 'lesson' ? mission.title[i] : timed ? t('پنج سؤال در پنج دقیقه', 'Five questions in five minutes') : t('از کجا شروع کنیم؟', 'Where should we start?')}</h1>
          {mode === 'lesson' && <BilingualSubtitle langMode={langMode} fa={mission.title[0]} en={mission.title[1]}/>}
        </div>
      </div>
      {mode === 'lesson' ? <>
        {mission.notes.map((note, j) => <p key={j} className="trip-note"><RichMathText text={note}/></p>)}
        {mission.example && <div dir="ltr" className="trip-example"><RichMathText text={mission.example}/></div>}
        {mission.worked && <WorkedExample worked={mission.worked} fa={fa}/>}
        <Reading url={mission.lessonUrl} label={mission.lessonLabel} fa={fa}/>
      </> : <p>{timed ? t('از پنج فصل مختلف سؤال می‌پرسم. زمان با دکمهٔ شروع فعال می‌شود. آخر کار می‌توانی راه‌حل‌ها را ببینی. سؤال‌ها تمرینی‌اند و نمرهٔ منفی ندارند.',
        'Five chapters, five practice questions. The timer starts when you press Start. See solutions at the end. No negative marking.') :
        t('سه محاسبهٔ کوتاه داریم. هر کدام را درست حل کنی، از همان مأموریت پایه رد می‌شوی. برای بقیه از مثال شروع می‌کنیم.',
          'Try three calculations. Each correct answer clears that foundation mission. We’ll cover the rest with worked examples.')}</p>}
      <button className="trip-primary" onClick={() => { showIntro(false); if (timed) setDeadline(Date.now() + 300000); }}>
        {mode === 'lesson'
          ? items.length > 2
            ? t(`شروع حل ${n(items.length)} سؤال کامل`, `Start all ${items.length} questions`)
            : t('بریم تمرین کنیم', 'Try the problems')
          : t('شروع', 'Start')}
        <Forward size={18}/>
      </button>
    </>;

    return <>
      <div className="trip-row"><strong>{mission.title[i]}</strong><small data-testid="session-question-counter">{n(index + 1)} {t('از', 'of')} {n(items.length)}</small></div>
      <progress value={answeredCount} max={items.length} aria-label={t('سؤال‌های پاسخ‌داده‌شده', 'Questions answered')}/>

      {/* Multi-question jump navigator for full Konkoor missions (15–30 Qs) */}
      {mode === 'lesson' && items.length > 5 && (
        <div
          className="my-2 flex flex-wrap items-center gap-1.5"
          role="navigation"
          aria-label={t('پرش سریع بین سؤالات این مأموریت', 'Quick question navigator')}
          data-testid="session-jump-strip"
        >
          {items.map((it, idx) => {
            const qNum = data[idx]?.questions[it.slot]?.questionNumber ?? idx + 1;
            const res = results[idx];
            const active = idx === index;
            return (
              <button
                key={`${it.id}-${it.slot}`}
                type="button"
                onClick={() => setIndex(idx)}
                aria-current={active ? 'step' : undefined}
                aria-label={t(`سؤال ${n(qNum)}`, `Question ${qNum}`)}
                className={`h-7 min-w-[2rem] rounded-lg border px-1.5 text-xs font-extrabold tabular-nums transition-colors ${
                  active
                    ? 'border-[#0066D6] bg-[#173B59] text-white dark:border-[#64B5FF] dark:bg-[#1F4E75]'
                    : res
                      ? res.correct
                        ? 'border-emerald-500/60 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-rose-500/60 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                      : 'border-[#D5E3EE] bg-white text-[#516B7E] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#9AC0DC]'
                }`}
              >
                {n(qNum)}
              </button>
            );
          })}
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setIndex(items.length)}
              className="ms-auto rounded-lg border border-[#0066D6]/35 bg-[#E5F2FF] px-2.5 py-1 text-xs font-extrabold text-[#0066D6] transition-colors hover:bg-[#D0E7FF] dark:bg-[#173B59] dark:text-[#64B5FF]"
            >
              {t('دیدن خلاصه نتیجه', 'Finish & Summary')}
            </button>
          )}
        </div>
      )}

      <Answer key={index} q={question} fa={fa} result={result} submit={submit}/>
      {!result && mode === 'lesson' && <details><summary><Lightbulb size={17}/>{t('یک راهنمایی می‌خواهم', 'Give me a hint')}</summary>
        <RichMathText text={mission.hint ?? mission.notes[0]}/>
        {mission.example && <div className="trip-example" dir="ltr"><RichMathText text={mission.example}/></div>}
      </details>}
      {result && <div className={'trip-feedback ' + (result.correct ? 'correct' : 'incorrect')} role="status" ref={feedback}>
        <div className="trip-mentor">
          <img src="/images/omran-c/avatar.webp" width="58" height="58" alt=""/>
          <strong>{result.correct ? t('درست حل کردی!', 'You got it!') : t('بیا راه‌حل را ببینیم', 'Let’s work it out')}</strong>
          {result.correct && <span><CircleCheckBig size={18}/>{result.gain > 0 && '+' + n(result.gain)}</span>}
        </div>
        <p dir={question.options ? 'auto' : 'ltr'} className="whitespace-pre-line"><RichMathText text={question.solution}/></p>
        {question.examTip && (
          <p className="trip-tip"><Lightbulb size={15}/><span><RichMathText text={question.examTip}/></span></p>
        )}
        <Reading url={question.lessonUrl ?? mission.lessonUrl} label={question.lessonLabel ?? mission.lessonLabel} fa={fa}/>
        <button className="trip-primary" onClick={() => setIndex(index + 1)}>
          {index + 1 === items.length ? t('دیدن نتیجه', 'Results') : t('سؤال بعدی', 'Next question')}<Forward size={18}/>
        </button>
      </div>}
    </>;
  }
  const activeFacultyId = data[index]?.questions[items[index]?.slot]?.facultyId ?? data[index]?.facultyId;
  return <section className="trip-panel trip-session" data-ifi-faculty={activeFacultyId}>
    <div className="trip-row trip-session-head">
      <strong>{title}</strong>
      {deadline > 0 && !finished && <span dir="ltr"><Timer size={18}/>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}
      <button type="button" aria-label={t('خروج و بازگشت به مسیر', 'Exit to path')} onClick={close}><X size={20}/></button>
    </div>
    {content()}
  </section>;
}

function Reading({ url, label, fa }: { url: string; label?: string; fa: boolean }) {
  return <a className="trip-reading" href={url}>
    <span>{label ?? (fa ? 'درس کامل در دانشگاه' : 'Open the full lesson')}</span><ArrowUpRight size={17}/>
  </a>;
}

function WorkedExample({ worked, fa }: { worked: NonNullable<Mission['worked']>; fa: boolean }) {
  const [visible, setVisible] = useState(0);
  const complete = visible >= worked.steps.length;
  return <details className="trip-worked">
    <summary>{fa ? 'مثال حل‌شده، گام‌به‌گام' : 'Step-by-step example'}</summary>
    <h3>{fa ? worked.titleFa : worked.titleEn}</h3>
    <p><RichMathText text={fa ? worked.givenFa : worked.givenEn}/></p>
    <div aria-live="polite">
      {worked.steps.slice(0, visible).map((step, index) => <div key={index}>
        <p><RichMathText text={fa ? step.fa : step.en}/></p>
        {step.latex && <div dir="ltr" className="trip-math"><TextbookMath expr={step.latex}/></div>}
      </div>)}
      {complete && <p className="trip-conclusion">
        <RichMathText text={fa ? worked.answerFa : worked.answerEn}/>
      </p>}
    </div>
    <button className="trip-text" onClick={() => setVisible(complete ? 0 : visible + 1)}>
      {complete ? (fa ? 'از اول' : 'Restart') :
        (fa ? 'نمایش گام ' : 'Show step ') + (visible + 1).toLocaleString(fa ? 'fa-IR' : 'en')}
    </button>
  </details>;
}
