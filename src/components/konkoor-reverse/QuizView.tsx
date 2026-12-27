import { QuizSetup, modes } from './QuizSetup';
import { DiagramZoom } from '../journey/DiagramZoom';
import { answerFeedback } from '../journey/answerFeedback';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  XCircle,
  Zap,
} from 'lucide-react';
import { SUBJECT_MAP } from '../../data/konkoor_reverse/exam_meta';
import { QUESTION_BANK } from '../../data/konkoor_reverse/question_bank';
import { selectQuizSession } from '../../lib/konkoor_reverse/adaptive_engine';
import {
  buildSimulatorAttempts,
  clearQuizDraft,
  computeRemainingSeconds,
  isSimulatorExpired,
  loadQuizDraft,
  saveQuizDraft,
  type SessionAnswer,
} from '../../lib/konkoor_reverse/quiz_session';
import {
  calculateKonkoorPercent,
  formatDurationMMSS,
  toPersianDigits,
} from '../../lib/konkoor_reverse/scoring';
import { EngineeringDiagram } from './EngineeringDiagram';
import { MathExpr, RichText } from './RichText';
import { SUBJECT_TEXT_CLASS } from './theme_tokens';
import type {
  AttemptRecord,
  PersistedProgress,
  QuizMode,
  QuizQuestion,
  SubjectId,
} from '../../contracts/konkoor_reverse';

export interface QuizPreset {
  mode: QuizMode;
  subject?: SubjectId | 'all';
  subtopicId?: string | 'all';
  autoStart?: boolean;
  limit?: number;
  missedOnly?: boolean;
}

interface QuizViewProps {
  owner?: string | null;
  progress: PersistedProgress;
  preset: QuizPreset | null;
  onRecordAttempt: (attempt: AttemptRecord) => void;
  onRecordAttemptsBatch: (attempts: AttemptRecord[]) => void;
  onToggleBookmark: (questionId: string) => void;
  onLeave: () => void;
  onClearPreset: () => void;
}

