import { useJourneyOwner } from './useJourneyOwner';
import { shouldIgnoreShortcut } from '../../lib/ui/keyboard_shortcut';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FastForward,
  Gamepad2,
  Lightbulb,
  NotebookPen,
  Play,
  RotateCcw,
  SkipForward,
  AudioLines,
  Award,
  Boxes,
  CircleCheck,
  Construction,
  Languages,
  Layers3,
  Mountain,
  Radar,
  Sigma,
  Timer,
  Waves,
  Zap,
  Target,
  X,
} from 'lucide-react';
import './quick-practice.css';
import type { LangMode } from '../../contracts/app';
import { ARSHAD_1264_SUBJECTS, type ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import type { Goal } from '../../data/journey';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import {
  buildPracticeQueue,
  checkNumericPracticeAnswer,
  computePracticeOverview,
  defaultSourceForGoal,
  formatIntervalHint,
  getMistakeReasonLabels,
  markCardMastered,
  readPracticeState,
  recordPracticeResult,
  savePracticeState,
  tagMistakeReason,
  type MistakeReason,
  type PracticeCard,
  type PracticeQueueMode,
  type PracticeSourceFilter,
  type PracticeState,
} from '../../lib/journey/practice_studio';
import {
  buildTopicPracticeQueue,
  type PatternTopicRow,
} from '../../lib/journey/practice_radar';
import { RichMathText } from '../lesson/TextbookMath';
import { NativeEnglishExamCard } from './NativeEnglishExamCard';
import { NativeTechnicalExamCard } from './NativeTechnicalExamCard';
import { AudioFlashPanel } from './AudioFlashPanel';
import { PatternRadarPanel } from './PatternRadarPanel';
import { SpeedRoundPanel } from './SpeedRoundPanel';
import {
  mapArshadSubjectToReverse,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';

interface QuickPracticeStudioProps {
  langMode: LangMode;
  goal: Goal;
  initialSubject?: ArshadSubjectId | 'all' | null;
  onClearInitialSubject?: () => void;
  onOpenSubjectRoadmap?: (subjectId: ArshadSubjectId) => void;
  onOpenCustomExam?: (subjectId?: ArshadSubjectId) => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
  onOpenMistakes?: () => void;
}

const PRACTICE_MODES = [
  { id: 'hub', fa: 'تمرین', en: 'Practice', icon: Layers3 },
  { id: 'radar', fa: 'رادار مباحث', en: 'Radar', icon: Radar },
  { id: 'speed', fa: 'سرعتی', en: 'Speed', icon: Timer },
  { id: 'audio', fa: 'مرور صوتی', en: 'Audio', icon: AudioLines },
] as const;

const SUBJECT_ICONS = {
  english: Languages, math: Sigma, solids: Boxes,
  geotech: Mountain, fluids: Waves, design: Construction,
};

const ROUND_SIZES = [5, 10, 15] as const;

export const QuickPracticeStudio: React.FC<QuickPracticeStudioProps> = ({
  langMode,
  goal,
  initialSubject,
  onClearInitialSubject,
  onOpenSubjectRoadmap,
  onOpenCustomExam,
  onOpenReverse,
  onOpenMistakes,
}) => {
  const owner = useJourneyOwner();
  const fa = langMode !== 'en';
  const t = useCallback((a: string, b: string) => (fa ? a : b), [fa]);
  const num = useCallback((v: number | string) => toLocaleDigits(v, fa), [fa]);

  const [state, setState] = useState<PracticeState>(() =>
    readPracticeState(defaultSourceForGoal(goal), owner)
  );
  const [hubMode, setHubMode] = useState<(typeof PRACTICE_MODES)[number]['id']>('hub');
  const [source, setSource] = useState<PracticeSourceFilter>(() => state.lastSourceFilter);
  const [subject, setSubject] = useState<ArshadSubjectId | 'all'>('all');
  const [roundSize, setRoundSize] = useState<(typeof ROUND_SIZES)[number]>(10);
  const [shuffleSeed, setShuffleSeed] = useState(1);

  // Active feed session state
  const [queue, setQueue] = useState<PracticeCard[] | null>(null);
  const [queueMode, setQueueMode] = useState<PracticeQueueMode>('smart');
  const [activeTopic, setActiveTopic] = useState<PatternTopicRow | null>(null);
  const [index, setIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [numericInput, setNumericInput] = useState('');
  const [answered, setAnswered] = useState<'correct' | 'wrong' | null>(null);
  const [showTip, setShowTip] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [roundStats, setRoundStats] = useState({ correct: 0, wrong: 0, skipped: 0, mastered: 0 });
  const [roundDone, setRoundDone] = useState(false);
  const [storageError, setStorageError] = useState(false);

  const cardStartRef = useRef<number>(Date.now());
  const numericRef = useRef<HTMLInputElement | null>(null);

  const persist = useCallback((next: PracticeState) => {
    setState(next);
    const ok = savePracticeState(next, owner);
    setStorageError(!ok);
  }, []);

  const overview = useMemo(
    () => computePracticeOverview(state, source, new Date()),
    [state, source]
  );

  const activeCard = queue && !roundDone ? queue[index] ?? null : null;

  // Live quiet elapsed stopwatch for the active card
  useEffect(() => {
    if (!activeCard || answered !== null) return;
    cardStartRef.current = Date.now();
    setElapsedSec(0);
    const timer = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - cardStartRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeCard, answered]);

  useEffect(() => {
    if (activeCard?.kind === 'numeric' && answered === null) {
      numericRef.current?.focus();
    }
  }, [activeCard, answered]);

  useEffect(() => {
    if (initialSubject) {
      setSubject(initialSubject);
      onClearInitialSubject?.();
    }
  }, [initialSubject, onClearInitialSubject]);

  const changeSource = (nextSource: PracticeSourceFilter) => {
    setSource(nextSource);
    persist({ ...state, lastSourceFilter: nextSource });
  };

  const launchQueue = (mode: PracticeQueueMode, overrideSubject?: ArshadSubjectId | 'all') => {
    const targetSubject = overrideSubject ?? subject;
    const nextSeed = mode === 'fresh' ? shuffleSeed + 1 : shuffleSeed;
    if (mode === 'fresh') setShuffleSeed(nextSeed);
    const built = buildPracticeQueue(state, {
      source,
      subjectId: targetSubject,
      mode,
      limit: roundSize,
      now: new Date(),
      shuffleSeed: nextSeed,
    });
    if (built.length === 0) return;
    setActiveTopic(null);
    setQueueMode(mode);
    setQueue(built);
    setIndex(0);
    setSelectedChoice(null);
    setNumericInput('');
    setAnswered(null);
    setShowTip(false);
    setShowSolution(false);
    setRoundStats({ correct: 0, wrong: 0, skipped: 0, mastered: 0 });
    setRoundDone(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchTopic = (topic: PatternTopicRow) => {
    const built = buildTopicPracticeQueue(state, topic, { limit: roundSize, now: new Date() });
    if (built.length === 0) return;
    setActiveTopic(topic);
    setQueueMode('smart');
    setQueue(built);
    setIndex(0);
    setSelectedChoice(null);
    setNumericInput('');
    setAnswered(null);
    setShowTip(false);
    setShowSolution(false);
    setRoundStats({ correct: 0, wrong: 0, skipped: 0, mastered: 0 });
    setRoundDone(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeSession = useCallback(() => {
    setQueue(null);
    setActiveTopic(null);
    setRoundDone(false);
    setAnswered(null);
    setSelectedChoice(null);
    setNumericInput('');
  }, []);

  const syncSpeedRoundResults = useCallback(
    (
      results: ReadonlyArray<{ card: PracticeCard; result: 'correct' | 'wrong'; elapsedSeconds: number }>
    ) => {
      const now = new Date();
      let next = state;
      for (const item of results) {
        next = recordPracticeResult(next, item.card, {
          result: item.result,
          elapsedSeconds: item.elapsedSeconds,
          now,
        });
      }
      persist(next);
    },
    [persist, state]
  );

  const submitMcq = useCallback(
    (choiceIdx: number) => {
      if (!activeCard || answered !== null || activeCard.kind !== 'mcq') return;
      const elapsed = Math.max(1, Math.round((Date.now() - cardStartRef.current) / 1000));
      const isOk = choiceIdx === activeCard.correctIndex;
      setSelectedChoice(choiceIdx);
      setAnswered(isOk ? 'correct' : 'wrong');
      setShowSolution(!isOk);
      setRoundStats((prev) => ({
        ...prev,
        correct: prev.correct + (isOk ? 1 : 0),
        wrong: prev.wrong + (isOk ? 0 : 1),
      }));
      persist(recordPracticeResult(state, activeCard, { result: isOk ? 'correct' : 'wrong', elapsedSeconds: elapsed }));
    },
    [activeCard, answered, persist, state]
  );

  const submitNumeric = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!activeCard || answered !== null || activeCard.kind !== 'numeric') return;
      if (!numericInput.trim()) return;
      const elapsed = Math.max(1, Math.round((Date.now() - cardStartRef.current) / 1000));
      const isOk = checkNumericPracticeAnswer(numericInput, activeCard.numericAnswer ?? 0);
      setAnswered(isOk ? 'correct' : 'wrong');
      setShowSolution(!isOk);
      setRoundStats((prev) => ({
        ...prev,
        correct: prev.correct + (isOk ? 1 : 0),
        wrong: prev.wrong + (isOk ? 0 : 1),
      }));
      persist(recordPracticeResult(state, activeCard, { result: isOk ? 'correct' : 'wrong', elapsedSeconds: elapsed }));
    },
    [activeCard, answered, numericInput, persist, state]
  );

  const advance = useCallback(() => {
    if (!queue) return;
    if (index + 1 >= queue.length) {
      setRoundDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelectedChoice(null);
    setNumericInput('');
    setAnswered(null);
    setShowTip(false);
    setShowSolution(false);
  }, [index, queue]);

  const handleSkipTomorrow = useCallback(() => {
    if (!activeCard) return;
    const elapsed = Math.max(0, Math.round((Date.now() - cardStartRef.current) / 1000));
    persist(recordPracticeResult(state, activeCard, { result: 'skipped', elapsedSeconds: elapsed }));
    setRoundStats((prev) => ({ ...prev, skipped: prev.skipped + 1 }));
    advance();
  }, [activeCard, advance, persist, state]);

  const handleKnowSkip = useCallback(() => {
    if (!activeCard) return;
    persist(markCardMastered(state, activeCard));
    setRoundStats((prev) => ({ ...prev, mastered: prev.mastered + 1 }));
    advance();
  }, [activeCard, advance, persist, state]);

  const handleSelectReason = (reason: MistakeReason) => {
    if (!activeCard) return;
    persist(tagMistakeReason(state, activeCard.id, reason));
  };

  // Keyboard shortcuts during active card flow
  useEffect(() => {
    if (!activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreShortcut(e)) return;

      if (answered === null && activeCard.kind === 'mcq' && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const optLen = (fa ? activeCard.optionsFa : activeCard.optionsEn)?.length ?? 0;
        if (idx < optLen) {
          e.preventDefault();
          submitMcq(idx);
        }
      } else if (e.key.toLowerCase() === 'h' && answered === null) {
        e.preventDefault();
        setShowTip((v) => !v);
      } else if ((e.key === 'Enter' || e.key === ' ') && answered !== null) {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCard, advance, answered, fa, submitMcq]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return num(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
  };

  const BackIcon = fa ? ArrowRight : ArrowLeft;
  const NextIcon = fa ? ArrowLeft : ArrowRight;
  const reasons = getMistakeReasonLabels(fa);
  const currentRecord = activeCard ? state.records[activeCard.id] : undefined;

  const activeSubjectMeta =
    subject !== 'all' ? ARSHAD_1264_SUBJECTS.find((s) => s.id === subject) ?? null : null;
  const activeSubjectReverse = subject !== 'all' ? mapArshadSubjectToReverse(subject) : null;
  const hasCompanionLinks = Boolean(
    onOpenSubjectRoadmap || onOpenReverse || onOpenCustomExam || onOpenMistakes
  );

  const renderCompanionLinks = (compact?: boolean) =>
    hasCompanionLinks ? (
      <div
        className={
          compact
            ? 'mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-[#E5EFF6] pt-4 dark:border-[#244766]'
            : 'mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5EFF6] pt-4 dark:border-[#244766]'
        }
        data-testid="qp-companion-links"
      >
        {subject !== 'all' && activeSubjectMeta && onOpenSubjectRoadmap && (
          <button
            type="button"
            data-testid="qp-open-subject-roadmap"
            onClick={() => onOpenSubjectRoadmap(subject)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF] dark:hover:text-[#64B5FF] whitespace-nowrap shrink-0"
          >
            <Compass size={14} aria-hidden="true" />
            <span>
              {t(
                `گام‌های ${activeSubjectMeta.shortFa}`,
                `${activeSubjectMeta.shortEn} roadmap`
              )}
            </span>
          </button>
        )}
        {onOpenReverse && (
          <button
            type="button"
            data-testid="qp-open-reverse"
            onClick={() =>
              onOpenReverse(
                activeSubjectReverse
                  ? activeSubjectReverse.gamesLink
                  : { tab: 'games', gameDomain: 'english' }
              )
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF] dark:hover:text-[#64B5FF] whitespace-nowrap shrink-0"
          >
            <Gamepad2 size={14} aria-hidden="true" />
            <span>
              {activeSubjectReverse
                ? fa
                  ? activeSubjectReverse.gamesLabelFa
                  : activeSubjectReverse.gamesLabelEn
                : t('بازی بی‌قلم و مهندسی معکوس', 'Zero-paper & Reverse Hub')}
            </span>
          </button>
        )}
        {onOpenCustomExam && (
          <button
            type="button"
            data-testid="qp-open-custom-exam"
            onClick={() => onOpenCustomExam(subject === 'all' ? undefined : subject)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF] dark:hover:text-[#64B5FF] whitespace-nowrap shrink-0"
          >
            <Target size={14} aria-hidden="true" />
            <span>{t('آزمون‌ساز ۱۲ ساله', 'Custom 12-yr test')}</span>
          </button>
        )}
        {onOpenMistakes && (
          <button
            type="button"
            data-testid="qp-open-mistakes"
            onClick={onOpenMistakes}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF] dark:hover:text-[#64B5FF] whitespace-nowrap shrink-0"
          >
            <NotebookPen size={14} aria-hidden="true" />
            <span>{t('دفترچهٔ اشتباهات', 'Mistake notebook')}</span>
          </button>
        )}
      </div>
    ) : null;

  // View 1: Round Completed Summary
  if (queue && roundDone) {
    const totalAnswered = roundStats.correct + roundStats.wrong;
    const pct = totalAnswered > 0 ? Math.round((roundStats.correct / totalAnswered) * 100) : 0;
    return (
      <section
        className="mx-auto max-w-2xl rounded-3xl border border-[#D5E3EE] bg-white p-6 text-center shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-8"
        data-testid="quick-practice-summary"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E5F2FF] text-[#0066D6] dark:bg-[#173B59] dark:text-[#64B5FF]">
          <Check size={28} strokeWidth={2.75} />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-[#102B42] dark:text-[#F1F6FB]">
          {t('راند تمام شد!', 'Round complete')}
        </h2>
        <p className="mt-1.5 text-sm text-[#47647A] dark:text-[#A4C6E0]">
          {t(
            'اشتباهات و کارت‌های کند خودکار در جعبه مرور هوشمند قرار گرفتند.',
            'Missed and slow cards were automatically queued in your smart review box.'
          )}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[#E5EFF6] py-5 sm:grid-cols-4 dark:border-[#244766]">
          <div>
            <span className="block text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
              {t('دقت راند', 'Accuracy')}
            </span>
            <strong className="mt-1 block text-2xl font-extrabold tabular-nums text-[#0066D6] dark:text-[#64B5FF]">
              {num(pct)}٪
            </strong>
          </div>
          <div>
            <span className="block text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
              {t('پاسخ درست', 'Correct')}
            </span>
            <strong className="mt-1 block text-2xl font-extrabold tabular-nums text-[#059669] dark:text-[#34D399]">
              {num(roundStats.correct)}
            </strong>
          </div>
          <div>
            <span className="block text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
              {t('رفت به مرور', 'Queued')}
            </span>
            <strong className="mt-1 block text-2xl font-extrabold tabular-nums text-[#B45309] dark:text-[#FCD34D]">
              {num(roundStats.wrong + roundStats.skipped)}
            </strong>
          </div>
          <div>
            <span className="block text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
              {t('تسلط سریع', 'Fast-tracked')}
            </span>
            <strong className="mt-1 block text-2xl font-extrabold tabular-nums text-[#102B42] dark:text-[#F1F6FB]">
              {num(roundStats.mastered)}
            </strong>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => (activeTopic ? launchTopic(activeTopic) : launchQueue(queueMode))}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0066D6] px-6 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-[#0055B3] whitespace-nowrap shrink-0"
          >
            <Play size={16} fill="currentColor" />
            <span>{t('شروع راند بعدی', 'Start next round')}</span>
          </button>
          <button
            type="button"
            onClick={closeSession}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D5E3EE] bg-[#F2F6FA] px-5 py-2.5 text-sm font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#173B59] dark:text-[#E6EDF3] whitespace-nowrap shrink-0"
          >
            <span>
              {hubMode === 'radar'
                ? t('بازگشت به رادار مباحث', 'Back to radar')
                : t('بازگشت به نمای تمرین سریع', 'Back to overview')}
            </span>
          </button>
        </div>
        {renderCompanionLinks(true)}
      </section>
    );
  }

  // View 2: Focused Active Micro-Card Feed
  if (queue && activeCard) {
    const progressPct = Math.round(((index + 1) / queue.length) * 100);
    const isSlowLive = elapsedSec > activeCard.slowThresholdSec;
    const isArshadEnglish = Boolean(activeCard.arshadQuestion?.english && activeCard.arshadPdfUrl);
    const isArshadTech = Boolean(
      activeCard.arshadQuestion && !activeCard.arshadQuestion.english && activeCard.arshadPdfUrl
    );
    const options = (fa ? activeCard.optionsFa : activeCard.optionsEn) ?? [];
    const optionsLtr = Boolean(activeCard.arshadQuestion?.english || activeCard.id.startsWith('uni_vocab_'));

    return (
      <section className="mx-auto max-w-3xl space-y-4" data-testid="quick-practice-active">
        {/* Compact single-row session bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeSession}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-white px-3.5 text-sm font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#E6EDF3] whitespace-nowrap shrink-0"
          >
            <BackIcon size={16} />
            <span>{t('خروج', 'Exit')}</span>
          </button>

          <div className="flex items-center gap-3 text-xs font-bold text-[#47647A] tabular-nums dark:text-[#A4C6E0]">
            <span>
              {t(`کارت ${num(index + 1)} از ${num(queue.length)}`, `Card ${index + 1} / ${queue.length}`)}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={`inline-flex items-center gap-1 ${
                isSlowLive ? 'text-[#B45309] dark:text-[#FCD34D]' : ''
              }`}
            >
              <Clock size={14} aria-hidden="true" />
              <span>{formatTimer(elapsedSec)}</span>
              {isSlowLive && <span>{t('کند', 'slow')}</span>}
            </span>
          </div>
        </div>

        {/* Hairline progress rail */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5EFF6] dark:bg-[#173B59]">
          <div
            className={`h-full rounded-full bg-[#0066D6] transition-transform duration-200 dark:bg-[#64B5FF] ${
              fa ? 'origin-right' : 'origin-left'
            }`}
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>

        {/* Micro-Card Surface */}
        <article className="rounded-3xl border border-[#D5E3EE] bg-white p-5 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-6">
          {/* Quiet unboxed metadata line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#516B7E] dark:text-[#9AC0DC]">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                {activeCard.source === 'university'
                  ? t('مهارت دانشگاهی', 'University skill')
                  : t(`آرشیو ${num(activeCard.year ?? '')}`, `Archive ${activeCard.year ?? ''}`)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {ARSHAD_1264_SUBJECTS.find((s) => s.id === activeCard.subjectId)?.[
                  fa ? 'shortFa' : 'shortEn'
                ]}
              </span>
              {currentRecord && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{formatIntervalHint(currentRecord, fa)}</span>
                </>
              )}
            </div>

            {answered === null && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleKnowSkip}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-[#059669] transition-colors hover:bg-[#ECFDF5] dark:text-[#34D399] dark:hover:bg-[#0D382B] whitespace-nowrap shrink-0"
                >
                  <FastForward size={13} />
                  <span>{t('بلدم · رد شو', 'I know it')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSkipTomorrow}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-[#516B7E] transition-colors hover:bg-[#F2F6FA] dark:text-[#A4C6E0] dark:hover:bg-[#173B59] whitespace-nowrap shrink-0"
                >
                  <SkipForward size={13} />
                  <span>{t('مرور فردا', 'Tomorrow')}</span>
                </button>
              </div>
            )}
          </div>

          {/* Card Body: Reuse full native exam cards with vector SVGs or crisp drill card */}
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
                className="mt-2.5 text-base font-semibold leading-8 text-[#102B42] dark:text-[#E6EDF3] sm:text-lg"
              >
                <RichMathText text={fa ? activeCard.promptFa : activeCard.promptEn} />
              </div>
            </div>
          )}

          {/* Optional 1-Line Cheat Tip */}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowTip((v) => !v)}
              aria-expanded={showTip}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#173B59] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#13314B] dark:text-[#CFE1EF] whitespace-nowrap shrink-0"
            >
              <Lightbulb size={15} className="text-[#D97706] dark:text-[#FBBF24]" />
              <span>{t('ترفند ۱ خطی', '1-line tip')}</span>
              {showTip ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {showTip && (
              <div className="mt-2.5 rounded-xl border border-[#F5D08A] bg-[#FEF9EC] px-4 py-3 text-sm font-semibold leading-7 text-[#7A3F06] dark:border-[#5C441B] dark:bg-[#31240E] dark:text-[#FDE68A]">
                <RichMathText text={fa ? activeCard.tipFa : activeCard.tipEn} />
              </div>
            )}
          </div>

          {/* Answer Controls: MCQ or Numeric Drill */}
          {activeCard.kind === 'mcq' ? (
            <div className="mt-5 grid grid-cols-1 gap-2.5" dir={optionsLtr ? 'ltr' : fa ? 'rtl' : 'ltr'}>
              {options.map((opt, optIdx) => {
                const isSelected = selectedChoice === optIdx;
                const isCorrect = optIdx === activeCard.correctIndex;
                let styleClass =
                  'border-[#D5E3EE] bg-white text-[#102B42] hover:border-[#0066D6] hover:bg-[#F5FAFF] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF] dark:hover:bg-[#173B59]';
                if (answered !== null) {
                  if (isCorrect) {
                    styleClass =
                      'border-[#059669] bg-[#ECFDF5] text-[#065F46] dark:border-[#34D399] dark:bg-[#0D382B] dark:text-[#D1FAE5]';
                  } else if (isSelected && !isCorrect) {
                    styleClass =
                      'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B] dark:border-[#F87171] dark:bg-[#3B181A] dark:text-[#FECACA]';
                  } else {
                    styleClass =
                      'border-[#E5EFF6] bg-[#F8FAFC] text-[#64748B] opacity-75 dark:border-[#1E3A54] dark:bg-[#0B1F30] dark:text-[#7E9EB8]';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={answered !== null}
                    onClick={() => submitMcq(optIdx)}
                    data-testid={`qp-option-${optIdx}`}
                    className={`flex min-h-[50px] w-full items-start gap-3 rounded-2xl border-[1.5px] px-4 py-3 text-start text-[15px] font-semibold leading-7 transition-colors ${styleClass}`}
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-current/25 text-xs font-extrabold tabular-nums">
                      {optionsLtr ? optIdx + 1 : num(optIdx + 1)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <RichMathText text={opt} disableInteractive />
                    </span>
                    {answered !== null && isCorrect && (
                      <Check size={18} className="mt-1 shrink-0 text-[#059669] dark:text-[#34D399]" />
                    )}
                    {answered !== null && isSelected && !isCorrect && (
                      <X size={18} className="mt-1 shrink-0 text-[#DC2626] dark:text-[#F87171]" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={submitNumeric} className="mt-5 flex flex-wrap items-center gap-3">
              <input
                ref={numericRef}
                type="text"
                inputMode="decimal"
                value={numericInput}
                disabled={answered !== null}
                onChange={(e) => setNumericInput(e.target.value)}
                placeholder={t('پاسخ عددی (واحد SI)', 'Numeric answer (SI)')}
                className="min-h-[48px] flex-1 min-w-[180px] rounded-xl border-[1.5px] border-[#D5E3EE] bg-[#F8FAFC] px-4 text-center text-lg font-extrabold tabular-nums text-[#102B42] outline-none transition-colors focus:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#F1F6FB] dark:focus:border-[#64B5FF]"
              />
              {answered === null && (
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0066D6] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#0055B3] whitespace-nowrap shrink-0"
                >
                  {t('بررسی پاسخ', 'Check answer')}
                </button>
              )}
            </form>
          )}

          {/* Post-Answer Compact Feedback */}
          {answered !== null && (
            <div className="mt-5 border-t border-[#E5EFF6] pt-4 dark:border-[#244766]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <strong
                    className={`inline-flex items-center gap-1.5 text-base font-extrabold ${
                      answered === 'correct'
                        ? 'text-[#059669] dark:text-[#34D399]'
                        : 'text-[#DC2626] dark:text-[#F87171]'
                    }`}
                  >
                    {answered === 'correct' ? <Check size={18} /> : <X size={18} />}
                    <span>
                      {answered === 'correct'
                        ? currentRecord?.slow
                          ? t('درست ولی کمی کند — فردا دوباره مرور می‌شه', 'Correct but slow — queued for tomorrow')
                          : t('درست! عالی بود', 'Correct — well done')
                        : t('نشد — رفت تو جعبه مرور', 'Missed — added to review box')}
                    </span>
                  </strong>
                  {activeCard.kind === 'numeric' && answered === 'wrong' && (
                    <p className="mt-0.5 text-sm font-semibold text-[#47647A] tabular-nums dark:text-[#A4C6E0]">
                      {t(`پاسخ درست: ${num(activeCard.numericAnswer ?? 0)}`, `Answer: ${activeCard.numericAnswer ?? 0}`)}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={advance}
                  data-testid="qp-next-btn"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0066D6] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#0055B3] whitespace-nowrap shrink-0"
                >
                  <span>
                    {index + 1 >= queue.length
                      ? t('دیدن نتیجه راند', 'See summary')
                      : t('کارت بعدی', 'Next card')}
                  </span>
                  <NextIcon size={16} />
                </button>
              </div>

              {/* Mistake Reason Quick-Tagging */}
              {answered === 'wrong' && (
                <div className="mt-4">
                  <span className="block text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
                    {t('چرا غلط شد؟ (اختیاری — برای شناسایی الگو)', 'Why was it missed? (optional)')}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {reasons.map((item) => {
                      const active = currentRecord?.reason === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectReason(item.id)}
                          className={`min-h-[38px] rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'border-[#0066D6] bg-[#E5F2FF] text-[#0066D6] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                              : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#47647A] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Expandable Full Worked Solution + University Lesson Link */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowSolution((v) => !v)}
                  aria-expanded={showSolution}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[#0066D6] hover:underline dark:text-[#64B5FF] whitespace-nowrap shrink-0"
                >
                  <span>{showSolution ? t('بستن پاسخ تشریحی', 'Hide explanation') : t('مشاهده پاسخ تشریحی', 'Show explanation')}</span>
                  {showSolution ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>

                <a
                  href={activeCard.lessonUrl}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-[#47647A] transition-colors hover:text-[#0066D6] dark:text-[#A4C6E0] dark:hover:text-[#64B5FF]"
                >
                  <BookOpen size={14} />
                  <span>{fa ? activeCard.lessonLabelFa : activeCard.lessonLabelEn}</span>
                </a>
              </div>

              {showSolution && (
                <div className="mt-2.5 rounded-2xl border border-[#E5EFF6] bg-[#F8FAFC] px-4 py-3.5 text-sm leading-8 text-[#102B42] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3]">
                  <RichMathText text={fa ? activeCard.solutionFa : activeCard.solutionEn} />
                </div>
              )}
            </div>
          )}
        </article>
      </section>
    );
  }

  const modeSwitcher = (
    <div
      className="quick-modes"
      role="group"
      aria-label={t('بخش‌های تمرین سریع', 'Quick Practice views')}
    >
      {PRACTICE_MODES.map(({ id, fa: labelFa, en, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={hubMode === id}
          data-testid={`qp-mode-${id}`}
          onClick={() => setHubMode(id)}
        >
          <Icon size={19} aria-hidden="true" />
          {t(labelFa, en)}
        </button>
      ))}
    </div>
  );

  // View 3A: Audio Flash Queue (Phase 4)
  if (hubMode === 'audio') {
    return (
      <div className="space-y-4">
        {modeSwitcher}
        <AudioFlashPanel fa={fa} goal={goal} />
      </div>
    );
  }

  // View 3B: Speed Round (Phase 3)
  if (hubMode === 'speed') {
    return (
      <div className="space-y-4">
        {modeSwitcher}
        {storageError && (
          <p role="alert" className="rounded-xl border border-[#F5D08A] bg-[#FEF9EC] px-4 py-2.5 text-sm font-semibold text-[#7A3F06] dark:border-[#5C441B] dark:bg-[#31240E] dark:text-[#FDE68A]">
            {t('ذخیره محلی تمرین سریع انجام نشد.', 'Local Quick Practice progress could not be saved.')}
          </p>
        )}
        <SpeedRoundPanel
          fa={fa}
          goal={goal}
          state={state}
          source={source}
          subject={subject}
          onChangeSource={changeSource}
          onChangeSubject={setSubject}
          onSyncResults={syncSpeedRoundResults}
          onOpenMistakeBox={() => {
            setHubMode('hub');
            launchQueue('mistakes');
          }}
        />
      </div>
    );
  }

  // View 3B: Recurring Pattern Radar (Phase 2)
  if (hubMode === 'radar') {
    return (
      <div className="space-y-4">
        {modeSwitcher}
        {storageError && (
          <p role="alert" className="rounded-xl border border-[#F5D08A] bg-[#FEF9EC] px-4 py-2.5 text-sm font-semibold text-[#7A3F06] dark:border-[#5C441B] dark:bg-[#31240E] dark:text-[#FDE68A]">
            {t('ذخیره محلی تمرین سریع انجام نشد.', 'Local Quick Practice progress could not be saved.')}
          </p>
        )}
        <PatternRadarPanel
          fa={fa}
          state={state}
          source={source}
          subject={subject}
          onChangeSource={changeSource}
          onChangeSubject={setSubject}
          onPracticeTopic={launchTopic}
        />
      </div>
    );
  }

  const selection = subject === 'all' ? overview : overview.subjects.find(row => row.subjectId === subject);
  const reviewCount = selection ? selection.mistakes + selection.slow : 0;
  const reviewSize = reviewCount || selection?.due || 0;
  const allSubjects = t('همهٔ درس‌ها', 'All subjects');
  const metrics = [
    {
      icon: CircleCheck, label: t('حل‌شده امروز', 'Solved today'), value: overview.todaySolved,
      detail: overview.todaySolved
        ? t(`دقت ${num(overview.accuracyPercent)}٪`, `${overview.accuracyPercent}% accuracy`)
        : t('آمادهٔ شروع', 'Ready to start'),
    },
    {
      icon: Award, label: t('تسلط کامل', 'Mastered'), value: overview.mastered,
      detail: t(`از ${num(overview.total)} کارت`, `of ${overview.total} cards`),
    },
    {
      icon: RotateCcw, label: t('نیاز به تمرین', 'Needs practice'), value: overview.mistakes + overview.slow,
      detail: t(`${num(overview.mistakes)} غلط · ${num(overview.slow)} کند`, `${overview.mistakes} missed · ${overview.slow} slow`),
    },
    {
      icon: Layers3, label: t('کارت تازه', 'New cards'), value: overview.fresh,
      detail: t(`${num(overview.due)} کارت موعددار`, `${overview.due} cards due`),
    },
  ];

  return (
    <div className="space-y-4" data-testid="quick-practice-hub">
      {modeSwitcher}
      {storageError && (
        <p role="alert" className="rounded-xl border border-[#F5D08A] bg-[#FEF9EC] px-4 py-2.5 text-sm font-semibold text-[#7A3F06] dark:border-[#5C441B] dark:bg-[#31240E] dark:text-[#FDE68A]">
          {t('ذخیره محلی تمرین سریع انجام نشد.', 'Local Quick Practice progress could not be saved.')}
        </p>
      )}

      <section className="quick-panel">
        <div className="quick-hero">
          <div className="quick-art" aria-hidden="true">
            <svg viewBox="0 0 400 140" fill="none" stroke="currentColor">
              <path d="M0 105H400M0 111H400M8 105 72 37H328L392 105M72 105V37l64 68V37l64 68 64-68v68l64-68v68M200 37v68" strokeWidth="2" />
              <path d="M7 128H393M8 116v19M392 116v19M72 13v20M328 13v20M68 20h264M68 24l8-8m248 8 8-8M4 132l8-8m376 8 8-8" />
            </svg>
            <img src="/images/omran-c/review.webp" alt="" width="320" height="240" />
          </div>
          <div className="quick-intro">
            <h1><Zap size={28} fill="currentColor" aria-hidden="true" />{t('تمرین سریع', 'Quick Practice')}</h1>
            <p aria-live="polite">
              {activeSubjectMeta ? t(activeSubjectMeta.shortFa, activeSubjectMeta.shortEn) : allSubjects}
              {' · '}<span className="whitespace-nowrap">{num(selection?.total ?? 0)} {t('کارت', 'cards')}</span>
            </p>
          </div>
          <div className="quick-size" role="group" aria-label={t('تعداد کارت در هر راند', 'Cards per round')}>
            <span>{t('تعداد کارت در هر راند', 'Cards per round')}</span>
            <div>
              {ROUND_SIZES.map(size => (
                <button key={size} type="button" aria-pressed={roundSize === size} onClick={() => setRoundSize(size)}>
                  {num(size)}
                </button>
              ))}
            </div>
          </div>
          <div className="quick-actions">
            <button type="button" disabled={!selection?.total} onClick={() => launchQueue('smart')} data-testid="quick-practice-start">
              <Play size={17} fill="currentColor" aria-hidden="true" />
              {t('شروع تمرین', 'Start practice')}
            </button>
            <button type="button" disabled={!reviewSize} onClick={() => launchQueue(reviewCount ? 'mistakes' : 'due')}>
              <RotateCcw size={17} aria-hidden="true" />
              {t('جعبه مرور', 'Review box')}
              {reviewSize > 0 && <span>{num(reviewSize)}</span>}
            </button>
          </div>
        </div>

        <dl className="quick-stats">
          {metrics.map(({ icon: Icon, label, value, detail }) => (
            <div key={label}>
              <dt><Icon size={17} aria-hidden="true" />{label}</dt>
              <dd><strong>{num(value)}</strong> {detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="quick-panel quick-library">
        <div className="quick-filters">
          <h2>{t('انتخاب درس', 'Subjects')}</h2>
          <button type="button" aria-pressed={subject === 'all'} onClick={() => setSubject('all')}>
            {subject === 'all' ? <Check size={16} aria-hidden="true" /> : <Layers3 size={16} aria-hidden="true" />}
            {allSubjects}
          </button>
          <div role="group" aria-label={t('منبع کارت‌ها', 'Card source')}>
            {([
              ['all', t('همهٔ کارت‌ها', 'All cards')],
              ['university', t('دانشگاهی', 'University')],
              ['archive', t('آرشیو ۱۴۰۰–۱۴۰۵', '1400–1405 Archive')],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={source === id} onClick={() => changeSource(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="quick-subjects">
          {overview.subjects.map(row => {
            const meta = ARSHAD_1264_SUBJECTS.find(s => s.id === row.subjectId)!;
            const Icon = SUBJECT_ICONS[row.subjectId];
            const selected = subject === row.subjectId;
            const pct = row.total ? Math.round((row.mastered / row.total) * 100) : 0;
            const alerts = row.mistakes + row.slow;
            return (
              <button
                key={row.subjectId}
                type="button"
                data-subject={row.subjectId}
                disabled={!row.total}
                aria-pressed={selected}
                onClick={() => setSubject(selected ? 'all' : row.subjectId)}
              >
                <span className="quick-symbol"><Icon size={22} aria-hidden="true" /></span>
                <strong>{t(meta.shortFa, meta.shortEn)}</strong>
                <span>{num(row.total)} {t('کارت', 'cards')}</span>
                {selected && <CircleCheck className="quick-check" size={19} aria-hidden="true" />}
                <span className="quick-track" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
                <span className="quick-mastery">
                  <span>{t(`تسلط ${num(pct)}٪`, `${pct}% mastery`)}
                    {row.mastered > 0 && ` · ${num(row.mastered)} ${t('کارت', 'cards')}`}
                  </span>
                  {alerts > 0 && <span>{t(`${num(alerts)} برای مرور`, `${alerts} to review`)}</span>}
                </span>
              </button>
            );
          })}
        </div>
        {renderCompanionLinks(false)}
      </section>
    </div>
  );
};
