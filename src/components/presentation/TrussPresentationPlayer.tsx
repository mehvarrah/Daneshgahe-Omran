import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  List,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import {
  computeTrussJointsState,
  computeWatchdogTimeoutMs,
  resolveStageAudioUrls,
  type AutoPresentationDeck,
} from '../../lib/presentation/auto_presentation';
import { TrussStep4Simulator } from './TrussStep4Simulator';

interface TrussPresentationPlayerProps {
  deck: AutoPresentationDeck;
  langMode?: LangMode;
}

type AudioMode = 'primary' | 'fallback' | 'timer_fallback';

function toFaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

/** LTR zero-padded MM:SS format (e.g. 00:14 / 00:36). */
function formatMMSS(sec: number): string {
  const safe = Number.isFinite(sec) && sec >= 0 ? Math.floor(sec) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Splits a LaTeX formula on top-level \qquad and \quad breaks so long formulas
 * wrap naturally across lines on mobile instead of truncating or overflowing.
 */
function splitDisplayFormulaClauses(latex: string): string[] {
  const chunks: string[] = [];
  let braceDepth = 0;
  let start = 0;
  let i = 0;
  while (i < latex.length) {
    const ch = latex[i];
    if (ch === '{') {
      braceDepth += 1;
      i += 1;
      continue;
    }
    if (ch === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      i += 1;
      continue;
    }
    if (braceDepth === 0) {
      if (latex.startsWith('\\qquad', i)) {
        const part = latex.slice(start, i).trim();
        if (part) chunks.push(part);
        i += 6;
        start = i;
        continue;
      }
      if (latex.startsWith('\\quad', i) && !/[a-zA-Z]/.test(latex[i + 5] || '')) {
        const part = latex.slice(start, i).trim();
        if (part) chunks.push(part);
        i += 5;
        start = i;
        continue;
      }
    }
    i += 1;
  }
  const tail = latex.slice(start).trim();
  if (tail) chunks.push(tail);
  return chunks.length > 0 ? chunks : [latex];
}

const WrappingFormulaBlock: React.FC<{ latex: string }> = ({ latex }) => {
  const clauses = useMemo(() => splitDisplayFormulaClauses(latex), [latex]);
  return (
    <div
      dir="ltr"
      data-testid="truss-formula-block"
      className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 py-1 max-w-full leading-relaxed"
    >
      {clauses.map((clause, idx) => (
        <span key={idx} className="max-w-full break-words">
          <TextbookMath
            expr={clause}
            displayMode={false}
            size="md"
            disableInteractive
            className="whitespace-normal"
          />
        </span>
      ))}
    </div>
  );
};

/**
 * Step 3 Determinacy Explorer (m + r vs 2j) — belongs to Step 3, NOT Step 4.
 * Strictly user-controlled, touch-safe, pauses autoplay when manipulated.
 */
const Step3DeterminacyCheck: React.FC<{
  isFa: boolean;
  onUserInteract: () => void;
}> = ({ isFa, onUserInteract }) => {
  const [m, setM] = useState(7);
  const [r, setR] = useState(3);
  const [j, setJ] = useState(5);

  const state = useMemo(() => computeTrussJointsState(60, 'C', m, r, j), [m, r, j]);
  const lhs = state.detM + state.detR;
  const rhs = 2 * state.detJ;

  return (
    <div
      data-testid="truss-step3-determinacy"
      className="rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50/85 dark:bg-[#0D161A] p-3.5 sm:p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-extrabold text-[#173B59] dark:text-white">
          {isFa ? 'بررسی معینی استاتیکی (m + r در برابر 2j)' : 'Static Determinacy Check (m + r vs 2j)'}
        </span>
        <div className="flex items-center gap-2">
          <bdi dir="ltr" className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-100">
            {state.detM} + {state.detR} = {lhs}{' '}
            {lhs === rhs ? '=' : lhs > rhs ? '>' : '<'} 2({state.detJ}) = {rhs}
          </bdi>
          <span
            className={`font-bold ${
              state.determinacyStatus === 'determinate'
                ? 'text-emerald-700 dark:text-emerald-400'
                : state.determinacyStatus === 'indeterminate'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {state.determinacyStatus === 'determinate'
              ? isFa
                ? 'معین استاتیکی ✓'
                : 'Determinate ✓'
              : state.determinacyStatus === 'indeterminate'
                ? isFa
                  ? 'نامعین استاتیکی'
                  : 'Indeterminate'
                : isFa
                  ? 'ناپایدار!'
                  : 'Unstable!'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <label className="space-y-1">
          <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'تعداد اعضا (m)' : 'Members (m)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
              m = {m}
            </bdi>
          </div>
          <input
            type="range"
            min={3}
            max={15}
            step={1}
            value={m}
            onPointerDown={() => onUserInteract()}
            onChange={(e) => {
              onUserInteract();
              setM(Number(e.target.value));
            }}
            className="w-full accent-[#0066D6] cursor-pointer touch-none"
          />
        </label>

        <label className="space-y-1">
          <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'عکس‌العمل‌ها (r)' : 'Reactions (r)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
              r = {r}
            </bdi>
          </div>
          <input
            type="range"
            min={2}
            max={6}
            step={1}
            value={r}
            onPointerDown={() => onUserInteract()}
            onChange={(e) => {
              onUserInteract();
              setR(Number(e.target.value));
            }}
            className="w-full accent-[#0066D6] cursor-pointer touch-none"
          />
        </label>

        <label className="space-y-1">
          <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200">
            <span>{isFa ? 'تعداد گره‌ها (j)' : 'Joints (j)'}</span>
            <bdi dir="ltr" className="font-mono tabular-nums font-bold text-[#0066D6] dark:text-sky-400">
              j = {j}
            </bdi>
          </div>
          <input
            type="range"
            min={3}
            max={10}
            step={1}
            value={j}
            onPointerDown={() => onUserInteract()}
            onChange={(e) => {
              onUserInteract();
              setJ(Number(e.target.value));
            }}
            className="w-full accent-[#0066D6] cursor-pointer touch-none"
          />
        </label>
      </div>
    </div>
  );
};

interface QuizItem {
  id: string;
  qFa: string;
  qEn: string;
  options: readonly { id: string; fa: string; en: string; correct?: boolean }[];
  explainFa: string;
  explainEn: string;
}

const STEP8_QUIZ: readonly QuizItem[] = [
  {
    id: 'q1',
    qFa: '۱. در خرپایی با ۷ عضو (m)، ۳ عکس‌العمل تکیه‌گاهی (r) و ۵ گره (j)، وضعیت معینی چگونه است؟',
    qEn: '1. A truss has m = 7 members, r = 3 support reactions, and j = 5 joints. Its status is:',
    options: [
      { id: 'a', fa: 'معین استاتیکی (m + r = 2j)', en: 'Statically determinate (m + r = 2j)', correct: true },
      { id: 'b', fa: 'نامعین استاتیکی (m + r > 2j)', en: 'Statically indeterminate (m + r > 2j)' },
      { id: 'c', fa: 'ناپایدار (m + r < 2j)', en: 'Unstable (m + r < 2j)' },
    ],
    explainFa: 'دقیقاً درست! 7 + 3 = 10 برابر 2 × 5 = 10 است، پس خرپا معین استاتیکی است.',
    explainEn: 'Correct! 7 + 3 = 10 equals 2(5) = 10, so the truss is statically determinate.',
  },
  {
    id: 'q2',
    qFa: '۲. اگر دو عضو غیرهم‌خط در یک گره بدون بار خارجی و بدون تکیه‌گاه به هم برسند، نیروی هر دو عضو چقدر است؟',
    qEn: '2. If two non-collinear members meet at an unloaded, unsupported joint, their forces are:',
    options: [
      { id: 'a', fa: 'هر دو مساوی بار کل P', en: 'Both equal to P' },
      { id: 'b', fa: 'هر دو صفر (عضو صفرنیرو)', en: 'Both zero (zero-force members)', correct: true },
      { id: 'c', fa: 'یکی کششی و یکی فشاری برابر', en: 'Equal and opposite' },
    ],
    explainFa: 'آفرین! از تعادل ΣFx = 0 و ΣFy = 0 در گره آزاد بدون بار، هر دو عضو دقیقاً صفرنیرو می‌شوند.',
    explainEn: 'Spot on! Planar equilibrium at an unloaded 2-bar joint forces both member forces to zero.',
  },
  {
    id: 'q3',
    qFa: '۳. در خرپای سادهٔ دو‌سرساده زیر بار ثقلی رو به پایین (مثل بار روی گره C)، وضعیت یال بالایی و پایینی چیست؟',
    qEn: '3. Under downward gravity load on a simply supported truss (e.g. at C), the chords are in:',
    options: [
      { id: 'a', fa: 'یال بالایی در فشار (−) و یال پایینی در کشش (+)', en: 'Top chord compression (−), bottom chord tension (+)', correct: true },
      { id: 'b', fa: 'یال بالایی در کشش (+) و یال پایینی در فشار (−)', en: 'Top chord tension (+), bottom chord compression (−)' },
      { id: 'c', fa: 'هر دو یال صفرنیرو هستند', en: 'Both chords are zero-force' },
    ],
    explainFa: 'کاملاً صحیح! زیر بار ثقلی، خرپا به سمت پایین خیز برمی‌دارد؛ یال بالایی فشرده (−) و یال پایینی کشیده (+) می‌شود.',
    explainEn: 'Right! Sagging under gravity compresses the top chord (−) and tensions the bottom chord (+).',
  },
];

const Step8MiniQuiz: React.FC<{
  isFa: boolean;
  onUserInteract: () => void;
}> = ({ isFa, onUserInteract }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  return (
    <div data-testid="truss-step8-quiz" className="space-y-3">
      {STEP8_QUIZ.map((item) => {
        const chosen = answers[item.id];
        const chosenOpt = item.options.find((o) => o.id === chosen);
        return (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200/85 dark:border-slate-700/80 bg-slate-50/75 dark:bg-[#0D161A] p-3.5 space-y-2.5"
          >
            <p className="text-xs sm:text-sm font-bold text-[#173B59] dark:text-white text-start leading-relaxed">
              {isFa ? item.qFa : item.qEn}
            </p>
            <div className="space-y-1.5">
              {item.options.map((opt) => {
                const isSelected = chosen === opt.id;
                const isRight = Boolean(opt.correct);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onUserInteract();
                      setAnswers((prev) => ({ ...prev, [item.id]: opt.id }));
                    }}
                    className={`w-full min-h-[40px] px-3 py-2 rounded-lg border text-xs font-semibold text-start transition-colors cursor-pointer ${
                      isSelected
                        ? isRight
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                          : 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] text-slate-700 dark:text-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {isFa ? opt.fa : opt.en}
                  </button>
                );
              })}
            </div>
            {chosenOpt && (
              <p
                className={`text-xs leading-relaxed text-start font-medium ${
                  chosenOpt.correct
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-amber-700 dark:text-amber-300'
                }`}
              >
                {chosenOpt.correct
                  ? isFa
                    ? item.explainFa
                    : item.explainEn
                  : isFa
                    ? 'دوباره بررسی کنید — به فرمول و شهود مراحل قبلی دقت کنید.'
                    : 'Try again — revisit the intuition and equations from earlier steps.'}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Gemini Agent Canvas-faithful Interactive Auto-Presentation Player for `f1_trusses`:
 * - Single active step card (Step 1 of 9 ... 9 of 9); step changes replace content in place
 * - Table-of-contents drawer (open/close button, 9 named steps with visited checkmarks)
 * - ZERO page scrolling (never calls window.scroll*, scrollIntoView, or focus without preventScroll)
 * - In-place section highlighting during narration; internal scroll container resets scrollTop = 0 on step change
 * - Sticky bottom player bar above safe-area inset with 9 clickable segments, Play/Pause, Prev, Next, Restart, Autoplay, Sound, step counter, and LTR MM:SS / MM:SS timer
 * - Step 4 hosts the strictly user-controlled Gemini Warren Truss simulator; interacting pauses autoplay
 */
export const TrussPresentationPlayer: React.FC<TrussPresentationPlayerProps> = ({
  deck,
  langMode = 'fa',
}) => {
  const isFa = langMode !== 'en';
  const totalStages = deck.stages.length;

  const [stageIdx, setStageIdx] = useState(0);
  const [visitedSteps, setVisitedSteps] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [tocOpen, setTocOpen] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [completed, setCompleted] = useState(false);

  const [audioMode, setAudioMode] = useState<AudioMode>('primary');
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const cardScrollRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const audioStallGuardRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const fallbackStartedAtRef = useRef<number>(0);
  const fallbackOffsetSecRef = useRef<number>(0);

  const isPlayingRef = useRef(isPlaying);
  const autoAdvanceRef = useRef(autoAdvance);
  const stageIdxRef = useRef(stageIdx);
  const audioModeRef = useRef(audioMode);
  const audioDurationRef = useRef(audioDuration);

  isPlayingRef.current = isPlaying;
  autoAdvanceRef.current = autoAdvance;
  stageIdxRef.current = stageIdx;
  audioModeRef.current = audioMode;
  audioDurationRef.current = audioDuration;

  const clearTimers = useCallback(() => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
    if (audioStallGuardRef.current !== null) {
      window.clearTimeout(audioStallGuardRef.current);
      audioStallGuardRef.current = null;
    }
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const activeStage = deck.stages[Math.min(stageIdx, totalStages - 1)];
  const stageUrls = useMemo(
    () => (activeStage ? resolveStageAudioUrls(activeStage) : null),
    [activeStage]
  );

  // Scroll ONLY the presentation card's own inner scroll container to top on step change (never touches page scroll!)
  useEffect(() => {
    if (cardScrollRef.current) {
      cardScrollRef.current.scrollTop = 0;
    }
  }, [stageIdx]);

  // Mark current step visited
  useEffect(() => {
    setVisitedSteps((prev) => {
      if (prev.has(stageIdx)) return prev;
      const next = new Set(prev);
      next.add(stageIdx);
      return next;
    });
  }, [stageIdx]);

  const advanceOrFinish = useCallback(() => {
    clearTimers();
    const current = stageIdxRef.current;
    if (autoAdvanceRef.current && current < totalStages - 1) {
      fallbackOffsetSecRef.current = 0;
      setCurrentTime(0);
      setAudioDuration(null);
      setAudioMode('primary');
      setStatusMessage(null);
      setCompleted(false);
      setStageIdx(current + 1);
    } else {
      setIsPlaying(false);
      if (current >= totalStages - 1) {
        setCompleted(true);
      }
    }
  }, [clearTimers, totalStages]);

  const armWatchdog = useCallback(
    (knownDurationSec: number | null, elapsedSec: number, usingAudio: boolean) => {
      if (!activeStage) return;
      if (watchdogRef.current !== null) {
        window.clearTimeout(watchdogRef.current);
        watchdogRef.current = null;
      }
      const timeoutMs = computeWatchdogTimeoutMs(
        knownDurationSec,
        activeStage.estimatedDurationSec,
        elapsedSec,
        usingAudio
      );
      watchdogRef.current = window.setTimeout(() => {
        if (!isPlayingRef.current) return;
        advanceOrFinish();
      }, timeoutMs);
    },
    [activeStage, advanceOrFinish]
  );

  // Sync mute state
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Audio playback + lightweight progress clock (never mutates simulator controls, never scrolls page)
  useEffect(() => {
    clearTimers();
    if (!activeStage || !stageUrls) return;

    const audio = audioRef.current;
    if (!isPlaying) {
      if (audio && !audio.paused) {
        audio.pause();
      }
      return;
    }

    const startProgressClock = (mode: AudioMode) => {
      timerIntervalRef.current = window.setInterval(() => {
        if (!isPlayingRef.current) return;
        const targetSec = Math.max(
          1,
          mode !== 'timer_fallback' && audioDurationRef.current && audioDurationRef.current > 0.5
            ? audioDurationRef.current
            : activeStage.estimatedDurationSec
        );
        let elapsedSec = 0;
        if (mode === 'timer_fallback') {
          elapsedSec =
            fallbackOffsetSecRef.current + (performance.now() - fallbackStartedAtRef.current) / 1000;
        } else if (audio && Number.isFinite(audio.currentTime) && audio.currentTime > 0) {
          elapsedSec = audio.currentTime;
        } else {
          elapsedSec =
            fallbackOffsetSecRef.current + (performance.now() - fallbackStartedAtRef.current) / 1000;
        }

        const clamped = Math.min(targetSec, Math.max(0, elapsedSec));
        setCurrentTime(clamped);

        if (mode === 'timer_fallback' && elapsedSec >= targetSec) {
          setCurrentTime(targetSec);
          advanceOrFinish();
        }
      }, 200);
    };

    fallbackStartedAtRef.current = performance.now();

    if (audioMode === 'timer_fallback') {
      armWatchdog(null, fallbackOffsetSecRef.current, false);
      startProgressClock('timer_fallback');
      return clearTimers;
    }

    if (!audio) {
      setAudioMode('timer_fallback');
      return clearTimers;
    }

    const targetUrl = audioMode === 'primary' ? stageUrls.primaryUrl : stageUrls.fallbackUrl;
    if (audio.src !== targetUrl) {
      audio.src = targetUrl;
      audio.load();
    }
    audio.muted = isMuted;

    armWatchdog(
      Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : null,
      audio.currentTime || 0,
      true
    );
    startProgressClock(audioMode);

    // If CDN audio stalls, fall back cleanly to timed narration progression
    audioStallGuardRef.current = window.setTimeout(() => {
      if (!isPlayingRef.current || audioModeRef.current === 'timer_fallback') return;
      const a = audioRef.current;
      if (!a || (a.readyState < 2 && a.currentTime < 0.05)) {
        fallbackOffsetSecRef.current = Math.min(
          activeStage.estimatedDurationSec * 0.9,
          fallbackOffsetSecRef.current + (performance.now() - fallbackStartedAtRef.current) / 1000
        );
        setAudioMode('timer_fallback');
        setStatusMessage(
          isFa
            ? 'فایل صوتی این مرحله در دسترس نیست؛ ارائه با تایمر مرحله ادامه دارد.'
            : 'Stage narration audio is not available; continuing with step timer.'
        );
      }
    }, 2500);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (!isPlayingRef.current) return;
        fallbackOffsetSecRef.current =
          fallbackOffsetSecRef.current + (performance.now() - fallbackStartedAtRef.current) / 1000;
        setAudioMode('timer_fallback');
        setStatusMessage(
          isFa
            ? 'پخش خودکار صدا در مرورگر محدود است؛ ارائه با تایمر ادامه دارد.'
            : 'Browser audio playback unavailable; continuing with step timer.'
        );
      });
    }

    return clearTimers;
  }, [activeStage, stageUrls, isPlaying, audioMode, isMuted, armWatchdog, advanceOrFinish, clearTimers, isFa]);

  useEffect(() => clearTimers, [clearTimers]);

  if (!activeStage || !stageUrls) return null;

  const goToStage = (nextIndex: number) => {
    const bounded = Math.max(0, Math.min(totalStages - 1, nextIndex));
    clearTimers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    fallbackOffsetSecRef.current = 0;
    setCurrentTime(0);
    setAudioDuration(null);
    setAudioMode('primary');
    setStatusMessage(null);
    setCompleted(false);
    setStageIdx(bounded);
  };

  const handleTogglePlay = () => {
    if (completed) {
      goToStage(0);
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      fallbackOffsetSecRef.current = currentTime;
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    goToStage(0);
    setIsPlaying(false);
  };

  /** Interacting with Step 4 simulator (or Step 3/8 controls) pauses autoplay advancement until Play is pressed again. */
  const handleUserSimulatorInteract = () => {
    if (isPlayingRef.current) {
      fallbackOffsetSecRef.current = currentTime;
      setIsPlaying(false);
    }
  };

  const handleAudioError = () => {
    if (audioMode === 'primary') {
      setAudioMode('fallback');
    } else if (audioMode === 'fallback') {
      fallbackOffsetSecRef.current = currentTime;
      setAudioMode('timer_fallback');
      setStatusMessage(
        isFa
          ? 'فایل صوتی این مرحله در دسترس نیست؛ ارائه با تایمر مرحله ادامه دارد.'
          : 'Stage narration audio is unavailable; continuing with step timer.'
      );
    }
  };

  const handleLoadedMetadata = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (Number.isFinite(audio.duration) && audio.duration > 0.5) {
      setAudioDuration(audio.duration);
      if (isPlayingRef.current && audioMode !== 'timer_fallback') {
        armWatchdog(audio.duration, audio.currentTime || 0, true);
      }
    }
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio || audioMode === 'timer_fallback') return;
    if (audio.currentTime > 0.05 && audioStallGuardRef.current !== null) {
      window.clearTimeout(audioStallGuardRef.current);
      audioStallGuardRef.current = null;
    }
  };

  const handleAudioEnded = () => {
    if (!isPlayingRef.current) return;
    advanceOrFinish();
  };

  const displayDurationSec =
    audioMode !== 'timer_fallback' && audioDuration && audioDuration > 0.5
      ? audioDuration
      : activeStage.estimatedDurationSec;

  const stepProgress01 = Math.min(1, Math.max(0, currentTime / Math.max(1, displayDurationSec)));

  // Subtle in-place section highlight synced to narration progress (ZERO scrolling, ZERO layout shift)
  const activeHighlightSection: 'analogy' | 'formula' | 'body' | 'narration' | null = !isPlaying
    ? null
    : stepProgress01 < 0.28
      ? 'analogy'
      : stepProgress01 < 0.52
        ? 'formula'
        : stepProgress01 < 0.78
          ? 'body'
          : 'narration';

  const sectionHighlightClass = (section: 'analogy' | 'formula' | 'body' | 'narration'): string =>
    activeHighlightSection === section
      ? 'border-[#0066D6] dark:border-sky-400 bg-sky-50/45 dark:bg-sky-950/25'
      : 'border-slate-200/85 dark:border-slate-700/80 bg-white dark:bg-[#111D22]';

  const spokenNarrationText = isFa
    ? activeStage.narrationScriptFa ?? activeStage.narrationCueFa
    : activeStage.narrationScriptEn ?? activeStage.narrationCueEn;

  const isStep4Simulator = activeStage.index === 4;
  const isStep3Determinacy = activeStage.index === 3;
  const isStep8Quiz = activeStage.index === 8;

  return (
    <section
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? `ارائهٔ خودکار تعاملی: ${deck.titleFa}` : `Interactive presentation: ${deck.titleEn}`}
      data-testid={`auto-presentation-${deck.lessonId}`}
      data-playing={isPlaying ? 'true' : 'false'}
      data-total-stages={totalStages}
      data-active-step={activeStage.index}
      className="relative uni-panel overflow-x-clip rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#111D22] flex flex-col w-full max-w-full min-w-0 box-border"
    >
      {/* Hidden synced narration audio element */}
      <audio
        ref={audioRef}
        preload="none"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleAudioEnded}
        onError={handleAudioError}
        aria-hidden="true"
      />

      {/* Clean Compact Header: Title + Step Counter + Table-of-Contents Drawer Trigger */}
      <header className="px-4 sm:px-5 py-3 border-b border-slate-200/85 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-[#111D22] rounded-t-2xl">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#0066D6] dark:text-sky-400">
            <span className="inline-flex items-center gap-1.5">
              <Presentation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isFa ? 'ارائهٔ خودکار تعاملی' : 'Interactive Presentation'}</span>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              {isFa
                ? `مرحله ${toFaDigits(activeStage.index)} از ${toFaDigits(totalStages)}`
                : `Step ${activeStage.index} of ${totalStages}`}
            </span>
          </div>
          <h2 className="text-sm sm:text-base font-extrabold text-[#173B59] dark:text-white text-start leading-snug">
            {isFa ? deck.titleFa : deck.titleEn}
          </h2>
        </div>

        <button
          type="button"
          data-testid="truss-toc-open-btn"
          aria-expanded={tocOpen}
          aria-controls="truss-toc-drawer"
          onClick={() => setTocOpen((v) => !v)}
          className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <List className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isFa ? 'فهرست مراحل' : 'Contents'}</span>
        </button>
      </header>

      {/* Table-of-Contents Drawer (replaces 1–9 tab row & 4 sub-step pills) */}
      {tocOpen && (
        <div
          id="truss-toc-drawer"
          data-testid="truss-toc-drawer"
          role="dialog"
          aria-label={isFa ? 'فهرست ۹ مرحلهٔ درس خرپا' : 'Table of contents: 9 steps'}
          className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-[#0D161A] px-4 sm:px-5 py-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
              {isFa ? 'فهرست مراحل (۹ گام)' : 'Table of Contents (9 Steps)'}
            </h3>
            <button
              type="button"
              data-testid="truss-toc-close-btn"
              onClick={() => setTocOpen(false)}
              aria-label={isFa ? 'بستن فهرست مراحل' : 'Close table of contents'}
              className="min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
            {deck.stages.map((st, idx) => {
              const isCurrent = idx === stageIdx;
              const isVisited = visitedSteps.has(idx) || completed;
              return (
                <li key={st.id}>
                  <button
                    type="button"
                    data-testid={`truss-toc-step-${st.index}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => {
                      goToStage(idx);
                      setTocOpen(false);
                    }}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#0066D6] text-white border-[#0066D6] font-bold'
                        : 'bg-white dark:bg-[#111D22] text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 font-semibold'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="font-mono tabular-nums shrink-0 opacity-85">
                        {isFa ? toFaDigits(st.index) : st.index}.
                      </span>
                      <span className="truncate">{isFa ? st.titleFa : st.titleEn}</span>
                    </span>
                    {isVisited && (
                      <Check
                        className={`w-4 h-4 shrink-0 ${
                          isCurrent ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                        aria-label={isFa ? 'مشاهده شده' : 'Visited'}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* Single Active Step Card (own internal scroll container; resets scrollTop = 0 on step change) */}
      <div
        ref={cardScrollRef}
        data-testid="truss-card-scroll-container"
        className="p-4 pb-36 sm:px-5 sm:pt-5 sm:pb-36 md:p-5 lg:p-6 space-y-4 overflow-y-auto overscroll-contain max-h-[max(15rem,calc(100dvh-18.5rem-env(safe-area-inset-bottom,0px)))] md:max-h-[72vh] min-w-0"
      >
        <article aria-live="polite" className="space-y-4 max-w-4xl mx-auto min-w-0">
          {/* Active Step Title */}
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#0066D6] dark:text-sky-400 text-start">
              {isFa
                ? `گام ${toFaDigits(activeStage.index)} از ${toFaDigits(totalStages)}`
                : `Step ${activeStage.index} of ${totalStages}`}
            </div>
            <h3 className="text-base sm:text-xl font-extrabold text-[#173B59] dark:text-white leading-snug text-start">
              {isFa ? activeStage.titleFa : activeStage.titleEn}
            </h3>
          </div>

          {/* 1. Intuitive Analogy / Overview */}
          <div
            data-highlight-section="analogy"
            data-highlighted={activeHighlightSection === 'analogy' ? 'true' : 'false'}
            className={`rounded-xl border p-3.5 sm:p-4 space-y-1.5 transition-colors ${sectionHighlightClass(
              'analogy'
            )}`}
          >
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 text-start">
              {isFa ? 'درک شهودی' : 'Core Intuition'}
            </div>
            <p className="text-sm sm:text-[15px] leading-[1.9] text-slate-800 dark:text-slate-200 text-start">
              {isFa ? activeStage.analogyFa : activeStage.analogyEn}
            </p>
          </div>

          {/* 2. Key Formula (always wraps cleanly, never truncates) */}
          <div
            data-highlight-section="formula"
            data-highlighted={activeHighlightSection === 'formula' ? 'true' : 'false'}
            className={`rounded-xl border p-3.5 sm:p-4 space-y-2 transition-colors ${sectionHighlightClass(
              'formula'
            )}`}
          >
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 text-start">
              {isFa ? 'رابطهٔ کلیدی' : 'Key Equation'}
            </div>
            <WrappingFormulaBlock latex={activeStage.formulaLatex} />
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed text-start">
              {isFa ? activeStage.formulaCaptionFa : activeStage.formulaCaptionEn}
            </p>
          </div>

          {/* 3. Step-Specific Interactive Section */}
          {isStep4Simulator && (
            <div
              data-highlight-section="body"
              data-highlighted={activeHighlightSection === 'body' ? 'true' : 'false'}
              className="min-w-0"
            >
              <TrussStep4Simulator
                isFa={isFa}
                onUserInteract={handleUserSimulatorInteract}
              />
            </div>
          )}

          {isStep3Determinacy && (
            <div
              data-highlight-section="body"
              data-highlighted={activeHighlightSection === 'body' ? 'true' : 'false'}
            >
              <Step3DeterminacyCheck
                isFa={isFa}
                onUserInteract={handleUserSimulatorInteract}
              />
            </div>
          )}

          {isStep8Quiz && (
            <div
              data-highlight-section="body"
              data-highlighted={activeHighlightSection === 'body' ? 'true' : 'false'}
            >
              <Step8MiniQuiz
                isFa={isFa}
                onUserInteract={handleUserSimulatorInteract}
              />
            </div>
          )}

          {/* 4. Engineering Takeaway & Common Trap */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200/85 dark:border-slate-700/80 bg-slate-50/75 dark:bg-[#0D161A] p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#173B59] dark:text-sky-300">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#0066D6] dark:text-sky-400" aria-hidden="true" />
                <span>{isFa ? 'نکتهٔ مهندسی' : 'Engineering Takeaway'}</span>
              </div>
              <p className="text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed text-start">
                {isFa ? activeStage.takeawayFa : activeStage.takeawayEn}
              </p>
            </div>

            {(activeStage.commonTrapFa || activeStage.commonTrapEn) && (
              <div className="rounded-xl border border-amber-200/90 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <span>{isFa ? 'دام رایج' : 'Common Trap'}</span>
                </div>
                <p className="text-xs sm:text-[13px] text-amber-950 dark:text-amber-100 leading-relaxed text-start">
                  {isFa
                    ? activeStage.commonTrapFa ?? activeStage.commonTrapEn
                    : activeStage.commonTrapEn ?? activeStage.commonTrapFa}
                </p>
              </div>
            )}
          </div>

          {/* 5. Verbatim Spoken Narration Transcript */}
          <div
            data-highlight-section="narration"
            data-highlighted={activeHighlightSection === 'narration' ? 'true' : 'false'}
            className={`rounded-xl border p-3.5 sm:p-4 space-y-1.5 transition-colors ${sectionHighlightClass(
              'narration'
            )}`}
          >
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 text-start">
              {isFa ? 'متن روایت گوینده' : 'Spoken Narration'}
            </div>
            <p
              data-testid="presentation-narration-text"
              className="text-xs sm:text-[13.5px] leading-[1.9] text-slate-700 dark:text-slate-300 text-start"
            >
              {spokenNarrationText}
            </p>
            {statusMessage && (
              <p
                data-testid="presentation-audio-status"
                className="text-[11px] text-[#0066D6] dark:text-sky-400 text-start leading-relaxed pt-1"
              >
                {statusMessage}
              </p>
            )}
          </div>
        </article>
      </div>

      {/* Sticky Bottom Player Bar (lifted above MobileNavDock + safe-area on < md, flush bottom on md+) */}
      <footer
        data-testid="truss-bottom-player-bar"
        className="sticky bottom-[calc(4.75rem+max(0.75rem,env(safe-area-inset-bottom,0px)))] md:bottom-0 z-[28] w-full max-w-full min-w-0 box-border border-t border-slate-200/95 dark:border-slate-700/90 bg-white/98 dark:bg-[#111D22]/98 backdrop-blur-md shadow-[0_-6px_20px_-6px_rgba(15,23,42,0.14)] dark:shadow-[0_-6px_20px_-6px_rgba(0,0,0,0.45)] md:shadow-none px-2.5 sm:px-4 md:px-5 pt-2 md:pt-2.5 pb-2 md:pb-[max(0.75rem,env(safe-area-inset-bottom))] rounded-b-2xl space-y-1.5 md:space-y-2.5"
      >
        {/* 9-Segment Clickable Progress Bar */}
        <div
          className="grid grid-cols-9 gap-1 sm:gap-1.5 w-full max-w-full min-w-0 box-border"
          role="group"
          aria-label={isFa ? 'نوار پیشرفت ۹ مرحله‌ای (برای پرش کلیک کنید)' : '9-step segmented progress bar'}
        >
          {deck.stages.map((st, idx) => {
            const isCurrent = idx === stageIdx;
            const isDone = idx < stageIdx || completed;
            const fillScale = isDone ? 1 : isCurrent ? Math.max(0.12, stepProgress01) : 0;
            return (
              <button
                key={st.id}
                type="button"
                data-testid={`truss-progress-segment-${st.index}`}
                aria-label={
                  isFa
                    ? `رفتن به مرحله ${toFaDigits(st.index)} از ${toFaDigits(totalStages)}: ${st.titleFa}`
                    : `Jump to step ${st.index} of ${totalStages}: ${st.titleEn}`
                }
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => goToStage(idx)}
                className="group w-full min-w-0 box-border py-1 md:py-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066D6] rounded"
              >
                <span className="block h-1.5 md:h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <span
                    className={`block h-full w-full transition-transform duration-150 ${
                      isCurrent
                        ? 'bg-[#0066D6] dark:bg-sky-400'
                        : isDone
                          ? 'bg-[#0066D6]/65 dark:bg-sky-500/70'
                          : 'bg-transparent'
                    }`}
                    style={{
                      transformOrigin: isFa ? 'right center' : 'left center',
                      transform: `scaleX(${fillScale})`,
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Controls: 2 compact rows below md (Row 1: Nav + Step/Time, Row 2: Autoplay + Sound); single row on md+ */}
        <div className="flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-1.5 md:gap-2 w-full max-w-full min-w-0 box-border">
          {/* Row 1 (< md): Primary Playback Navigation + Step Counter & Full LTR Time */}
          <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 w-full md:w-auto md:flex-1 min-w-0 max-w-full box-border">
            {/* Primary Playback Navigation */}
            <div className="flex flex-wrap items-center gap-1 md:gap-1.5 min-w-0 max-w-full box-border">
              <button
                type="button"
                data-testid="presentation-play-btn"
                onClick={handleTogglePlay}
                aria-label={
                  completed
                    ? isFa
                      ? 'پخش مجدد ارائه'
                      : 'Replay presentation'
                    : isPlaying
                      ? isFa
                        ? 'توقف موقت'
                        : 'Pause'
                      : isFa
                        ? 'پخش ارائه'
                        : 'Play'
                }
                className="min-h-[36px] md:min-h-[42px] px-2.5 md:px-3.5 py-1.5 md:py-2 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1 md:gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer box-border"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" aria-hidden="true" />
                    <span>{isFa ? 'توقف' : 'Pause'}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0" aria-hidden="true" />
                    <span>{completed ? (isFa ? 'پخش مجدد' : 'Replay') : isFa ? 'پخش' : 'Play'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                data-testid="presentation-prev-btn"
                disabled={stageIdx === 0}
                onClick={() => goToStage(stageIdx - 1)}
                aria-label={isFa ? 'مرحله قبلی' : 'Previous step'}
                className="min-h-[36px] min-w-[34px] md:min-h-[42px] md:min-w-[42px] px-1.5 md:px-2.5 py-1.5 md:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer box-border"
              >
                {isFa ? (
                  <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden md:inline">{isFa ? 'قبلی' : 'Prev'}</span>
              </button>

              <button
                type="button"
                data-testid="presentation-next-btn"
                disabled={stageIdx >= totalStages - 1}
                onClick={() => goToStage(stageIdx + 1)}
                aria-label={isFa ? 'مرحله بعدی' : 'Next step'}
                className="min-h-[36px] min-w-[34px] md:min-h-[42px] md:min-w-[42px] px-1.5 md:px-2.5 py-1.5 md:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer box-border"
              >
                <span className="hidden md:inline">{isFa ? 'بعدی' : 'Next'}</span>
                {isFa ? (
                  <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                data-testid="presentation-restart-btn"
                onClick={handleRestart}
                aria-label={isFa ? 'شروع مجدد از مرحله ۱' : 'Restart from step 1'}
                className="min-h-[36px] min-w-[34px] md:min-h-[42px] md:min-w-[42px] px-1.5 md:px-2.5 py-1.5 md:py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer box-border"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">{isFa ? 'شروع مجدد' : 'Restart'}</span>
              </button>
            </div>

            {/* Step Counter & Full Elapsed/Total Time (LTR) */}
            <div className="flex items-center gap-1 md:gap-2 text-[10.5px] sm:text-xs text-slate-600 dark:text-slate-300 font-semibold min-w-0 max-w-full box-border">
              <span data-testid="presentation-stage-counter" className="whitespace-nowrap">
                {isFa
                  ? `مرحله ${toFaDigits(activeStage.index)} از ${toFaDigits(totalStages)}`
                  : `Step ${activeStage.index} of ${totalStages}`}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 shrink-0">·</span>
              <bdi
                dir="ltr"
                data-testid="presentation-time-readout"
                className="font-mono tabular-nums tracking-tight md:tracking-normal text-slate-700 dark:text-slate-200 whitespace-nowrap"
              >
                {formatMMSS(currentTime)} / {formatMMSS(displayDurationSec)}
              </bdi>
            </div>
          </div>

          {/* Row 2 (< md): Autoplay & Sound Toggles */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-1.5 md:gap-2 w-full md:w-auto shrink-0 min-w-0 max-w-full box-border">
            <button
              type="button"
              data-testid="presentation-autoplay-btn"
              aria-pressed={autoAdvance}
              onClick={() => setAutoAdvance((v) => !v)}
              aria-label={isFa ? 'تغییر وضعیت پخش خودکار مرحله بعد' : 'Toggle autoplay'}
              className={`min-h-[36px] md:min-h-[40px] px-2.5 py-1 md:py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold whitespace-nowrap max-w-full box-border transition-colors cursor-pointer ${
                autoAdvance
                  ? 'border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-[#0066D6] dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D161A] text-slate-600 dark:text-slate-400'
              }`}
            >
              {isFa
                ? autoAdvance
                  ? 'پخش خودکار: روشن'
                  : 'پخش خودکار: خاموش'
                : autoAdvance
                  ? 'Autoplay: On'
                  : 'Autoplay: Off'}
            </button>

            <button
              type="button"
              data-testid="presentation-mute-btn"
              aria-pressed={!isMuted}
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? (isFa ? 'روشن کردن صدا' : 'Unmute sound') : isFa ? 'خاموش کردن صدا' : 'Mute sound'}
              className="min-h-[36px] min-w-[36px] md:min-h-[40px] md:min-w-[40px] px-2 md:px-2.5 py-1 md:py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center shrink-0 box-border transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </footer>
    </section>
  );
};

export default TrussPresentationPlayer;
