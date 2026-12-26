import { useJourneyOwner } from './useJourneyOwner';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Bell, BellOff, Bookmark, BookOpen, Check, ChevronLeft, ChevronRight, CircleCheckBig, Infinity as InfinityIcon, Lightbulb, RotateCcw, Sparkles, Timer, Trophy, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { loadMission, missionTitle, parseNumber, shuffled, type Item, type Mission, type Question } from '../../lib/journey/missions';
import { plan, recordAnswer, type Mode, type Progress } from '../../lib/journey/progress';
import { MISTAKE_CATEGORIES, type MistakeCategoryId } from '../../data/journey_phase4_catalog';
import { OMRAN_C_ASSETS } from '../../data/journey_phase5_catalog';
import {
  appendMasteryEvidence,
  appendMistakeEntry,
  classifyMistakeCategory,
  isSuspectedGuess,
  mapMissionToSkillId,
  emptyMasteryStore,
  resolveMistakesForMission,
  setMistakeEntryCategory,
  type MasteryNotebookStore,
} from '../../lib/journey/mastery_engine';
import {
  canAlwaysPractice,
  getProgressiveSocraticLadder,
  readMotivationStore,
  recordMotivationAttemptOutcome,
  saveMotivationStore,
  setOmranCMessagesEnabled,
  type MotivationStore,
} from '../../lib/journey/motivation_engine';
import { createJourneyAttemptId, type JourneyAttemptEvent } from '../../lib/journey/sync_merge';
import {
  bookmarkEntryKey,
  isBookmarked,
  readBookmarks,
  saveBookmarks,
  toggleBookmark,
  type BookmarkedQuestion,
} from '../../lib/journey/session_bookmarks';
import { BilingualSubtitle } from '../BilingualSubtitle';
import { RichMathText, TextbookMath } from '../TextbookMath';
import { ArshadPdfCrop } from './ArshadPdfCrop';

import { sessionKey, type SessionDraft } from '../../lib/journey/session_draft';
import { removeSafe, saveValidatedJson } from '../../platform/safe_storage';

export type Run = { mode: Mode; items: Item[]; originNodeId?: string; originStageIndex?: number };
type SessionProps = {
  run: Run;
  resume?: SessionDraft | null;
  p: Progress;
  commit: (progress: Progress, attempt?: JourneyAttemptEvent) => void;
  langMode: LangMode;
  close: () => void;
  onMasteryStoreChange?: (store: MasteryNotebookStore) => void;
  motivationStore?: MotivationStore;
  onMotivationStoreChange?: (store: MotivationStore) => void;
  onPracticeSimilar?: (questionId: string) => void;
};
type Response = {
  value: number;
  correct: boolean;
  gain: number;
  mistakeId?: string;
  taggedCategory?: MistakeCategoryId;
};

function Answer({ q, fa, result, submit, pending, remember }: {
  pending?: SessionDraft['pending'];
  remember: (text: string, choice?: number) => void;
  q: Question; fa: boolean; result?: Response; submit: (value: number) => void;
}) {
  const [text, setText] = useState(result ? String(result.value) : pending?.text ?? '');
  const [choice, setChoice] = useState<number | undefined>(result?.value ?? pending?.choice);
  const input = q.options ? choice : parseNumber(text);
  const isOfficialExam = Boolean(q.examBadge);
  // Keep official Sanjesh option order (1..4) for Konkoor items so solutions match choice numbers exactly
  const order = useMemo(
    () => (isOfficialExam ? (q.options?.map((_, i) => i) ?? []) : shuffled(q.options?.map((_, i) => i) ?? [])),
    [q, isOfficialExam]
  );
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });

  React.useEffect(() => {
    if (!q.options || result) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      const key = event.key;
      const digitMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, '۱': 0, '۲': 1, '۳': 2, '۴': 3 };
      if (key in digitMap) {
        const pos = digitMap[key];
        const idx = order[pos];
        if (idx !== undefined) {
          event.preventDefault();
          setChoice(idx);
          remember('', idx);
        }
        return;
      }
      if (key === 'Enter' && input !== undefined && (!target || target.tagName !== 'BUTTON' && target.tagName !== 'SUMMARY' && target.tagName !== 'A')) {
        event.preventDefault();
        submit(input);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [q.options, order, result, input, remember, submit]);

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
        onClick={() => { setChoice(idx); remember('', idx); }}>
        <span className="trip-radio">
          {(choice === idx || (result && idx === q.answer))
            ? <Check size={14}/>
            : isOfficialExam ? <span className="text-[11px] font-extrabold tabular-nums">{q.english ? idx + 1 : n(idx + 1)}</span> : null}
        </span>
        <RichMathText text={q.options![idx]} disableInteractive/>
      </button>)}
    </div> : <label>
      {fa ? 'فقط عدد را وارد کن' : 'Enter a number without units'}
      <input type="text" inputMode="decimal" dir="ltr" autoComplete="off" value={text} readOnly={!!result}
        placeholder={fa ? 'پاسخ عددی' : 'Your answer'} onChange={event => { setText(event.target.value); remember(event.target.value); }} />
      {text && input === undefined && <span role="alert">{fa ? 'عدد مثبت یا صفر بنویس.' : 'Enter a non-negative number.'}</span>}
    </label>}
    {!result && <button className="trip-primary" disabled={input === undefined} type="submit">{fa ? 'ثبت پاسخ' : 'Submit answer'}<Check size={19}/></button>}
  </form>;
}

