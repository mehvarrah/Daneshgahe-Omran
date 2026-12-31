import { examCourseProgress } from '../../lib/journey/exam_course';
import { SessionAchievement } from './SessionAchievement';
import { useJourneyOwner } from './useJourneyOwner';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bell, BellOff, BookOpen, Check, ChevronLeft, ChevronRight, CircleCheckBig, Infinity as InfinityIcon, Lightbulb, RotateCcw, Timer, Trophy, X } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { loadMission, missionTitle, type Item, type Mission } from '../../lib/journey/missions';
import { plan, recordAnswer, type Progress } from '../../lib/journey/progress';
import { MISTAKE_CATEGORIES, type MistakeCategoryId } from '../../data/journey/journey_mastery_catalog';
import { OMRAN_C_ASSETS } from '../../data/journey/journey_mascot_assets';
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
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import { RichMathText, TextbookMath } from '../lesson/TextbookMath';
import { similarItem } from '../../lib/journey/question_practice';
import { Answer } from './Answer';
import { answerFeedback } from './answerFeedback';
import { QuestionCoach, Solution } from './QuestionCoach';
import { SaveQuestion } from './QuestionBookmarks';

import { sessionKey, type SessionDraft } from '../../lib/journey/session_draft';
import {
  mapArshadSubjectToReverse,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';
import { removeSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { ZeroPaperToolbox } from '../konkoor-reverse/ZeroPaperToolbox';

export type Run = SessionDraft['run'];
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
  onOpenMistakes?: () => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
};
type Response = {
  value: number;
  correct: boolean;
  gain: number;
  mistakeId?: string;
  taggedCategory?: MistakeCategoryId;
};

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
  onOpenMistakes,
  onOpenReverse,
}: SessionProps) {
  const { mode } = run;
  const [items, setItems] = useState(run.items);
  const assisted = mode === 'lesson' || mode === 'review';
  const owner = useJourneyOwner();
  const timed = mode === 'sprint';
  const [data, setData] = useState<Mission[]>([]);
  const [error, fail] = useState(false);
  const [retry, retryLoad] = useState(0);
  const [index, setIndex] = useState(resume?.index ?? 0);
  const [intro, showIntro] = useState(resume?.intro ?? (mode !== 'review' && !run.fromTopicPractice));
  const [results, setResults] = useState<Record<number, Response>>(resume?.results ?? {});
  const [deadline, setDeadline] = useState(resume?.deadline ?? 0);
  const [seconds, setSeconds] = useState(() => deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : 300);
  const [initial] = useState(p);
  const [hintStages, setHintStages] = useState<Record<number, number>>(
    () => resume?.hintStages ?? (resume?.hintUsed ? { [index]: 1 } : {})
  );
  const hintUsed = !!hintStages[index];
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
      run: { ...run, items }, index, results, intro, deadline, initialXp, socraticStage, hintUsed, hintStages,
      pending: !results[index] && pending?.index === index ? pending : undefined,
    };
    setSaveError(!saveValidatedJson(sessionKey(owner), snapshot));
  }, [owner, run, items, hintStages, index, results, intro, deadline, initialXp, socraticStage, hintUsed, pending, finished]);

  const [retryNonce, setRetryNonce] = useState(0);
  const [localMotivation, setLocalMotivation] = useState<MotivationStore>(
    () => motivationStore ?? readMotivationStore(owner)
  );
  const questionStartedAtRef = useRef<number>(Date.now());
  const feedback = useRef<HTMLDivElement>(null);
  const finishConfirmRef = useRef<HTMLDialogElement>(null);
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => fa ? a : b;
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });
  const Forward = fa ? ChevronLeft : ChevronRight;
  const resultEntries = Object.values(results);
  const answeredCount = resultEntries.length;
  const unansweredCount = items.length - answeredCount;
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
      setPending(undefined);
      setSocraticStage(1);
    }
  }, [index, intro, finished]);
  useEffect(() => {
    if (result) feedback.current?.scrollIntoView({ block: 'start' });
  }, [result]);

  const revealHint = () => setHintStages(prev => ({ ...prev, [index]: Math.min(3, (prev[index] ?? 0) + 1) }));
  const nextButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (intro || finished || !data[index]) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing || event.repeat) return;
      if (document.querySelector('dialog[open], [role="dialog"]')) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input,textarea,select,[contenteditable=true]')) return;
      if (!result && assisted && ['h','ا','ه'].includes(event.key.toLowerCase())) {
        event.preventDefault();
        revealHint();
      }
      if (result && event.key === 'Enter' && !target?.closest('button,a,summary')) {
        event.preventDefault();
        nextButton.current?.click();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [intro, finished, data, index, result, assisted]);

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
    // The correction and correct option have already been shown on a retry.
    setHintStages(prev => ({ ...prev, [index]: Math.max(1, prev[index] ?? 0) }));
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
    if (assisted) answerFeedback(ok);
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
    const baseMotivation = p.study?.motivation ?? localMotivation ?? readMotivationStore(owner);
    const nextMotivation = recordMotivationAttemptOutcome(baseMotivation, ok);
    saveMotivationStore(nextMotivation, owner);
    setLocalMotivation(nextMotivation);
    setSocraticStage(1);

    commit({ ...next, study: { ...p.study, notebook: nextMastery, motivation: nextMotivation } }, event);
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
    if (data.length !== items.length) return <p role="status">{t('در حال آماده‌سازی تمرین…', 'Preparing your practice…')}</p>;
    if (finished) {
      const now = new Date();
      const after = plan(p, now);
      const nextTitle = run.examCourseSubject
        ? examCourseProgress(run.examCourseSubject, p, now).next?.title[i]
        : after.next && missionTitle(after.next)[i];
      const before = plan(initial, now);
      const built = after.chapter !== before.chapter || (!after.next && !!before.next);
      const celebrate = seconds !== 0 && items.length > 0 && (built || correct === items.length);
      return <div className="trip-result">
        {celebrate ? <SessionAchievement/> :
          <img src="/images/omran-c/review.webp" alt="" width="320" height="240"/>}
        <h1>{seconds === 0 ? t('زمان تمام شد', 'Time’s up') : built ? t('یک قطعهٔ پل ساختی!', 'A new bridge panel!') :
          correct === items.length ? t('عالی بود، مهندس!', 'Great work, engineer!') : t('یک قدم جلوتر رفتی', 'One step further')}</h1>
        <div className="trip-score"><Trophy size={22}/>{n(correct)} {t('از', 'of')} {n(items.length)} · {n(p.xp - initialXp)} {t('امتیاز', 'XP')}</div>
        {mode === 'placement' && <p>{t('برای هر پاسخ درست از همان مأموریت پایه عبور کردی.', 'You placed out of each foundation mission you answered correctly.')}</p>}
        {resultEntries.some(r => !r.correct) && <p>{t('سؤال‌هایی که اشتباه جواب دادی در بخش رفع اشتباه‌ها منتظر تو هستند.',
          'You can try missed questions again under Fix mistakes.')}</p>}
        {nextTitle && <p>{t('قدم بعدی', 'Up next')} · <strong>{nextTitle}</strong></p>}
        <button className="trip-primary" onClick={close}>{t('برگشت به مسیر', 'Back to path')}<Forward size={18}/></button>
        {(onOpenMistakes || (run.examCourseSubject && onOpenReverse)) && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            {resultEntries.some(r => !r.correct) && onOpenMistakes && (
              <button
                type="button"
                className="trip-text"
                data-testid="session-result-mistakes"
                onClick={onOpenMistakes}
              >
                {t('رفع اشتباه در دفترچه', 'Repair in mistake notebook')}
              </button>
            )}
            {run.examCourseSubject && onOpenReverse && (() => {
              const rev = mapArshadSubjectToReverse(run.examCourseSubject);
              return (
                <button
                  type="button"
                  className="trip-text"
                  data-testid="session-result-reverse"
                  onClick={() => onOpenReverse(rev.gamesLink)}
                >
                  {t(rev.gamesLabelFa, rev.gamesLabelEn)}
                </button>
              );
            })()}
          </div>
        )}
        {timed && items.map(({id, slot}, j) => {
          const question = data[j].questions[slot];
          const response = results[j];
          return <details key={`${id}-${slot}-${j}`} data-ifi-faculty={question.facultyId ?? data[j].facultyId}><summary>{missionTitle(id)[i]} · {!response ? t('بی‌پاسخ', 'Unanswered') : response.correct ? t('درست', 'Correct') : t('نیاز به مرور', 'Review')}</summary>
            <p dir={question.english && !/[\u0600-\u06FF]/.test(question.prompt) ? 'ltr' : fa ? 'rtl' : 'ltr'}><RichMathText text={question.prompt}/></p>
            {response && <p>{t('پاسخ تو', 'Your answer')} · <RichMathText text={question.options?.[response.value] ?? String(response.value)}/></p>}
            <p>{t('پاسخ درست', 'Correct answer')} · <RichMathText text={question.options?.[question.answer] ?? String(question.answer)}/></p>
            <p dir={fa && /[\u0600-\u06FF]/.test(question.solution ?? '') ? 'rtl' : 'ltr'}><RichMathText text={question.solution}/></p>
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
    const similar = assisted && result && !result.correct && items.length < 200
      ? similarItem(item, question, items.filter((_, idx) => !!results[idx])) : undefined;
    const ahead = items.findIndex((_, idx) => idx > index && !results[idx]);
    const next = answeredCount === items.length ? items.length :
      ahead >= 0 ? ahead : items.findIndex((_, idx) => !results[idx]);
    function trySimilar(other: Item) {
      const existing = items.findIndex(it => it.id === other.id && it.slot === other.slot);
      if (existing >= 0) setIndex(existing);
      else {
        setItems([...items, other]);
        setIndex(items.length);
      }
    }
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
      <div className="qp-row qp-title">
        <div><strong>{mission.title[i]}</strong>
          <BilingualSubtitle langMode={langMode} fa={mission.title[0]} en={mission.title[1]}/>
        </div>
        <small data-testid="session-question-counter">{n(index + 1)} {t('از', 'of')} {n(items.length)}</small>
        {mode !== 'placement' && <SaveQuestion session item={item} p={p} commit={commit} fa={fa}/>}
      </div>
      <div className="qp-progress" role="progressbar" aria-valuenow={answeredCount} aria-valuemin={0}
        aria-valuemax={items.length} aria-label={t('سؤال‌های پاسخ‌داده‌شده', 'Questions answered')}>
        <div style={{ transform: `scaleX(${answeredCount / items.length})` }}/>
      </div>

      {/* Multi-question jump navigator for full Konkoor missions (15–30 Qs) */}
      {mode === 'lesson' && items.length > 5 && (
        <details key={index} className="qp-jump">
        <summary>{t('انتخاب سؤال', 'Jump to question')}</summary>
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
              data-testid="session-finish-summary"
              onClick={() => unansweredCount > 0
                ? finishConfirmRef.current?.showModal()
                : setIndex(items.length)}
              className="ms-auto rounded-lg border border-[#0066D6]/35 bg-[#E5F2FF] px-2.5 py-1 text-xs font-extrabold text-[#0066D6] transition-colors hover:bg-[#D0E7FF] dark:bg-[#173B59] dark:text-[#64B5FF]"
            >
              {t('دیدن خلاصه نتیجه', 'Finish & Summary')}
            </button>
          )}
        </div>
        </details>
      )}

      <Answer item={item} key={`${index}-${retryNonce}`} q={question} fa={fa} result={result} submit={submit}
        pending={pending?.index === index ? pending : undefined}
        remember={(text, choice) => setPending({ index, text, choice })}/>
      {!result && assisted && <QuestionCoach item={item} mission={mission} q={question} fa={fa}
        stage={hintStages[index] ?? 0}
        reveal={revealHint}/>}
      <p className="hidden items-center justify-center gap-2 pt-1 text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC] sm:flex" data-testid="session-keyboard-hint">
        <span>{fa ? 'میانبر کیبورد:' : 'Shortcuts:'}</span>
        {question.options && <kbd className="rounded border border-[#D5E3EE] bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-[#244766] dark:bg-[#102B42]">1–4</kbd>}
        {question.options && <span>{fa ? 'انتخاب گزینه' : 'select'}</span>}
        <kbd className="rounded border border-[#D5E3EE] bg-white px-1.5 py-0.5 font-mono text-[11px] dark:border-[#244766] dark:bg-[#102B42]">Enter</kbd>
        <span>{result ? (fa ? 'بعدی' : 'next') : (fa ? 'ثبت' : 'submit')}</span>
        {!result && assisted && (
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
                <span className="qp-earned" data-testid="session-earned">
                  <CircleCheckBig size={18} aria-hidden="true"/>
                  {result.gain > 0 && <bdi dir="ltr">+{n(result.gain)} XP</bdi>}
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
                <Solution q={question} mission={mission} item={item} fa={fa}/>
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
              {similar && <button className="qp-tool" data-testid="session-practice-similar" onClick={() => trySimilar(similar)}>
                {t('تمرین مشابه', 'Similar problem')}<Forward size={18}/>
              </button>}
              <button ref={nextButton} className="trip-primary" onClick={() => setIndex(next)}>
                {next === items.length ? t('دیدن نتیجه', 'Results') : t('سؤال بعدی', 'Next question')}
                <Forward size={18}/>
              </button>
            </div>
          </div>
        );
      })()}
    </>;
  }
  const activeFacultyId = data[index]?.questions[items[index]?.slot]?.facultyId ?? data[index]?.facultyId;
  return <section className="trip-panel trip-session" data-ifi-faculty={activeFacultyId}>
    <div className="trip-row trip-session-head">
      <strong>{title}</strong>
      {deadline > 0 && !finished && <span dir="ltr"><Timer size={18}/>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</span>}
      <button type="button" aria-label={t('خروج و بازگشت به مسیر', 'Exit to path')} onClick={close}><X size={20}/></button>
    </div>
    {saveError && <p role="alert">{t('ذخیرهٔ جلسه انجام نشد.', 'Session could not be saved.')}</p>}
    {content()}
    <dialog ref={finishConfirmRef} className="jy-dialog"
      aria-label={t('تأیید دیدن خلاصه نتیجه', 'Confirm finish and summary')}
      data-testid="session-finish-confirm-dialog">
      <form method="dialog">
        <h2>{t('جلسه را همین‌جا تمام می‌کنی؟', 'End the session here?')}</h2>
        <p>{t(
          `هنوز ${n(unansweredCount)} سؤال بی‌پاسخ داری. با دیدن خلاصه نتیجه، جلسه تمام و پیش‌نویس آن پاک می‌شود و دیگر نمی‌توانی به سؤال‌های بی‌پاسخ برگردی.`,
          `You still have ${unansweredCount} unanswered question(s). Viewing the summary ends the session, clears its draft, and you cannot return to the unanswered questions.`
        )}</p>
        <div>
          <button type="submit" data-testid="session-finish-cancel">{t('ادامهٔ جلسه', 'Keep going')}</button>
          <button className="jy-save" type="button" data-testid="session-finish-confirm"
            onClick={() => { finishConfirmRef.current?.close(); setIndex(items.length); }}>
            {t('دیدن خلاصه نتیجه', 'Finish & Summary')}
          </button>
        </div>
      </form>
    </dialog>
    {!intro && !finished && <ZeroPaperToolbox />}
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
