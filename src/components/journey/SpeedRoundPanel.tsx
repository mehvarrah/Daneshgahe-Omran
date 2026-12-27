import { useJourneyOwner } from './useJourneyOwner';
import { shouldIgnoreShortcut } from '../../lib/ui/keyboard_shortcut';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import type { Goal } from '../../data/journey';
import { ARSHAD_1264_SUBJECTS, type ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { formatCountdown, toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import type { PracticeCard, PracticeSourceFilter, PracticeState } from '../../lib/journey/practice_studio';
import {
  SPEED_ROUND_PRESETS,
  appendSpeedRoundHistory,
  buildSpeedRoundCards,
  countSpeedRoundPool,
  defaultNegativeMarkingForGoal,
  evaluateSpeedRound,
  getBestSpeedScore,
  readSpeedRoundHistory,
  type SpeedRoundHistoryEntry,
  type SpeedRoundPreset,
  type SpeedRoundReport,
} from '../../lib/journey/speed_round';
import { RichMathText } from '../lesson/TextbookMath';
import { NativeEnglishExamCard } from './NativeEnglishExamCard';
import { NativeTechnicalExamCard } from './NativeTechnicalExamCard';

interface SpeedRoundPanelProps {
  fa: boolean;
  goal: Goal;
  state: PracticeState;
  source: PracticeSourceFilter;
  subject: ArshadSubjectId | 'all';
  onChangeSource: (next: PracticeSourceFilter) => void;
  onChangeSubject: (next: ArshadSubjectId | 'all') => void;
  onSyncResults: (
    results: ReadonlyArray<{ card: PracticeCard; result: 'correct' | 'wrong'; elapsedSeconds: number }>
  ) => void;
  onOpenMistakeBox: () => void;
}

export const SpeedRoundPanel: React.FC<SpeedRoundPanelProps> = ({
  fa,
  goal,
  state,
  source,
  subject,
  onChangeSource,
  onChangeSubject,
  onSyncResults,
  onOpenMistakeBox,
}) => {
  const owner = useJourneyOwner();
  const t = useCallback((a: string, b: string) => (fa ? a : b), [fa]);
  const num = useCallback((v: number | string) => toLocaleDigits(v, fa), [fa]);

  const [presetId, setPresetId] = useState<SpeedRoundPreset['id']>('flash_5');
  const [negativeMarking, setNegativeMarking] = useState<boolean>(() =>
    defaultNegativeMarkingForGoal(goal)
  );
  const [mistakesOnly, setMistakesOnly] = useState(false);
  const [history, setHistory] = useState<SpeedRoundHistoryEntry[]>(() => readSpeedRoundHistory(owner));

  // Active round state
  const [cards, setCards] = useState<PracticeCard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | undefined>>({});
  const [riskyFlags, setRiskyFlags] = useState<Record<string, boolean | undefined>>({});
  const [remainingSec, setRemainingSec] = useState(0);
  const [report, setReport] = useState<SpeedRoundReport | null>(null);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  const roundStartedAtRef = useRef<number>(0);
  const deadlineAtRef = useRef<number>(0);
  const limitSecRef = useRef<number>(0);
  const cardEnteredAtRef = useRef<number>(0);
  const timeByCardRef = useRef<Record<string, number>>({});
  const finishedRef = useRef<boolean>(false);

  const activePreset =
    SPEED_ROUND_PRESETS.find((p) => p.id === presetId) ?? SPEED_ROUND_PRESETS[0];

  const eligibleCount = useMemo(
    () => countSpeedRoundPool(state, { source, subjectId: subject, mistakesOnly }),
    [state, source, subject, mistakesOnly]
  );

  const mistakesPoolCount = useMemo(
    () => countSpeedRoundPool(state, { source, subjectId: subject, mistakesOnly: true }),
    [state, source, subject]
  );

  const bestScore = useMemo(() => getBestSpeedScore(history, negativeMarking), [history, negativeMarking]);

  const flushCurrentCardTime = useCallback((activeCard: PracticeCard | undefined) => {
    if (!activeCard) return;
    const spent = Math.max(0, (Date.now() - cardEnteredAtRef.current) / 1000);
    timeByCardRef.current[activeCard.id] = (timeByCardRef.current[activeCard.id] ?? 0) + spent;
    cardEnteredAtRef.current = Date.now();
  }, []);

  const finishRound = useCallback(
    (
      roundCards: readonly PracticeCard[],
      roundAnswers: Record<string, number | undefined>,
      roundFlags: Record<string, boolean | undefined>,
      currentIdx: number
    ) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      flushCurrentCardTime(roundCards[currentIdx]);

      const totalElapsed = Math.max(
        1,
        Math.min(
          limitSecRef.current || Number.MAX_SAFE_INTEGER,
          Math.round((Date.now() - roundStartedAtRef.current) / 1000)
        )
      );
      const evaluated = evaluateSpeedRound(
        roundCards,
        roundAnswers,
        roundFlags,
        timeByCardRef.current,
        { negativeMarkingUsed: negativeMarking, totalElapsedSeconds: totalElapsed }
      );
      setReport(evaluated);
      setExpandedItemId(null);

      // Sync answered cards back to Mistake Box & Pattern Radar
      const answeredForSync = evaluated.items
        .filter((item) => item.status !== 'blank')
        .map((item) => ({
          card: item.card,
          result: item.status === 'correct' ? ('correct' as const) : ('wrong' as const),
          elapsedSeconds: item.elapsedSeconds,
        }));
      if (answeredForSync.length > 0) {
        onSyncResults(answeredForSync);
      }

      // Persist round history
      const entry: SpeedRoundHistoryEntry = {
        id: `sr_${Date.now()}`,
        completedAt: new Date().toISOString(),
        presetId,
        subjectId: subject,
        source,
        total: evaluated.total,
        correct: evaluated.correct,
        wrong: evaluated.wrong,
        blank: evaluated.blank,
        rawPercent: evaluated.rawPercent,
        sanjeshPercent: evaluated.sanjeshPercent,
        negativeMarkingUsed: negativeMarking,
        elapsedSeconds: totalElapsed,
      };
      setHistory(appendSpeedRoundHistory(entry, owner));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [flushCurrentCardTime, negativeMarking, onSyncResults, presetId, source, subject]
  );

  // Deadline-based countdown: remaining time is always derived from the
  // wall-clock deadline, so a backgrounded/throttled tab cannot stretch the
  // round past its limit; returning to the tab finishes it immediately.
  useEffect(() => {
    if (!cards || report) return;
    const tick = () => {
      setRemainingSec(Math.max(0, Math.ceil((deadlineAtRef.current - Date.now()) / 1000)));
    };
    tick();
    const timer = window.setInterval(tick, 250);
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [cards, report]);

  // Auto-submit when timer expires
  useEffect(() => {
    if (cards && !report && remainingSec === 0 && !finishedRef.current) {
      finishRound(cards, answers, riskyFlags, index);
    }
  }, [cards, report, remainingSec, answers, riskyFlags, index, finishRound]);

  const startRound = () => {
    const built = buildSpeedRoundCards(state, {
      source,
      subjectId: subject,
      count: activePreset.count,
      mistakesOnly,
      seed: Date.now() % 100000,
    });
    if (built.length === 0) return;

    finishedRef.current = false;
    timeByCardRef.current = {};
    roundStartedAtRef.current = Date.now();
    cardEnteredAtRef.current = Date.now();

    const proportionalSec =
      built.length < activePreset.count
        ? Math.max(60, Math.round((built.length / activePreset.count) * activePreset.minutes * 60))
        : activePreset.minutes * 60;

    limitSecRef.current = proportionalSec;
    deadlineAtRef.current = roundStartedAtRef.current + proportionalSec * 1000;
    setAnswers({});
    setRiskyFlags({});
    setIndex(0);
    setReport(null);
    setRemainingSec(proportionalSec);
    setCards(built);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitToSetup = () => {
    setCards(null);
    setReport(null);
    setAnswers({});
    setRiskyFlags({});
    setIndex(0);
    setExpandedItemId(null);
  };

  const jumpTo = useCallback(
    (nextIdx: number) => {
      if (!cards || nextIdx < 0 || nextIdx >= cards.length) return;
      flushCurrentCardTime(cards[index]);
      setIndex(nextIdx);
    },
    [cards, flushCurrentCardTime, index]
  );

  const selectChoice = useCallback(
    (card: PracticeCard, choiceIdx: number) => {
      setAnswers((prev) => ({
        ...prev,
        [card.id]: prev[card.id] === choiceIdx ? undefined : choiceIdx,
      }));
    },
    []
  );

  const toggleRisky = useCallback((cardId: string) => {
    setRiskyFlags((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  }, []);

  // Keyboard shortcuts during active timed round
  const activeCard = cards && !report ? cards[index] ?? null : null;
  useEffect(() => {
    if (!activeCard || !cards || report) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreShortcut(e)) return;

      if (['1', '2', '3', '4'].includes(e.key)) {
        const optIdx = Number(e.key) - 1;
        const optLen = (fa ? activeCard.optionsFa : activeCard.optionsEn)?.length ?? 0;
        if (optIdx < optLen) {
          e.preventDefault();
          selectChoice(activeCard, optIdx);
        }
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleRisky(activeCard.id);
      } else if (e.key === 'Enter' && index + 1 < cards.length) {
        e.preventDefault();
        jumpTo(index + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCard, cards, fa, index, jumpTo, report, selectChoice, toggleRisky]);

  const PrevIcon = fa ? ArrowRight : ArrowLeft;
  const NextIcon = fa ? ArrowLeft : ArrowRight;

  // View 1: Post-Round Diagnostic Report
  if (cards && report) {
    const headlinePercent = report.negativeMarkingUsed ? report.sanjeshPercent : report.rawPercent;
    const headlineLabel = report.negativeMarkingUsed
      ? t('درصد با نمره منفی (۳ به ۱)', '3:1 negative-marking score')
      : t('درصد دقت (بدون نمره منفی)', 'Raw accuracy');

    const hasRiskyInsight = report.negativeMarkingUsed && report.riskyWrongCount > 0;

    return (
      <div className="mx-auto max-w-3xl space-y-5" data-testid="speed-round-report">
        <section className="rounded-3xl border border-[#D5E3EE] bg-white p-6 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-7">
          <div className="text-center">
            <p className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">{headlineLabel}</p>
            <strong
              className={`mt-1 block text-4xl font-extrabold tabular-nums sm:text-5xl ${
                headlinePercent >= 60
                  ? 'text-[#059669] dark:text-[#34D399]'
                  : headlinePercent >= 25
                    ? 'text-[#0066D6] dark:text-[#64B5FF]'
                    : 'text-[#B45309] dark:text-[#FCD34D]'
              }`}
            >
              {num(headlinePercent.toFixed(1))}٪
            </strong>
            <p className="mt-2 text-xs font-semibold text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
              {t(
                `${num(report.correct)} درست · ${num(report.wrong)} غلط · ${num(report.blank)} خالی · میانگین ${num(report.avgSecondsPerAnswered)} ثانیه`,
                `${report.correct} correct · ${report.wrong} wrong · ${report.blank} blank · avg ${report.avgSecondsPerAnswered}s`
              )}
            </p>
          </div>

          {/* Negative Marking & Counterfactual Risky-Guess Diagnostics */}
          {report.negativeMarkingUsed && (
            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E5EFF6] pt-5 sm:grid-cols-2 dark:border-[#244766]">
              <div className="rounded-2xl border border-[#E5EFF6] bg-[#FAFCFE] p-4 dark:border-[#244766] dark:bg-[#0E2438]">
                <span className="block text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
                  {t('تاثیر نمره منفی', 'Negative-marking impact')}
                </span>
                <p className="mt-1 text-sm font-semibold leading-7 text-[#102B42] dark:text-[#E6EDF3]">
                  {report.wrong > 0
                    ? t(
                        `اگر هیچ غلتی نمی‌زدی، درصدت به ${num(report.ifAllWrongBlankPercent.toFixed(1))}٪ می‌رسید (${num(roundPenalty(report.ifAllWrongBlankPercent - report.sanjeshPercent))} واحد اختلاف).`,
                        `Leaving wrong items blank would yield ${report.ifAllWrongBlankPercent.toFixed(1)}% (+${roundPenalty(report.ifAllWrongBlankPercent - report.sanjeshPercent)} pts).`
                      )
                    : t('هیچ نمره منفی نگرفتی — کنترل عالی!', 'Zero negative penalty — sharp discipline!')}
                </p>
              </div>

              <div className="rounded-2xl border border-[#F5D08A] bg-[#FEF9EC] p-4 dark:border-[#5C441B] dark:bg-[#31240E]">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9A5509] dark:text-[#FCD34D]">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>{t('تحلیل سؤال‌های شک‌دار', 'Risky-guess check')}</span>
                </span>
                <p className="mt-1 text-sm font-semibold leading-7 text-[#7A3F06] dark:text-[#FDE68A]">
                  {hasRiskyInsight
                    ? report.riskySkipDelta > 0
                      ? t(
                          `روی ${num(report.riskyWrongCount)} سؤال علامت «شک‌دار» گذاشتی و غلط شد؛ اگر خالی می‌گذاشتی درصدت ${num(report.riskySkipDelta.toFixed(1))} واحد بالاتر می‌رفت.`,
                          `Skipping your flagged guesses would have lifted your score by ${report.riskySkipDelta.toFixed(1)} pts.`
                        )
                      : t(
                          `${num(report.riskyCorrectCount)} شک‌دار درست و ${num(report.riskyWrongCount)} شک‌دار غلط زدی.`,
                          `${report.riskyCorrectCount} flagged correct and ${report.riskyWrongCount} flagged wrong.`
                        )
                    : t(
                        'در راند بعدی روی سؤال‌های شک‌دار علامت بزن تا اثر واقعی‌شان محاسبه شود.',
                        'Flag uncertain choices next round to measure exact risk impact.'
                      )}
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startRound}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0066D6] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#0055B3] whitespace-nowrap shrink-0"
            >
              <Play size={16} fill="currentColor" />
              <span>{t('راند جدید', 'New round')}</span>
            </button>

            {report.wrong > 0 && (
              <button
                type="button"
                onClick={onOpenMistakeBox}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D5E3EE] bg-[#F2F6FA] px-5 text-sm font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#E6EDF3] whitespace-nowrap shrink-0"
              >
                <RotateCcw size={15} />
                <span>{t(`مرور ${num(report.wrong)} غلط در تمرین سریع`, `Review ${report.wrong} missed`)}</span>
              </button>
            )}

            <button
              type="button"
              onClick={exitToSetup}
              className="inline-flex min-h-[46px] items-center justify-center rounded-xl px-4 text-sm font-bold text-[#47647A] transition-colors hover:text-[#0066D6] dark:text-[#A4C6E0] dark:hover:text-[#64B5FF] whitespace-nowrap shrink-0"
            >
              {t('بازگشت به تنظیمات', 'Back to setup')}
            </button>
          </div>
        </section>

        {/* Per-Question Breakdown */}
        <section className="rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
          <h2 className="text-sm font-extrabold text-[#102B42] dark:text-[#F1F6FB]">
            {t('مرور تک‌به‌تک سؤال‌های راند', 'Question-by-question breakdown')}
          </h2>
          <ul className="mt-3 divide-y divide-[#E5EFF6] dark:divide-[#1E3A54]">
            {report.items.map((item, idx) => {
              const isExpanded = expandedItemId === item.card.id;
              const statusLabel =
                item.status === 'correct'
                  ? t('درست', 'Correct')
                  : item.status === 'wrong'
                    ? t('غلط', 'Wrong')
                    : t('خالی', 'Blank');
              const statusColor =
                item.status === 'correct'
                  ? 'text-[#059669] dark:text-[#34D399]'
                  : item.status === 'wrong'
                    ? 'text-[#DC2626] dark:text-[#F87171]'
                    : 'text-[#516B7E] dark:text-[#9AC0DC]';

              return (
                <li key={item.card.id} className="py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedItemId(isExpanded ? null : item.card.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
                    >
                      <span className="text-xs font-extrabold text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
                        {num(idx + 1)}.
                      </span>
                      <span className={`text-xs font-extrabold ${statusColor}`}>{statusLabel}</span>
                      {item.riskyFlag && (
                        <span className="text-xs font-semibold text-[#B45309] dark:text-[#FCD34D]">
                          · {t('شک‌دار', 'flagged')}
                        </span>
                      )}
                      <span className="truncate text-sm font-bold text-[#102B42] dark:text-[#F1F6FB]">
                        {fa ? item.card.titleFa : item.card.titleEn}
                      </span>
                      <span className="ms-auto text-xs font-semibold text-[#516B7E] tabular-nums shrink-0 dark:text-[#9AC0DC]">
                        {num(item.elapsedSeconds)} {t('ثانیه', 's')}
                      </span>
                      {isExpanded ? <ChevronUp size={15} className="shrink-0 text-[#516B7E]" /> : <ChevronDown size={15} className="shrink-0 text-[#516B7E]" />}
                    </button>

                    <a
                      href={item.card.lessonUrl}
                      title={fa ? item.card.lessonLabelFa : item.card.lessonLabelEn}
                      className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border border-[#D5E3EE] text-[#47647A] hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:text-[#A4C6E0]"
                    >
                      <BookOpen size={14} />
                    </a>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 space-y-2 rounded-2xl border border-[#E5EFF6] bg-[#F8FAFC] p-4 text-sm leading-7 text-[#102B42] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3]">
                      <p className="font-semibold text-[#47647A] dark:text-[#A4C6E0]">
                        {t(
                          `گزینه درست: ${num(item.correctIndex + 1)}${item.selectedIndex !== null ? ` · انتخاب تو: ${num(item.selectedIndex + 1)}` : ''}`,
                          `Correct choice: ${item.correctIndex + 1}${item.selectedIndex !== null ? ` · Yours: ${item.selectedIndex + 1}` : ''}`
                        )}
                      </p>
                      <RichMathText text={fa ? item.card.solutionFa : item.card.solutionEn} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    );
  }

  // View 2: Active Timed Speed Round
  if (cards && activeCard) {
    const isUrgent = remainingSec <= 60;
    const isArshadEnglish = Boolean(activeCard.arshadQuestion?.english && activeCard.arshadPdfUrl);
    const isArshadTech = Boolean(
      activeCard.arshadQuestion && !activeCard.arshadQuestion.english && activeCard.arshadPdfUrl
    );
    const options = (fa ? activeCard.optionsFa : activeCard.optionsEn) ?? [];
    const optionsLtr = Boolean(activeCard.arshadQuestion?.english || activeCard.id.startsWith('uni_vocab_'));
    const selectedChoice = answers[activeCard.id];
    const isFlagged = Boolean(riskyFlags[activeCard.id]);
    const answeredCount = Object.values(answers).filter((v) => v !== undefined).length;

    return (
      <section className="mx-auto max-w-3xl space-y-4" data-testid="speed-round-active">
        {/* Top Countdown & Submit Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={exitToSetup}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3] whitespace-nowrap shrink-0"
          >
            <X size={15} />
            <span>{t('انصراف', 'Cancel')}</span>
          </button>

          <div
            className={`inline-flex items-center gap-1.5 text-sm font-extrabold tabular-nums ${
              isUrgent ? 'text-[#DC2626] dark:text-[#F87171]' : 'text-[#102B42] dark:text-[#F1F6FB]'
            }`}
            aria-live="polite"
          >
            <Clock size={16} aria-hidden="true" />
            <span>{formatCountdown(remainingSec, fa)}</span>
            {isUrgent && <span className="text-xs">{t('کمتر از ۱ دقیقه', 'under 1m')}</span>}
          </div>

          <button
            type="button"
            onClick={() => finishRound(cards, answers, riskyFlags, index)}
            data-testid="speed-round-finish"
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0066D6] px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#0055B3] whitespace-nowrap shrink-0"
          >
            {t(`پایان و کارنامه (${num(answeredCount)}/${num(cards.length)})`, `Finish (${answeredCount}/${cards.length})`)}
          </button>
        </div>

        {/* Question Jump Strip */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t('شماره سؤال‌ها', 'Questions')}>
          {cards.map((c, idx) => {
            const isCurrent = idx === index;
            const hasAns = answers[c.id] !== undefined;
            const flagged = Boolean(riskyFlags[c.id]);
            let cls =
              'border-[#D5E3EE] bg-white text-[#47647A] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]';
            if (isCurrent) {
              cls = 'border-[#0066D6] bg-[#0066D6] text-white dark:border-[#64B5FF] dark:bg-[#64B5FF] dark:text-[#0C2133]';
            } else if (flagged) {
              cls = 'border-[#D97706] bg-[#FEF3C7] text-[#92400E] dark:border-[#FBBF24] dark:bg-[#3E2E14] dark:text-[#FDE68A]';
            } else if (hasAns) {
              cls = 'border-[#0066D6]/50 bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF]/50 dark:bg-[#173B59] dark:text-[#9ACFFF]';
            }
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => jumpTo(idx)}
                className={`min-h-[36px] min-w-[36px] rounded-lg border text-xs font-extrabold tabular-nums transition-colors ${cls}`}
              >
                {num(idx + 1)}
              </button>
            );
          })}
        </div>

        {/* Active Card */}
        <article className="rounded-3xl border border-[#D5E3EE] bg-white p-5 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
            <span>
              {t(`سؤال ${num(index + 1)} از ${num(cards.length)}`, `Question ${index + 1} of ${cards.length}`)}
              {' · '}
              {ARSHAD_1264_SUBJECTS.find((s) => s.id === activeCard.subjectId)?.[fa ? 'shortFa' : 'shortEn']}
            </span>

            <button
              type="button"
              aria-pressed={isFlagged}
              onClick={() => toggleRisky(activeCard.id)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                isFlagged
                  ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E] dark:border-[#FBBF24] dark:bg-[#3E2E14] dark:text-[#FDE68A]'
                  : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#47647A] hover:border-[#D97706] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]'
              }`}
            >
              <Flag size={13} />
              <span>{isFlagged ? t('شک‌دار (ثبت شد)', 'Flagged risky') : t('علامت شک‌دار', 'Flag risky')}</span>
            </button>
          </div>

          {isArshadEnglish && activeCard.arshadQuestion && activeCard.arshadPdfUrl ? (
            <NativeEnglishExamCard
              q={activeCard.arshadQuestion}
              pdfUrl={activeCard.arshadPdfUrl}
              fa={fa}
              defaultOpenPassage={false}
            />
          ) : isArshadTech && activeCard.arshadQuestion && activeCard.arshadPdfUrl ? (
            <NativeTechnicalExamCard
              q={activeCard.arshadQuestion}
              pdfUrl={activeCard.arshadPdfUrl}
              fa={fa}
            />
          ) : (
            <div className="mt-4">
              <h2 className="text-base font-extrabold text-[#102B42] dark:text-[#F1F6FB]">
                {fa ? activeCard.titleFa : activeCard.titleEn}
              </h2>
              <div
                dir={activeCard.id.startsWith('uni_vocab_') ? 'ltr' : fa ? 'rtl' : 'ltr'}
                className="mt-2 text-base font-semibold leading-8 text-[#102B42] dark:text-[#E6EDF3]"
              >
                <RichMathText text={fa ? activeCard.promptFa : activeCard.promptEn} />
              </div>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 gap-2.5" dir={optionsLtr ? 'ltr' : fa ? 'rtl' : 'ltr'}>
            {options.map((opt, optIdx) => {
              const isSelected = selectedChoice === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => selectChoice(activeCard, optIdx)}
                  data-testid={`sr-option-${optIdx}`}
                  className={`flex min-h-[50px] w-full items-start gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-start text-[15px] font-semibold leading-7 transition-colors ${
                    isSelected
                      ? 'border-[#0066D6] bg-[#E5F2FF] text-[#003F8A] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#E6F3FF]'
                      : 'border-[#D5E3EE] bg-white text-[#102B42] hover:border-[#0066D6] hover:bg-[#F5FAFF] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]'
                  }`}
                >
                  <span
                    className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-extrabold tabular-nums ${
                      isSelected
                        ? 'border-[#0066D6] bg-[#0066D6] text-white dark:border-[#64B5FF] dark:bg-[#64B5FF] dark:text-[#0C2133]'
                        : 'border-current/25'
                    }`}
                  >
                    {optionsLtr ? optIdx + 1 : num(optIdx + 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <RichMathText text={opt} disableInteractive />
                  </span>
                  {isSelected && <Check size={17} className="mt-1 shrink-0 text-[#0066D6] dark:text-[#64B5FF]" />}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E5EFF6] pt-4 dark:border-[#244766]">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => jumpTo(index - 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] px-4 text-xs font-bold text-[#102B42] disabled:opacity-40 dark:border-[#244766] dark:text-[#E6EDF3] whitespace-nowrap shrink-0"
            >
              <PrevIcon size={15} />
              <span>{t('قبلی', 'Previous')}</span>
            </button>

            {index + 1 < cards.length ? (
              <button
                type="button"
                onClick={() => jumpTo(index + 1)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#0066D6] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#0055B3] whitespace-nowrap shrink-0"
              >
                <span>{selectedChoice === undefined ? t('خالی بگذار / بعدی', 'Skip / Next') : t('سؤال بعدی', 'Next')}</span>
                <NextIcon size={15} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => finishRound(cards, answers, riskyFlags, index)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#059669] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#047857] whitespace-nowrap shrink-0"
              >
                <Check size={15} />
                <span>{t('پایان و دیدن کارنامه', 'Finish & grade')}</span>
              </button>
            )}
          </div>
        </article>
      </section>
    );
  }

  // View 3: Speed Round Setup Hub
  return (
    <div className="space-y-6" data-testid="speed-round-setup">
      <section className="rounded-3xl border border-[#D5E3EE] bg-white p-6 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">
              {t('تمرین زمان‌دار · کنترل بی‌دقتی و ریسک', 'Timed drill · Accuracy & risk control')}
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold text-[#102B42] dark:text-[#F1F6FB] sm:text-3xl">
              {t('راند سرعتی', 'Speed Round')}
            </h1>
            <p className="mt-2 text-sm leading-7 text-[#47647A] dark:text-[#A4C6E0] sm:text-[15px]">
              {t(
                'راندهای کوتاه ۵ تا ۱۵ سؤالی با کرنومتر. اگر نمره منفی (۳ به ۱) را روشن کنی، سیستم بعد از پایان راند دقیقاً محاسبه می‌کند علامت زدن سؤال‌های شک‌دار چقدر به درصدت کمک یا ضرر زد.',
                'Short 5 to 15-question timed sprints. With 3:1 negative marking enabled, the post-round report measures exactly how flagged risky guesses affected your score.'
              )}
            </p>
          </div>

          <button
            type="button"
            disabled={eligibleCount === 0}
            onClick={startRound}
            data-testid="speed-round-start"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0066D6] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#0055B3] disabled:opacity-45 whitespace-nowrap shrink-0"
          >
            <Timer size={16} />
            <span>
              {t(
                `شروع راند ${num(Math.min(activePreset.count, eligibleCount))}تایی`,
                `Start ${Math.min(activePreset.count, eligibleCount)}-Q sprint`
              )}
            </span>
          </button>
        </div>

        {/* Presets & Toggles */}
        <div className="mt-6 space-y-4 border-t border-[#E5EFF6] pt-5 dark:border-[#244766]">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {SPEED_ROUND_PRESETS.map((preset) => {
              const active = preset.id === presetId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPresetId(preset.id)}
                  className={`flex min-h-[54px] items-center justify-between rounded-2xl border-[1.5px] px-4 py-3 text-start transition-colors ${
                    active
                      ? 'border-[#0066D6] bg-[#F0F7FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                      : 'border-[#E5EFF6] bg-[#FAFCFE] text-[#102B42] hover:border-[#0066D6]/60 dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3]'
                  }`}
                >
                  <strong className="text-sm font-extrabold tabular-nums">
                    {fa ? preset.labelFa : preset.labelEn}
                  </strong>
                  {active && <Check size={16} />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F2F6FA] p-1 dark:bg-[#0E2438]" role="group" aria-label={t('منبع سؤال‌ها', 'Question source')}>
              {([
                ['all', t('همه', 'All')],
                ['university', t('واژگان دانشگاهی', 'University vocab')],
                ['archive', t('آرشیو ۱۴۰۰–۱۴۰۵', '1400–1405 Archive')],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={source === id}
                  onClick={() => onChangeSource(id)}
                  className={`min-h-[38px] rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    source === id
                      ? 'bg-white text-[#0066D6] shadow-sm dark:bg-[#173B59] dark:text-[#9ACFFF]'
                      : 'text-[#47647A] hover:text-[#102B42] dark:text-[#A4C6E0]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={negativeMarking}
                onClick={() => setNegativeMarking((v) => !v)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  negativeMarking
                    ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                    : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#47647A] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]'
                }`}
              >
                <span>{t('نمره منفی (۳ به ۱)', '3:1 negative marking')}</span>
                <span className="font-extrabold">{negativeMarking ? t('روشن', 'On') : t('خاموش', 'Off')}</span>
              </button>

              <button
                type="button"
                disabled={mistakesPoolCount === 0}
                aria-pressed={mistakesOnly}
                onClick={() => setMistakesOnly((v) => !v)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors disabled:opacity-45 whitespace-nowrap shrink-0 ${
                  mistakesOnly
                    ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E] dark:border-[#FBBF24] dark:bg-[#3E2E14] dark:text-[#FDE68A]'
                    : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#47647A] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]'
                }`}
              >
                <RotateCcw size={13} />
                <span>{t(`فقط غلط‌ها (${num(mistakesPoolCount)})`, `Missed only (${mistakesPoolCount})`)}</span>
              </button>
            </div>
          </div>

          {/* Subject Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={subject === 'all'}
              onClick={() => onChangeSubject('all')}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                subject === 'all'
                  ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                  : 'border-[#E5EFF6] bg-[#FAFCFE] text-[#47647A] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]'
              }`}
            >
              {t('همه دروس', 'All subjects')}
            </button>
            {ARSHAD_1264_SUBJECTS.map((meta) => (
              <button
                key={meta.id}
                type="button"
                aria-pressed={subject === meta.id}
                onClick={() => onChangeSubject(subject === meta.id ? 'all' : meta.id)}
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  subject === meta.id
                    ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                    : 'border-[#E5EFF6] bg-[#FAFCFE] text-[#47647A] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]'
                }`}
              >
                {fa ? meta.shortFa : meta.shortEn}
              </button>
            ))}
          </div>

          {eligibleCount === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F5D08A] bg-[#FEF9EC] px-4 py-3 text-sm font-semibold text-[#7A3F06] dark:border-[#5C441B] dark:bg-[#31240E] dark:text-[#FDE68A]">
              <span>
                {mistakesOnly
                  ? t('هنوز سؤال غلطی در این فیلتر ثبت نشده.', 'No missed questions in this filter yet.')
                  : t('راند سرعتی روی سؤال‌های چهارگزینه‌ای اجرا می‌شود؛ در بخش دانشگاهی فعلاً فقط واژگان چهارگزینه‌ای است.', 'Speed Round uses multiple-choice cards. Switch source to include all 750 MCQs.')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setMistakesOnly(false);
                  onChangeSource('all');
                }}
                className="rounded-lg bg-[#9A5509] px-3 py-1.5 text-xs font-extrabold text-white whitespace-nowrap shrink-0"
              >
                {t('نمایش همه سؤال‌ها', 'Include all MCQs')}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Recent Speed Rounds History */}
      {history.length > 0 && (
        <section className="rounded-3xl border border-[#D5E3EE] bg-white p-5 dark:border-[#244766] dark:bg-[#102B42]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5EFF6] dark:border-[#244766]">
            <h2 className="text-sm font-extrabold text-[#102B42] dark:text-[#F1F6FB]">
              {t('آخرین راندهای سرعتی تو', 'Recent speed rounds')}
            </h2>
            {bestScore !== null && (
              <span className="text-xs font-bold text-[#0066D6] tabular-nums dark:text-[#64B5FF]">
                {t(`بهترین نتیجه: ${num(bestScore.toFixed(1))}٪`, `Best: ${bestScore.toFixed(1)}%`)}
              </span>
            )}
          </div>
          <ul className="divide-y divide-[#E5EFF6] dark:divide-[#1E3A54]">
            {history.slice(0, 6).map((item) => {
              const subjMeta = ARSHAD_1264_SUBJECTS.find((s) => s.id === item.subjectId);
              const score = item.negativeMarkingUsed ? item.sanjeshPercent : item.rawPercent;
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs font-semibold tabular-nums"
                >
                  <div className="text-[#102B42] dark:text-[#E6EDF3]">
                    <strong>{subjMeta ? (fa ? subjMeta.shortFa : subjMeta.shortEn) : t('همه دروس', 'All subjects')}</strong>
                    <span className="mx-1.5 text-[#516B7E] dark:text-[#9AC0DC]">·</span>
                    <span className="text-[#516B7E] dark:text-[#9AC0DC]">
                      {t(`${num(item.total)} سؤال`, `${item.total} Qs`)}
                    </span>
                    <span className="mx-1.5 text-[#516B7E] dark:text-[#9AC0DC]">·</span>
                    <span className="text-[#516B7E] dark:text-[#9AC0DC]">
                      {item.negativeMarkingUsed ? t('۳ به ۱', '3:1') : t('بدون منفی', 'Raw')}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[#516B7E] dark:text-[#9AC0DC]">
                    <span>
                      {num(item.correct)} / {num(item.wrong)} / {num(item.blank)}
                    </span>
                    <strong className="text-sm font-extrabold text-[#0066D6] dark:text-[#64B5FF]">
                      {num(score.toFixed(1))}٪
                    </strong>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
};

function roundPenalty(val: number): string {
  return Math.max(0, Math.round(val * 10) / 10).toFixed(1);
}