export function Session({
  run,
  resume,
  p,
  commit,
  langMode,
  close,
  onMasteryStoreChange,
  motivationStore,
  onMotivationStoreChange,
  onPracticeSimilar,
}: SessionProps) {
  const { mode, items } = run;
  const owner = useJourneyOwner();
  const timed = mode === 'sprint';
  const [data, setData] = useState<Mission[]>([]);
  const [error, fail] = useState(false);
  const [retry, retryLoad] = useState(0);
  const [index, setIndex] = useState(resume?.index ?? 0);
  const [intro, showIntro] = useState(resume?.intro ?? mode !== 'review');
  const [results, setResults] = useState<Record<number, Response>>(resume?.results ?? {});
  const [deadline, setDeadline] = useState(resume?.deadline ?? 0);
  const [seconds, setSeconds] = useState(() => deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : 300);
  const [initial] = useState(p);
  const [hintUsed, setHintUsed] = useState(resume?.hintUsed ?? false);
  const [socraticStage, setSocraticStage] = useState<1 | 2 | 3>(resume?.socraticStage ?? 1);
  const [pending, setPending] = useState(resume?.pending);
  const [saveError, setSaveError] = useState(false);
  const initialXp = resume?.initialXp ?? initial.xp;
  const finished = index >= items.length || seconds === 0;
  React.useLayoutEffect(() => {
    if (finished) {
      setSaveError(!removeSafe(sessionKey(owner)));
      return;
    }
    const snapshot: SessionDraft = {
      run, index, results, intro, deadline, initialXp, socraticStage, hintUsed,
      pending: !results[index] && pending?.index === index ? pending : undefined,
    };
    setSaveError(!saveValidatedJson(sessionKey(owner), snapshot));
  }, [owner, run, index, results, intro, deadline, initialXp, socraticStage, hintUsed, pending, finished]);

  const [retryNonce, setRetryNonce] = useState(0);
  const [bookmarks, setBookmarks] = useState<BookmarkedQuestion[]>(() => readBookmarks(owner));
  const [localMotivation, setLocalMotivation] = useState<MotivationStore>(
    () => motivationStore ?? readMotivationStore(owner)
  );
  const questionStartedAtRef = useRef<number>(Date.now());
  const feedback = useRef<HTMLDivElement>(null);
  const hintDetailsRef = useRef<HTMLDetailsElement>(null);
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => fa ? a : b;
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });
  const Forward = fa ? ChevronLeft : ChevronRight;
  const resultEntries = Object.values(results);
  const answeredCount = resultEntries.length;
  const correct = resultEntries.filter(r => r.correct).length;
  const result = results[index];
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

  useEffect(() => {
    if (motivationStore) setLocalMotivation(motivationStore);
  }, [motivationStore]);

  const lastIndex = useRef(index);
  useEffect(() => {
    window.scrollTo(0, 0);
    questionStartedAtRef.current = Date.now();
    if (lastIndex.current !== index) {
      lastIndex.current = index;
      setHintUsed(false);
      setPending(undefined);
      setSocraticStage(1);
    }
  }, [index, intro, finished]);
  useEffect(() => {
    if (result) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [result]);

  useEffect(() => {
    if (intro || finished || !data[index]) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      const key = event.key.toLowerCase();
      if (!result && mode === 'lesson' && (key === 'h' || key === 'ا' || key === 'ه')) {
        if (hintDetailsRef.current) {
          event.preventDefault();
          hintDetailsRef.current.open = !hintDetailsRef.current.open;
          if (hintDetailsRef.current.open) setHintUsed(true);
        }
        return;
      }
      if (result && key === 'enter' && (!target || target.tagName !== 'BUTTON' && target.tagName !== 'A' && target.tagName !== 'SUMMARY')) {
        event.preventDefault();
        setIndex((prev) => prev + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [intro, finished, data, index, result, mode]);

  const handleToggleOmranMessages = () => {
    const next = setOmranCMessagesEnabled(localMotivation, !localMotivation.messagesEnabled);
    saveMotivationStore(next, owner);
    setLocalMotivation(next);
    onMotivationStoreChange?.(next);
  };

  const handleRetrySameQuestion = () => {
    if (!canAlwaysPractice(localMotivation.recentConsecutiveErrors)) return;
    setResults((prev) => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
    setSocraticStage(1);
    setPending(undefined);
    setRetryNonce((r) => r + 1);
    questionStartedAtRef.current = Date.now();
  };

  const handleTagSessionMistake = (idx: number, mistakeId: string, cat: MistakeCategoryId) => {
    const updated = setMistakeEntryCategory(p.study?.notebook ?? emptyMasteryStore(), mistakeId, cat);
    onMasteryStoreChange?.(updated);
    setResults((prev) => {
      const existing = prev[idx];
      if (!existing) return prev;
      return { ...prev, [idx]: { ...existing, taggedCategory: cat } };
    });
  };

  const submit = (value: number) => {
    if (deadline && Date.now() >= deadline) { setSeconds(0); return; }
    if (results[index]) return;
    const item = items[index];
    const mission = data[index];
    const question = mission.questions[item.slot];
    const ok = question.answer === value;
    const answeredAt = new Date().toISOString();
    const elapsedMs = Math.max(100, Date.now() - questionStartedAtRef.current);
    const suspectedGuess = isSuspectedGuess(elapsedMs);
    const recordKey = `${item.id}.${item.slot}`;
    const isFreshItem = !p.records[recordKey];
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

    // Phase 4: record mastery evidence (with hint/guess signals) and Mistake Notebook entries
    let nextMastery = appendMasteryEvidence(p.study?.notebook ?? emptyMasteryStore(), {
      skillId: mapMissionToSkillId(item.id),
      missionId: item.id,
      itemKey: recordKey,
      ok,
      hintUsed,
      elapsedMs,
      suspectedGuess,
      isFreshItem,
      source: mode === 'review' ? 'review' : mode === 'sprint' ? 'sprint' : mode === 'placement' ? 'placement' : 'mission',
      answeredAt,
    });

    let loggedMistakeId: string | undefined;
    if (!ok) {
      const autoCategory = classifyMistakeCategory({
        timedOut: timed && seconds <= 10,
        rushed: suspectedGuess,
      });
      const added = appendMistakeEntry(nextMastery, {
        skillId: mapMissionToSkillId(item.id),
        missionId: item.id,
        slot: item.slot,
        prompt: question.prompt,
        questionId: question.questionId,
        category: autoCategory,
        studentClassified: false,
        remedialMissionId: item.id,
        lessonUrl: question.lessonUrl ?? mission.lessonUrl,
        createdAt: answeredAt,
      });
      nextMastery = added.store;
      loggedMistakeId = added.entry.id;
    } else if (mode === 'review' || mode === 'lesson') {
      nextMastery = resolveMistakesForMission(nextMastery, item.id, item.slot, answeredAt, question.questionId);
    }

    // Phase 5: update consecutive-error tracking (zero hearts, zero lock — used only for calm Omran-C support)
    const nextMotivation = recordMotivationAttemptOutcome(readMotivationStore(owner), ok);
    saveMotivationStore(nextMotivation, owner);
    setLocalMotivation(nextMotivation);
    onMotivationStoreChange?.(nextMotivation);
    setSocraticStage(1);

    commit({ ...next, study: { ...p.study, notebook: nextMastery } }, event);
    setResults(prev => ({
      ...prev,
      [index]: {
        value,
        correct: ok,
        gain: next.xp - p.xp,
        mistakeId: loggedMistakeId,
      },
    }));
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
        <div className="trip-score"><Trophy size={22}/>{n(correct)} {t('از', 'of')} {n(items.length)} · {n(p.xp - initialXp)} {t('امتیاز', 'XP')}</div>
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
                className={`min-h-[44px] min-w-[2.75rem] rounded-lg border px-1.5 text-xs font-extrabold tabular-nums transition-colors sm:min-h-[36px] sm:min-w-[2.25rem] ${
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
              className="ms-auto min-h-[44px] rounded-lg border border-[#0066D6]/35 bg-[#E5F2FF] px-3 py-1 text-xs font-extrabold text-[#0066D6] transition-colors hover:bg-[#D0E7FF] dark:bg-[#173B59] dark:text-[#64B5FF] sm:min-h-[36px]"
            >
              {t('دیدن خلاصه نتیجه', 'Finish & Summary')}
            </button>
          )}
        </div>
      )}

      <Answer key={`${index}-${retryNonce}`} q={question} fa={fa} result={result} submit={submit}
        pending={pending?.index === index ? pending : undefined}
        remember={(text, choice) => setPending({ index, text, choice })}/>
      {!result && mode === 'lesson' && <details ref={hintDetailsRef} onToggle={(e) => { if (e.currentTarget.open) setHintUsed(true); }}><summary><Lightbulb size={17}/>{t('یک راهنمایی می‌خواهم', 'Give me a hint')}</summary>
        <RichMathText text={mission.hint ?? mission.notes[0]}/>
        {mission.example && <div className="trip-example" dir="ltr"><RichMathText text={mission.example}/></div>}
      </details>}
      <p className="hidden items-center justify-center gap-2 pt-1 text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC] sm:flex" data-testid="session-keyboard-hint">
        <span>{fa ? 'میانبر کیبورد:' : 'Shortcuts:'}</span>
        {question.options && <kbd className="rounded border border-[#D5E3EE] bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-[#244766] dark:bg-[#102B42]">1–4</kbd>}
        {question.options && <span>{fa ? 'انتخاب گزینه' : 'select'}</span>}
        <kbd className="rounded border border-[#D5E3EE] bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-[#244766] dark:bg-[#102B42]">Enter</kbd>
        <span>{result ? (fa ? 'بعدی' : 'next') : (fa ? 'ثبت' : 'submit')}</span>
        {!result && mode === 'lesson' && (
          <>
            <kbd className="rounded border border-[#D5E3EE] bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-[#244766] dark:bg-[#102B42]">H</kbd>
            <span>{fa ? 'راهنما' : 'hint'}</span>
          </>
        )}
      </p>
      {result && (() => {
        const socraticLadder = !result.correct
          ? getProgressiveSocraticLadder(result.taggedCategory, question.prompt)
          : null;
        const showFullSolution =
          result.correct || !localMotivation.messagesEnabled || socraticStage >= 3;

        return (
          <div className={'trip-feedback ' + (result.correct ? 'correct' : 'incorrect')} role="status" ref={feedback}>
            <div className="trip-mentor">
              <img
                src={result.correct ? OMRAN_C_ASSETS.avatar : OMRAN_C_ASSETS.tutor}
                width="58"
                height="58"
                alt=""
              />
              <strong>
                {result.correct
                  ? t('درست حل کردی!', 'You got it!')
                  : localMotivation.messagesEnabled
                    ? t('بیا با راهنمای سه‌گام عمران‌سی پیش برویم', 'Let’s step through with Omran-C')
                    : t('پاسخ و راه‌حل کامل', 'Solution & review')}
              </strong>
              {result.correct && (
                <span>
                  <CircleCheckBig size={18}/>
                  {result.gain > 0 && '+' + n(result.gain)}
                </span>
              )}
              {!result.correct && (
                <button
                  type="button"
                  className="trip-m5-chip"
                  data-testid="session-mute-omran"
                  onClick={handleToggleOmranMessages}
                >
                  {localMotivation.messagesEnabled ? (
                    <>
                      <BellOff size={14} aria-hidden="true" />
                      <span>{t('خاموش کردن پیام‌ها', 'Mute Omran-C')}</span>
                    </>
                  ) : (
                    <>
                      <Bell size={14} aria-hidden="true" />
                      <span>{t('روشن کردن عمران‌سی', 'Enable Omran-C')}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {!result.correct && localMotivation.messagesEnabled && socraticLadder && (
              <div className="trip-m5-socratic" data-testid="session-socratic-ladder">
                <div className="trip-m5-socratic-meta">
                  <span className="trip-m5-unlimited-tag">
                    <InfinityIcon size={14} aria-hidden="true" />
                    <span>{t('تمرین همیشه آزاد · اشتباه هیچ محدودیتی ندارد', 'Unlimited practice · mistakes never lock you out')}</span>
                  </span>
                </div>

                {/* Stage 1: Short Clue */}
                <div className="trip-m5-socratic-step" data-testid="socratic-stage-1">
                  <span className="trip-m5-step-label">{t('گام ۱ · سرنخ عمران‌سی', 'Stage 1 · Omran-C Clue')}</span>
                  <p>{socraticLadder.clue[i]}</p>
                  {socraticStage === 1 && (
                    <button
                      type="button"
                      className="trip-m5-action-btn"
                      data-testid="socratic-reveal-explanation"
                      onClick={() => setSocraticStage(2)}
                    >
                      <Lightbulb size={15} aria-hidden="true" />
                      <span>{t('توضیح بیشتر (گام ۲)', 'More explanation (Stage 2)')}</span>
                    </button>
                  )}
                </div>

                {/* Stage 2: Conceptual Explanation */}
                {socraticStage >= 2 && (
                  <div className="trip-m5-socratic-step" data-testid="socratic-stage-2">
                    <span className="trip-m5-step-label">{t('گام ۲ · توضیح مفهومی', 'Stage 2 · Conceptual Explanation')}</span>
                    <p>{socraticLadder.explanation[i]}</p>
                    {socraticStage === 2 && (
                      <button
                        type="button"
                        className="trip-m5-action-btn"
                        data-testid="socratic-reveal-solution"
                        onClick={() => setSocraticStage(3)}
                      >
                        <BookOpen size={15} aria-hidden="true" />
                        <span>{t('نمایش حل کامل (گام ۳)', 'Show full solution (Stage 3)')}</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Stage 3 Lead */}
                {socraticStage >= 3 && (
                  <div className="trip-m5-socratic-step final" data-testid="socratic-stage-3">
                    <span className="trip-m5-step-label">{t('گام ۳ · حل کامل', 'Stage 3 · Full Solution')}</span>
                    <p>{socraticLadder.fullSolutionLead[i]}</p>
                  </div>
                )}
              </div>
            )}

            {showFullSolution && (
              <>
                <p dir={question.options ? 'auto' : 'ltr'} className="whitespace-pre-line">
                  <RichMathText text={question.solution}/>
                </p>
                {question.examTip && (
                  <p className="trip-tip">
                    <Lightbulb size={15}/>
                    <span><RichMathText text={question.examTip}/></span>
                  </p>
                )}
              </>
            )}

            {!result.correct && result.mistakeId && (
              <div className="trip-m4-ask-box" data-testid="session-mistake-classifier">
                <span className="trip-m4-ask-title">
                  <span>
                    {result.taggedCategory
                      ? t('علت خطا در دفترچهٔ اشتباهات ثبت شد و سرنخ عمران‌سی متناسب با آن به‌روز شد:', 'Root cause saved — Omran-C clue updated to match:')
                      : t('علت این اشتباه چه بود؟ انتخاب کن تا در دفترچه ثبت شود و سرنخ عمران‌سی دقیق‌تر شود:', 'What caused this mistake? Tag it to tailor Omran-C’s clue and log it:')}
                  </span>
                </span>
                <div className="trip-m4-ask-chips">
                  {MISTAKE_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`trip-m4-chip${result.taggedCategory === cat.id ? ' active' : ''}`}
                      aria-pressed={result.taggedCategory === cat.id}
                      data-testid={`session-mistake-cat-${cat.id}`}
                      onClick={() => handleTagSessionMistake(index, result.mistakeId!, cat.id)}
                    >
                      <span>{cat.label[i]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Reading url={question.lessonUrl ?? mission.lessonUrl} label={question.lessonLabel ?? mission.lessonLabel} fa={fa}/>
            <div className="trip-m5-feedback-actions">
              {!result.correct && !timed && (
                <button
                  type="button"
                  className="trip-m5-retry-btn"
                  data-testid="session-retry-same-question"
                  onClick={handleRetrySameQuestion}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>{t('تلاش مجدد روی همین سؤال (بدون محدودیت)', 'Try this question again (unlimited)')}</span>
                </button>
              )}
              {!result.correct && !timed && question.questionId && onPracticeSimilar && (
                <button
                  type="button"
                  className="trip-m5-retry-btn"
                  data-testid="session-practice-similar"
                  onClick={() => onPracticeSimilar(question.questionId!)}
                >
                  <Sparkles size={16} aria-hidden="true" />
                  <span>{t('تمرین سؤال مشابه', 'Practice similar question')}</span>
                </button>
              )}
              <button className="trip-primary" onClick={() => setIndex(index + 1)}>
                {index + 1 === items.length ? t('دیدن نتیجه', 'Results') : t('سؤال بعدی', 'Next question')}
                <Forward size={18}/>
              </button>
            </div>
          </div>
        );
      })()}
    </>;
  }
  const activeItem = items[index];
  const activeQuestion = activeItem ? data[index]?.questions[activeItem.slot] : undefined;
  const activeFacultyId = activeQuestion?.facultyId ?? data[index]?.facultyId;
  const activeBookmarkKey = activeItem
    ? bookmarkEntryKey(activeItem.id, activeItem.slot, activeQuestion?.questionId)
    : '';
  const activeBookmarked = activeBookmarkKey ? isBookmarked(bookmarks, activeBookmarkKey) : false;

  const handleToggleBookmark = () => {
    if (!activeItem || !activeQuestion) return;
    const { list } = toggleBookmark(bookmarks, {
      missionId: activeItem.id,
      slot: activeItem.slot,
      questionId: activeQuestion.questionId,
      prompt: activeQuestion.prompt,
    });
    setBookmarks(list);
    saveBookmarks(list, owner);
  };

  return <section className="trip-panel trip-session" data-ifi-faculty={activeFacultyId}>
    <div className="trip-row trip-session-head">
      <strong>{title}</strong>
      {deadline > 0 && !finished && <span dir="ltr"><Timer size={18}/>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}
      <div className="flex items-center gap-2">
        {!intro && !finished && activeQuestion && (
          <button
            type="button"
            data-testid="session-bookmark-btn"
            aria-pressed={activeBookmarked}
            aria-label={activeBookmarked ? t('حذف نشان این سؤال', 'Remove question bookmark') : t('نشان‌گذاری این سؤال', 'Bookmark this question')}
            onClick={handleToggleBookmark}
            className={activeBookmarked ? '!border-[#0864db] !bg-[#e5f2ff] !text-[#0864db] dark:!bg-[#173B59] dark:!text-[#78b9ff]' : undefined}
          >
            <Bookmark size={19} fill={activeBookmarked ? 'currentColor' : 'none'} />
          </button>
        )}
        <button type="button" aria-label={t('خروج و بازگشت به مسیر', 'Exit to path')} onClick={close}><X size={20}/></button>
      </div>
    </div>
    {saveError && <p role="alert">{t('ذخیرهٔ جلسه انجام نشد.', 'Session could not be saved.')}</p>}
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