const QUESTION_BY_ID = new Map(QUESTION_BANK.map((q) => [q.id, q]));
export function QuizView({
  owner = null,
  progress,
  preset,
  onRecordAttempt,
  onRecordAttemptsBatch,
  onToggleBookmark,
  onLeave,
  onClearPreset,
}: QuizViewProps) {
  const [selectedMode, setSelectedMode] = useState<QuizMode>('adaptive');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [selectedSubtopic, setSelectedSubtopic] = useState<string | 'all'>('all');
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, SessionAnswer>>({});
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);
  const [simDeadlineMs, setSimDeadlineMs] = useState<number | null>(null);
  const [simSecondsLeft, setSimSecondsLeft] = useState(0);
  const [questionElapsed, setQuestionElapsed] = useState(0);
  const [restoredBanner, setRestoredBanner] = useState(false);

  const [savedOnly, setSavedOnly] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [requested, setRequested] = useState<QuizPreset | null>(null);
  const discard = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const seenPreset = useRef<QuizPreset | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());
  const committedRef = useRef<boolean>(false);
  const hydratedOwnerRef = useRef<string | null | undefined>(undefined);

  // Idempotent finalization for simulator mode: commits all questions exactly once & locks inputs.
  const finalizeSimulator = useCallback(
    (questions: QuizQuestion[], answers: Record<string, SessionAnswer>) => {
      if (!committedRef.current) {
        committedRef.current = true;
        const attempts = buildSimulatorAttempts(questions, answers, Date.now());
        onRecordAttemptsBatch(attempts);
      }
      setFinished(true);
      clearQuizDraft(owner);
    },
    [onRecordAttemptsBatch, owner]
  );

  // Restore any unfinished owner-scoped draft on mount or owner change (refresh/suspend resilience).
  useEffect(() => {
    if (hydratedOwnerRef.current === owner) return;
    hydratedOwnerRef.current = owner;

    const draft = loadQuizDraft(owner);
    if (!draft) {
      setSessionQuestions(null);
      setFinished(false);
      setRestoredBanner(false);
      return;
    }

    const restoredQs = draft.questionIds
      .map((id) => QUESTION_BY_ID.get(id))
      .filter((q): q is QuizQuestion => Boolean(q));

    if (restoredQs.length === 0) {
      clearQuizDraft(owner);
      return;
    }

    setSelectedMode(draft.mode);
    setSelectedSubject(draft.subject);
    setSelectedSubtopic(draft.subtopicId);
    setSelectedYear(draft.year);
    setSessionQuestions(restoredQs);
    setCurrentIndex(Math.min(draft.currentIndex, restoredQs.length - 1));
    setSessionAnswers(draft.answers);
    setSimDeadlineMs(draft.deadlineMs);
    startedAtRef.current = draft.startedAtMs;
    questionStartRef.current = draft.questionStartedAtMs;
    committedRef.current = draft.committed;

    if (isSimulatorExpired(draft.mode, draft.deadlineMs)) {
      setSimSecondsLeft(0);
      finalizeSimulator(restoredQs, draft.answers);
    } else {
      setSimSecondsLeft(computeRemainingSeconds(draft.deadlineMs));
      setFinished(false);
      setRestoredBanner(true);
    }
  }, [owner, finalizeSimulator]);

  const startSession = useCallback(
    (
      mode: QuizMode,
      subject: SubjectId | 'all' = 'all',
      subtopicId: string | 'all' = 'all',
      year: number | 'all' = 'all',
      onlyBookmarks = savedOnly,
      presetOptions?: QuizPreset
    ) => {
      const limit = presetOptions?.limit ?? modes[mode].limit;
      const pool = onlyBookmarks ? QUESTION_BANK.filter(q => progress.bookmarkedIds.includes(q.id)) : QUESTION_BANK;
      const picked = selectQuizSession(pool, progress, {
        mode,
        subject,
        subtopicId,
        year,
        limit,
        missedOnly: presetOptions?.missedOnly,
      });
      if (picked.length === 0) return;

      const now = Date.now();
      const deadline = mode === 'simulator' ? now + picked.length * 120_000 : null;

      setSavedOnly(onlyBookmarks);
      setSelectedMode(mode);
      setSelectedSubject(subject);
      setSelectedSubtopic(subtopicId);
      setSelectedYear(year);
      setSessionQuestions(picked);
      setCurrentIndex(0);
      setSessionAnswers({});
      setShowHint(false);
      setFinished(false);
      setRestoredBanner(false);
      setSimDeadlineMs(deadline);
      setSimSecondsLeft(deadline ? picked.length * 120 : 0);
      setQuestionElapsed(0);
      startedAtRef.current = now;
      questionStartRef.current = now;
      committedRef.current = false;

      setRequested(null);
    },
    [progress, savedOnly]
  );

  // Persist active draft whenever answers or question index change.
  useEffect(() => {
    if (!sessionQuestions || finished) return;
    const saved = saveQuizDraft(
      {
        version: 1,
        mode: selectedMode,
        subject: selectedSubject,
        subtopicId: selectedSubtopic,
        year: selectedYear,
        questionIds: sessionQuestions.map((q) => q.id),
        currentIndex,
        answers: sessionAnswers,
        deadlineMs: simDeadlineMs,
        startedAtMs: startedAtRef.current,
        questionStartedAtMs: questionStartRef.current,
        committed: committedRef.current,
      },
      owner
    );
    setSaveFailed(!saved);
  }, [
    sessionQuestions,
    finished,
    selectedMode,
    selectedSubject,
    selectedSubtopic,
    selectedYear,
    currentIndex,
    sessionAnswers,
    simDeadlineMs,
    owner,
  ]);

  useEffect(() => {
    if (!preset || seenPreset.current === preset) return;
    seenPreset.current = preset;
    // The restore effect and a direct launch can happen in the same React commit.
    if (loadQuizDraft(owner) || committedRef.current) {
      setRequested(preset);
    } else if (preset.autoStart) {
      startSession(preset.mode, preset.subject, preset.subtopicId, 'all', false, preset);
    } else {
      setSelectedMode(preset.mode);
      setSelectedSubject(preset.subject ?? 'all');
      setSelectedSubtopic(preset.subtopicId ?? 'all');
      setSelectedYear('all');
    }
    onClearPreset();
  }, [preset, startSession, onClearPreset, owner]);

  const currentQuestion = sessionQuestions?.[currentIndex] ?? null;
  const currentAnswer = currentQuestion ? sessionAnswers[currentQuestion.id] : undefined;
  const isRevealed = Boolean(currentAnswer) && selectedMode !== 'simulator';

  // Wall-clock timer + visibility/focus resync so screen sleep never drifts the deadline.
  useEffect(() => {
    if (!sessionQuestions || finished || isRevealed) return;

    const syncClock = () => {
      const now = Date.now();
      setQuestionElapsed(Math.max(0, Math.floor((now - questionStartRef.current) / 1000)));
      if (selectedMode === 'simulator' && simDeadlineMs !== null) {
        const remaining = computeRemainingSeconds(simDeadlineMs, now);
        setSimSecondsLeft(remaining);
        if (remaining <= 0) {
          finalizeSimulator(sessionQuestions, sessionAnswers);
        }
      }
    };

    syncClock();
    const id = window.setInterval(syncClock, 500);
    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, [sessionQuestions, finished, isRevealed, selectedMode, simDeadlineMs, sessionAnswers, finalizeSimulator]);

  const isLocked =
    finished || isSimulatorExpired(selectedMode, simDeadlineMs) || isRevealed;

  const chooseOption = useCallback(
    (option: 1 | 2 | 3 | 4 | null) => {
      if (!currentQuestion || !sessionQuestions || finished) return;
      if (isSimulatorExpired(selectedMode, simDeadlineMs)) {
        finalizeSimulator(sessionQuestions, sessionAnswers);
        return;
      }
      if (selectedMode !== 'simulator' && sessionAnswers[currentQuestion.id]) return;

      const spent = Math.max(1, Math.floor((Date.now() - questionStartRef.current) / 1000));
      const isCorrect = option !== null && option === currentQuestion.correctOption;

      const ans: SessionAnswer = {
        questionId: currentQuestion.id,
        selectedOption: option,
        isCorrect,
        timeSpentSeconds: spent,
      };
      setSessionAnswers((prev) => ({ ...prev, [currentQuestion.id]: ans }));

      // Practice modes record immediately once per question; simulator commits all answers once on finish.
      if (selectedMode !== 'simulator') {
        answerFeedback(isCorrect);
        onRecordAttempt({
          questionId: currentQuestion.id,
          subject: currentQuestion.subject,
          subtopicId: currentQuestion.subtopicId,
          selectedOption: option,
          isCorrect,
          timeSpentSeconds: spent,
          timestamp: Date.now(),
          mode: selectedMode,
        });
      }
    },
    [
      currentQuestion,
      sessionQuestions,
      finished,
      selectedMode,
      simDeadlineMs,
      sessionAnswers,
      finalizeSimulator,
      onRecordAttempt,
    ]
  );

  const finishSession = useCallback(() => {
    if (!sessionQuestions) return;
    if (selectedMode === 'simulator') {
      finalizeSimulator(sessionQuestions, sessionAnswers);
      return;
    }
    setFinished(true);
    clearQuizDraft(owner);
  }, [sessionQuestions, selectedMode, finalizeSimulator, sessionAnswers, owner]);

  const exitSession = useCallback(() => {
    clearQuizDraft(owner);
    setRequested(null);
    setSelectedSubject('all');
    setSelectedYear('all');
    setSelectedSubtopic('all');
    setSavedOnly(false);
    setSessionQuestions(null);
    setFinished(false);
    setRestoredBanner(false);
  }, [owner]);

  const goToIndex = useCallback(
    (nextIdx: number) => {
      if (!sessionQuestions) return;
      if (nextIdx < 0 || nextIdx >= sessionQuestions.length) return;
      setCurrentIndex(nextIdx);
      setShowHint(false);
      setQuestionElapsed(0);
      questionStartRef.current = Date.now();
    },
    [sessionQuestions]
  );

  const goToNext = useCallback(() => {
    if (!sessionQuestions) return;
    if (currentIndex + 1 >= sessionQuestions.length) {
      finishSession();
      return;
    }
    goToIndex(currentIndex + 1);
  }, [sessionQuestions, currentIndex, finishSession, goToIndex]);

  useEffect(() => {
    if (!sessionQuestions || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === 'INPUT' ||
          t.tagName === 'SELECT' ||
          t.tagName === 'TEXTAREA' ||
          t.isContentEditable)
      ) {
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        chooseOption(Number(e.key) as 1 | 2 | 3 | 4);
      } else if (e.key === 'Enter' && !t?.closest('a,button,summary') && (currentAnswer || selectedMode === 'simulator')) {
        e.preventDefault();
        goToNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sessionQuestions, finished, currentAnswer, selectedMode, chooseOption, goToNext]);

  useEffect(() => {
    if (finished || !sessionQuestions) window.scrollTo({top: 0, behavior:'instant'});
    else {
      panel.current?.scrollIntoView({block: 'start', behavior: 'instant'});
      panel.current?.querySelector<HTMLElement>('[aria-current="step"]')?.scrollIntoView({block:'nearest',inline:'center'});
    }
  }, [sessionQuestions, currentIndex, finished]);

  useEffect(() => {
    if (isRevealed && !restoredBanner && feedback.current) {
      const node = feedback.current;
      if (node.getBoundingClientRect().top > window.innerHeight * .66) {
        node.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      }
    }
  }, [isRevealed, restoredBanner]);

  if (!sessionQuestions) {
    const pool = savedOnly ? QUESTION_BANK.filter(q => progress.bookmarkedIds.includes(q.id)) : QUESTION_BANK;
    const count = selectQuizSession(pool, progress, {
      mode: selectedMode, subject: selectedSubject, year: selectedYear, limit: modes[selectedMode].limit,
    }).length;
    return <QuizSetup mode={selectedMode} change={setSelectedMode}
      subject={selectedSubject} changeSubject={setSelectedSubject} year={selectedYear} changeYear={setSelectedYear}
      savedCount={progress.bookmarkedIds.length} saved={savedOnly} toggleSaved={() => setSavedOnly(!savedOnly)}
      count={count} start={() => startSession(selectedMode, selectedSubject, 'all', selectedYear)}/>;
  }

  // ================= SUMMARY SCREEN =================
  if (finished) {
    const total = sessionQuestions.length;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    for (const q of sessionQuestions) {
      const a = sessionAnswers[q.id];
      if (!a || a.selectedOption === null) skipped += 1;
      else if (a.isCorrect) correct += 1;
      else wrong += 1;
    }
    const pct = calculateKonkoorPercent(correct, wrong, total);

    return (
      <div className="space-y-6">
        <section className="kr-glass rounded-2xl p-5 sm:p-8 text-center space-y-4">
          <div className="text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
            کارنامه همین جلسه با نمره منفی واقعی کنکور
          </div>
          <div
            dir="ltr" data-testid="reverse-quiz-score"
            className={`text-4xl font-bold tabular-nums ${
              pct >= 40
                ? 'text-emerald-700 dark:text-emerald-300'
                : pct >= 0
                  ? 'text-[#98500E] dark:text-[#FFD78B]'
                  : 'text-rose-700 dark:text-rose-300'
            }`}
          >
            {toPersianDigits(pct)}٪
          </div>
          <div className="flex flex-wrap justify-center gap-5 text-sm pt-1">
            <span className="text-emerald-700 dark:text-emerald-300 font-semibold tabular-nums">
              درست: {toPersianDigits(correct)}
            </span>
            <span className="text-rose-700 dark:text-rose-300 font-semibold tabular-nums">
              غلط: {toPersianDigits(wrong)}
            </span>
            <span className="text-[#516B7E] dark:text-[#9AC0DC] font-semibold tabular-nums">
              نزده: {toPersianDigits(skipped)}
            </span>
          </div>
          <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] max-w-md mx-auto leading-6">
            محاسبهٔ درصد خالص
            <MathExpr
              display
              expr={`\\frac{3 \\times ${correct} - ${wrong}}{3 \\times ${total}} \\times 100 = ${pct}\\%`}
              className="my-2 text-sm text-[#102B42] dark:text-[#E6EDF3]"
            />
            هر سؤالی که غلط زدی یا رد کردی خودکار وارد صف مرور هوشمند شد.
          </div>
          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startSession('adaptive', selectedSubject, 'all', 'all', false)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066D6] dark:bg-[#1D67A0] px-5 min-h-[44px] text-sm font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              دور جدید رفع ضعف
            </button>
            <button
              type="button"
              onClick={exitSession}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] px-5 min-h-[44px] text-sm font-semibold text-[#102B42] dark:text-[#E6EDF3] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] transition-colors"
            >
              تغییر حالت آزمون
            </button>
          </div>
        </section>

        <section className="kr-glass rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#D5E3EE] dark:border-[#244766]">
            <h3 className="text-sm font-semibold text-[#102B42] dark:text-[#E6EDF3]">
              مرور سریع جواب‌های این جلسه
            </h3>
          </div>
          <div className="divide-y divide-[#EEF4F7] dark:divide-[#1E3952]">
            {sessionQuestions.map((q, idx) => {
              const a = sessionAnswers[q.id];
              const ok = a?.isCorrect;
              return (
                <div key={q.id} className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      dir={q.promptLtr ? 'ltr' : 'rtl'}
                      className={`text-base sm:text-sm font-semibold text-[#102B42] dark:text-[#E6EDF3] leading-7 flex-1 min-w-0 ${
                        q.promptLtr ? 'text-left' : 'text-right'
                      }`}
                    >
                      {toPersianDigits(idx + 1)}. <RichText text={q.prompt} />
                    </div>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        ok
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : a?.selectedOption
                            ? 'text-rose-700 dark:text-rose-300'
                            : 'text-[#516B7E] dark:text-[#9AC0DC]'
                      }`}
                    >
                      {ok ? 'درست' : a?.selectedOption ? 'غلط' : 'نزده'}
                    </span>
                  </div>
                  <div className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">
                    جواب درست:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-300 font-semibold">
                      گزینه {toPersianDigits(q.correctOption)} (
                      <RichText text={q.options[q.correctOption - 1]} />)
                    </strong>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#13314B] px-3.5 py-2.5 text-sm sm:text-xs leading-7 sm:leading-6 text-[#173B59] dark:text-[#CFE1EE]">
                    <RichText text={q.quickSolve} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // ================= ACTIVE QUESTION SCREEN =================
  const subj = SUBJECT_MAP[currentQuestion!.subject];
  const isBookmarked = progress.bookmarkedIds.includes(currentQuestion!.id);
  const progressPct = Math.round(((currentIndex + 1) / sessionQuestions.length) * 100);
  const answeredCount = Object.values(sessionAnswers).filter(
    (a) => a.selectedOption !== null
  ).length;

  return (
    <div ref={panel} className="kr-session max-w-3xl mx-auto space-y-4">
      {saveFailed && <p role="alert">ذخیرهٔ جلسه روی این دستگاه ممکن نشد. پیش از خروج فضا و مجوز ذخیره را بررسی کن.</p>}
      <dialog ref={discard} className="jy-dialog" aria-label="کنار گذاشتن جلسه">
        <form method="dialog">
          <h2>جلسه را کنار می‌گذاری؟</h2>
          <p>دیگر امکان ادامهٔ این جلسه را نداری. پاسخ‌های ثبت‌شده در گزارش می‌مانند.</p>
          <div>
            <button type="submit">ادامهٔ جلسه</button>
            <button className="jy-save" type="button" onClick={() => {
              discard.current?.close();
              if (isSimulatorExpired(selectedMode, simDeadlineMs)) {
                finalizeSimulator(sessionQuestions, sessionAnswers);
              } else if (requested) {
                startSession(requested.mode, requested.subject, requested.subtopicId, 'all', false, requested);
              } else exitSession();
            }}>{requested ? 'شروع تمرین جدید' : 'کنار گذاشتن'}</button>
          </div>
        </form>
      </dialog>
      {restoredBanner && (
        <div className="kr-restore rounded-xl border border-[#0066D6]/30 bg-[#E5F2FF] dark:border-[#64B5FF]/30 dark:bg-[#173B59] px-4 py-2.5 text-sm sm:text-xs text-[#102B42] dark:text-[#E6EDF3] flex items-center justify-between gap-2">
          <span>{requested ? 'جلسهٔ قبلی هنوز تمام نشده است.' : 'از آخرین سؤال ادامه بده.'}</span>
          <button
            type="button"
            onClick={() => { setRestoredBanner(false); setRequested(null); }}
            className="min-h-[44px] px-2 font-bold text-[#0066D6] dark:text-[#64B5FF] shrink-0"
          >
            ادامه
          </button>
          {requested && <button type="button" className="kr-text" onClick={() => discard.current?.showModal()}>تمرین جدید</button>}
        </div>
      )}

      {/* Top Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={onLeave} disabled={saveFailed} data-testid="reverse-leave"
            className="inline-flex items-center gap-1 min-h-[44px] px-2 -mr-2 text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3] font-medium whitespace-nowrap transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            ذخیره و خروج
          </button>
          <span className="font-semibold text-[#102B42] dark:text-[#E6EDF3] tabular-nums">
            سؤال {toPersianDigits(currentIndex + 1)} از {toPersianDigits(sessionQuestions.length)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[#516B7E] dark:text-[#9AC0DC] tabular-nums text-sm">
          <Clock className="w-4 h-4 text-[#0066D6] dark:text-[#64B5FF] shrink-0" />
          {selectedMode === 'simulator' ? (
            <span
              data-testid="reverse-sim-timer"
              className={`font-bold ${
                simSecondsLeft < 60 ? 'text-rose-700 dark:text-rose-300' : ''
              }`}
            >
              {formatDurationMMSS(simSecondsLeft)}
            </span>
          ) : (
            <span data-testid="reverse-practice-time" dir="ltr">
              {formatDurationMMSS(currentAnswer?.timeSpentSeconds ?? questionElapsed)} / {toPersianDigits(currentQuestion!.targetSeconds)}ث
            </span>
          )}
        </div>
      </div>

      <div className="h-2 sm:h-1.5 w-full rounded-full bg-[#E6EFF4] dark:bg-[#1E3A56] overflow-hidden">
        <div
          className="kr-fill h-full bg-[#0066D6] dark:bg-[#64B5FF]"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>

      {/* Simulator Quick Question Navigator */}
      {selectedMode === 'simulator' && (
        <div className="kr-tab-rail gap-1.5 py-0.5" aria-label="شماره سؤال‌های شبیه‌ساز">
          {sessionQuestions.map((q, idx) => {
            const ans = sessionAnswers[q.id];
            const isCurrent = idx === currentIndex;
            const hasChoice = ans && ans.selectedOption !== null;
            return (
              <button
                key={q.id}
                type="button"
                aria-current={isCurrent ? "step" : undefined} onClick={() => goToIndex(idx)}
                className={`min-w-[44px] min-h-[44px] rounded-xl text-xs font-bold tabular-nums border transition-colors ${
                  isCurrent
                    ? 'border-[#0066D6] bg-[#0066D6] text-white dark:border-[#64B5FF] dark:bg-[#1D67A0]'
                    : hasChoice
                      ? 'border-[#0066D6]/40 bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF]/40 dark:bg-[#173B59] dark:text-[#64B5FF]'
                      : 'border-[#D5E3EE] bg-white text-[#516B7E] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#9AC0DC]'
                }`}
              >
                {toPersianDigits(idx + 1)}
              </button>
            );
          })}
        </div>
      )}

      {/* Question Surface */}
      <article key={currentQuestion!.id} className="kr-glass rounded-2xl p-4 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-xs">
            <span className={`font-semibold ${SUBJECT_TEXT_CLASS[currentQuestion!.subject]}`}>
              {subj.shortName}
            </span>
            <span className="text-[#516B7E] dark:text-[#9AC0DC]">
              {currentQuestion!.subtopicLabel}
            </span>
            <span className="text-[#516B7E] dark:text-[#9AC0DC] tabular-nums">
              {currentQuestion!.controlCode} (تیپ س {toPersianDigits(currentQuestion!.questionNumber)})
            </span>
          </div>

          <button
            type="button"
            onClick={() => onToggleBookmark(currentQuestion!.id)}
            aria-label={isBookmarked ? 'حذف نشان سؤال' : 'نشان‌دار کردن سؤال'}
            aria-pressed={isBookmarked}
            className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
              isBookmarked
                ? 'border-[#D97706] dark:border-[#F59E0B] bg-[#FFF5DF] dark:bg-[#45351C] text-[#98500E] dark:text-[#FFD78B]'
                : 'border-[#D5E3EE] dark:border-[#244766] text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59]'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {currentQuestion!.contextPassage && (
          <div
            dir="ltr"
            className="rounded-xl bg-[#F8FAFC] dark:bg-[#13314B] p-4 text-base sm:text-sm leading-7 text-[#173B59] dark:text-[#CFE1EE] text-left"
          >
            {currentQuestion!.contextPassage}
          </div>
        )}

        <h3
          dir={currentQuestion!.promptLtr ? 'ltr' : 'rtl'}
          className={`text-[17px] sm:text-lg font-bold leading-8 text-[#102B42] dark:text-[#E6EDF3] ${
            currentQuestion!.promptLtr ? 'text-left font-sans' : 'text-right'
          }`}
        >
          <RichText text={currentQuestion!.prompt} />
        </h3>

        {currentQuestion!.diagramId && (
          <div className="rounded-xl bg-[#F8FAFC] dark:bg-[#13314B] p-3 sm:p-4">
            <div className="rounded-xl border border-[#D5E3EE] bg-white p-2 dark:border-[#244766]">
              <DiagramZoom fa><EngineeringDiagram diagramId={currentQuestion!.diagramId} /></DiagramZoom>
            </div>
          </div>
        )}

        {/* ELI5 Pre-answer Hint */}
        {selectedMode !== 'simulator' && !isRevealed && (
          <div>
            {!showHint ? (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:underline"
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                راهنمای حل
              </button>
            ) : (
              <div className="rounded-xl bg-[#E5F2FF] dark:bg-[#173B59] px-4 py-3 text-base sm:text-sm leading-7 text-[#102B42] dark:text-[#E6EDF3] flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-[#0066D6] dark:text-[#64B5FF] shrink-0 mt-1.5" />
                <span>
                  <RichText text={currentQuestion!.eli5Hint} />
                </span>
              </div>
            )}
          </div>
        )}

        {/* Options */}
        <div className="space-y-3 sm:space-y-2.5 pt-1">
          {currentQuestion!.options.map((optText, i) => {
            const optNum = (i + 1) as 1 | 2 | 3 | 4;
            const isPicked = currentAnswer?.selectedOption === optNum;
            const isRight = currentQuestion!.correctOption === optNum;

            let classes =
              'border-[#C5D6E0] dark:border-[#395570] bg-white dark:bg-[#102B42] hover:border-[#0066D6] dark:hover:border-[#64B5FF] hover:bg-[#F8FAFC] dark:hover:bg-[#173B59] text-[#102B42] dark:text-[#E6EDF3]';
            if (isRevealed) {
              if (isRight) {
                classes =
                  'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
              } else if (isPicked && !isRight) {
                classes =
                  'border-rose-600 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
              } else {
                classes =
                  'border-[#D5E3EE] dark:border-[#244766] bg-[#F8FAFC] dark:bg-[#13314B] text-[#516B7E] dark:text-[#9AC0DC]';
              }
            } else if (isPicked) {
              classes =
                'border-[#0066D6] dark:border-[#64B5FF] bg-[#E5F2FF] dark:bg-[#173B59] text-[#102B42] dark:text-[#E6EDF3]';
            }

            return (
              <button
                key={optNum}
                type="button"
                disabled={isLocked} aria-pressed={isPicked}
                data-testid={`reverse-quiz-opt-${optNum}`}
                onClick={() => chooseOption(optNum)}
                className={`w-full rounded-xl border p-3.5 sm:p-4 min-h-[54px] text-base sm:text-sm font-medium transition-colors flex items-center justify-between gap-3 ${classes}`}
              >
                <div
                  className={`flex items-center gap-3 flex-1 min-w-0 ${
                    currentQuestion!.optionsLtr ? 'flex-row-reverse justify-end' : ''
                  }`}
                >
                  <span
                    className={`w-8 h-8 sm:w-7 sm:h-7 rounded-lg text-sm sm:text-xs font-bold flex items-center justify-center shrink-0 tabular-nums border ${
                      isRevealed && isRight
                        ? 'bg-[#15803D] text-white border-emerald-600 dark:border-emerald-500'
                        : isRevealed && isPicked && !isRight
                          ? 'bg-[#B91C1C] text-white border-rose-600 dark:border-rose-500'
                          : isPicked
                            ? 'bg-[#0066D6] dark:bg-[#1D67A0] text-white border-[#0066D6] dark:border-[#64B5FF]'
                            : 'bg-[#F8FAFC] dark:bg-[#13314B] text-[#516B7E] dark:text-[#9AC0DC] border-[#D5E3EE] dark:border-[#244766]'
                    }`}
                  >
                    {currentQuestion!.optionsLtr ? String(optNum) : toPersianDigits(optNum)}
                  </span>
                  <span
                    dir={currentQuestion!.optionsLtr ? 'ltr' : 'rtl'}
                    className={`leading-7 sm:leading-6 min-w-0 ${
                      currentQuestion!.optionsLtr ? 'text-left text-sm' : 'text-right'
                    }`}
                  >
                    <RichText text={optText} />
                  </span>
                </div>

                {isRevealed && isRight && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                )}
                {isRevealed && isPicked && !isRight && (
                  <XCircle className="w-5 h-5 text-rose-700 dark:text-rose-300 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Plain-Language Feedback */}
        {isRevealed && (
          <div ref={feedback} role="status" className="kr-answer pt-4 border-t border-[#D5E3EE] dark:border-[#244766] space-y-4">
            <div className="text-base sm:text-sm font-bold">
              <span
                className={
                  currentAnswer?.isCorrect
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-rose-700 dark:text-rose-300'
                }
              >
                {currentAnswer?.isCorrect
                  ? 'آفرین! دقیق زدی.'
                  : currentAnswer?.selectedOption === null
                    ? 'سؤال را رد کردی. الان قدم‌به‌قدم یادش می‌گیری:'
                    : `غلط زدی. جواب درست گزینه ${toPersianDigits(currentQuestion!.correctOption)} بود.`}
              </span>
            </div>

            <div className="rounded-xl bg-[#E5F2FF] dark:bg-[#173B59] p-4 space-y-2.5">
              <div className="text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF]">
                توضیح ساده از صفر تا جواب:
              </div>
              <ol className="space-y-2">
                {currentQuestion!.stepByStep.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-base sm:text-sm leading-7 text-[#102B42] dark:text-[#E6EDF3]"
                  >
                    <span className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-white dark:bg-[#102B42] text-[#0066D6] dark:text-[#64B5FF] text-xs font-bold flex items-center justify-center shrink-0 mt-1 tabular-nums">
                      {toPersianDigits(idx + 1)}
                    </span>
                    <span className="min-w-0">
                      <RichText text={step} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#FFF5DF] dark:bg-[#45351C] p-4 sm:p-3.5 text-sm sm:text-xs leading-7 sm:leading-6 text-[#7A400B] dark:text-[#FFE09E]">
                <div className="font-semibold flex items-center gap-1.5 mb-1 text-[#98500E] dark:text-[#FFD78B]">
                  <AlertTriangle className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                  چرا ممکن است اینجا اشتباه کنی؟
                </div>
                <RichText text={currentQuestion!.trapWarning} />
              </div>
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-4 sm:p-3.5 text-sm sm:text-xs leading-7 sm:leading-6 text-emerald-900 dark:text-emerald-100">
                <div className="font-semibold flex items-center gap-1.5 mb-1 text-emerald-700 dark:text-emerald-300">
                  <Zap className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" />
                  خلاصه یک‌خطی سر جلسه
                </div>
                <RichText text={currentQuestion!.quickSolve} />
              </div>
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#D5E3EE] dark:border-[#244766]">
          <span className="text-xs text-[#516B7E] dark:text-[#9AC0DC] hidden sm:inline">
            {selectedMode === 'simulator'
              ? `پاسخ داده‌شده: ${toPersianDigits(answeredCount)} از ${toPersianDigits(sessionQuestions.length)} · کلیدهای ۱ تا ۴`
              : 'میان‌بر کیبورد: کلید ۱ تا ۴ برای انتخاب گزینه، Enter برای سؤال بعدی'}
          </span>
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto sm:mr-auto">
            {selectedMode === 'simulator' && currentIndex > 0 && (
              <button
                type="button"
                onClick={() => goToIndex(currentIndex - 1)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5D6E0] dark:border-[#395570] px-4 min-h-[46px] text-sm font-semibold text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] hover:text-[#102B42] dark:hover:text-[#E6EDF3] transition-colors whitespace-nowrap"
              >
                <ArrowRight className="w-4 h-4" />
                قبلی
              </button>
            )}
            {!currentAnswer && selectedMode !== 'simulator' && (
              <button
                type="button"
                onClick={() => chooseOption(null)}
                className="flex-1 sm:flex-initial rounded-xl border border-[#C5D6E0] dark:border-[#395570] px-4 min-h-[46px] text-sm font-semibold text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] hover:text-[#102B42] dark:hover:text-[#E6EDF3] transition-colors whitespace-nowrap"
              >
                رد کردن
              </button>
            )}
            {selectedMode === 'simulator' && currentAnswer?.selectedOption && (
              <button
                type="button"
                onClick={() => chooseOption(null)}
                className="flex-1 sm:flex-initial rounded-xl border border-[#C5D6E0] dark:border-[#395570] px-4 min-h-[46px] text-sm font-semibold text-[#516B7E] dark:text-[#9AC0DC] hover:bg-[#F2F6FA] dark:hover:bg-[#173B59] transition-colors whitespace-nowrap"
              >
                پاک کردن گزینه
              </button>
            )}
            <button
              type="button"
              data-testid="reverse-quiz-next"
              disabled={!currentAnswer && selectedMode !== 'simulator'}
              onClick={goToNext}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066D6] dark:bg-[#1D67A0] px-5 min-h-[46px] text-base sm:text-sm font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F] disabled:opacity-40 transition-colors whitespace-nowrap"
            >
              {currentIndex + 1 >= sessionQuestions.length
                ? selectedMode === 'simulator'
                  ? 'پایان و ثبت کارنامه'
                  : 'دیدن کارنامه'
                : 'سؤال بعدی'}
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
      <button type="button" className="kr-discard" onClick={() => discard.current?.showModal()}>کنار گذاشتن جلسه</button>
    </div>
  );
}
