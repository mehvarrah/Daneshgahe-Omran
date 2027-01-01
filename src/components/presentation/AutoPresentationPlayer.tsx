import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import {
  computeWatchdogTimeoutMs,
  getAutoPresentationForLesson,
  resolveStageAudioUrls,
  type AutoPresentationDeck,
} from '../../lib/presentation/auto_presentation';
import { PresentationSimulator } from './PresentationSimulators';

interface AutoPresentationPlayerProps {
  lessonId: string;
  langMode?: LangMode;
}

type AudioMode = 'primary' | 'fallback' | 'timer_fallback';

function toFaDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

function formatSeconds(sec: number, isFa: boolean): string {
  const safe = Number.isFinite(sec) && sec >= 0 ? Math.floor(sec) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  const raw = `${m}:${String(s).padStart(2, '0')}`;
  return isFa ? toFaDigits(raw) : raw;
}

export const AutoPresentationPlayer: React.FC<AutoPresentationPlayerProps> = ({
  lessonId,
  langMode = 'fa',
}) => {
  const deck: AutoPresentationDeck | null = useMemo(
    () => getAutoPresentationForLesson(lessonId),
    [lessonId]
  );

  const isFa = langMode !== 'en';
  const [stageIdx, setStageIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [audioMode, setAudioMode] = useState<AudioMode>('primary');
  const [audioDuration, setAudioDuration] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const fallbackIntervalRef = useRef<number | null>(null);
  const fallbackStartedAtRef = useRef<number>(0);
  const fallbackOffsetSecRef = useRef<number>(0);
  const isPlayingRef = useRef(isPlaying);
  const autoAdvanceRef = useRef(autoAdvance);
  const stageIdxRef = useRef(stageIdx);

  isPlayingRef.current = isPlaying;
  autoAdvanceRef.current = autoAdvance;
  stageIdxRef.current = stageIdx;

  // Reset state whenever switching to another lesson deck
  useEffect(() => {
    setStageIdx(0);
    setIsPlaying(false);
    setCompleted(false);
    setAudioMode('primary');
    setAudioDuration(null);
    setCurrentTime(0);
    setStatusMessage(null);
    fallbackOffsetSecRef.current = 0;
  }, [lessonId]);

  const clearTimers = useCallback(() => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
    if (fallbackIntervalRef.current !== null) {
      window.clearInterval(fallbackIntervalRef.current);
      fallbackIntervalRef.current = null;
    }
  }, []);

  const totalStages = deck?.stages.length ?? 0;
  const activeStage = deck ? deck.stages[Math.min(stageIdx, totalStages - 1)] : null;
  const stageUrls = useMemo(
    () => (activeStage ? resolveStageAudioUrls(activeStage) : null),
    [activeStage]
  );

  const advanceOrFinish = useCallback(() => {
    clearTimers();
    if (!deck) return;
    const current = stageIdxRef.current;
    if (autoAdvanceRef.current && current < deck.stages.length - 1) {
      fallbackOffsetSecRef.current = 0;
      setCurrentTime(0);
      setAudioDuration(null);
      setAudioMode('primary');
      setStatusMessage(null);
      setCompleted(false);
      setStageIdx(current + 1);
    } else {
      setIsPlaying(false);
      if (current >= deck.stages.length - 1) {
        setCompleted(true);
      }
    }
  }, [clearTimers, deck]);

  // Schedule duration watchdog whenever playback is active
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

  // Sync mute state to audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Audio playback & fallback timer lifecycle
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

    if (audioMode === 'timer_fallback') {
      const targetSec = activeStage.estimatedDurationSec;
      fallbackStartedAtRef.current = Date.now();
      armWatchdog(null, fallbackOffsetSecRef.current, false);
      fallbackIntervalRef.current = window.setInterval(() => {
        const elapsed =
          fallbackOffsetSecRef.current + (Date.now() - fallbackStartedAtRef.current) / 1000;
        setCurrentTime(Math.min(elapsed, targetSec));
        if (elapsed >= targetSec) {
          advanceOrFinish();
        }
      }, 250);
      return clearTimers;
    }

    if (!audio) return;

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

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Browser blocked autoplay or media failed before decoding -> switch smoothly to visual timer fallback
        if (!isPlayingRef.current) return;
        setAudioMode('timer_fallback');
        setStatusMessage(
          isFa
            ? 'پخش خودکار صدا در مرورگر محدود است؛ ارائه با تایمر اسلاید ادامه می‌یابد.'
            : 'Audio autoplay unavailable; continuing automatically with slide timer.'
        );
      });
    }

    return clearTimers;
  }, [activeStage, stageUrls, isPlaying, audioMode, isMuted, armWatchdog, advanceOrFinish, clearTimers, isFa]);

  // Cleanup on unmount
  useEffect(() => clearTimers, [clearTimers]);

  if (!deck || !activeStage || !stageUrls) {
    return null;
  }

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
      if (audioMode === 'timer_fallback') {
        fallbackOffsetSecRef.current = currentTime;
      }
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
    }
  };

  const handleAudioError = () => {
    if (!isPlayingRef.current && audioMode === 'primary') {
      // Defer switching until user tries playing or metadata fails
      setAudioMode('fallback');
      return;
    }
    if (audioMode === 'primary') {
      setAudioMode('fallback');
    } else if (audioMode === 'fallback') {
      fallbackOffsetSecRef.current = currentTime;
      setAudioMode('timer_fallback');
      setStatusMessage(
        isFa
          ? 'فایل صوتی این مرحله در دسترس نیست؛ ارائهٔ تعاملی به‌صورت خودکار با تایمر ادامه دارد.'
          : 'Stage narration audio is unavailable; continuing with timed slide progression.'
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
    setCurrentTime(audio.currentTime || 0);
  };

  const handleAudioEnded = () => {
    if (!isPlayingRef.current) return;
    advanceOrFinish();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
      return;
    }
    if (e.code === 'Space' && target?.tagName !== 'BUTTON') {
      e.preventDefault();
      handleTogglePlay();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToStage(isFa ? stageIdx - 1 : stageIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToStage(isFa ? stageIdx + 1 : stageIdx - 1);
    }
  };

  const displayDurationSec =
    audioMode !== 'timer_fallback' && audioDuration && audioDuration > 0.5
      ? audioDuration
      : activeStage.estimatedDurationSec;
  const stageFraction = Math.min(1, Math.max(0, currentTime / Math.max(1, displayDurationSec)));
  const overallFraction = Math.min(1, (stageIdx + (completed ? 1 : stageFraction)) / totalStages);

  return (
    <section
      dir={isFa ? 'rtl' : 'ltr'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={isFa ? `ارائهٔ خودکار تعاملی: ${deck.titleFa}` : `Interactive presentation: ${deck.titleEn}`}
      data-testid={`auto-presentation-${deck.lessonId}`}
      className="uni-panel rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#111D22] p-4 sm:p-5 lg:p-6 space-y-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066D6]"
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

      {/* Header & progress overview */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0066D6] dark:text-sky-400">
              <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isFa ? 'ارائهٔ خودکار تعاملی' : 'Interactive Auto-Presentation'}</span>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span className="text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                {isFa
                  ? `مرحله ${toFaDigits(activeStage.index)} از ${toFaDigits(totalStages)}`
                  : `Stage ${activeStage.index} of ${totalStages}`}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#173B59] dark:text-white text-start leading-snug">
              {isFa ? deck.titleFa : deck.titleEn}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            <span>{formatSeconds(currentTime, isFa)}</span>
            <span aria-hidden="true">/</span>
            <span>{formatSeconds(displayDurationSec, isFa)}</span>
          </div>
        </div>

        {/* Overall progress bar (compositor-safe scaleX) */}
        <div
          className="h-2 w-full rounded-full bg-slate-200/90 dark:bg-slate-800 overflow-hidden"
          role="progressbar"
          aria-label={isFa ? 'پیشرفت ارائهٔ خودکار' : 'Presentation progress'}
          aria-valuemin={1}
          aria-valuemax={totalStages}
          aria-valuenow={activeStage.index}
        >
          <div
            className="h-full w-full bg-[#0066D6] dark:bg-sky-500 transition-transform duration-300"
            style={{
              transformOrigin: isFa ? 'right center' : 'left center',
              transform: `scaleX(${Math.max(0.04, overallFraction)})`,
            }}
          />
        </div>

        {/* Stage stepper buttons */}
        <div
          className="grid grid-cols-5 gap-1.5"
          role="tablist"
          aria-label={isFa ? 'مراحل ۵گانهٔ ارائه' : '5 presentation stages'}
        >
          {deck.stages.map((st, idx) => {
            const isCurrent = idx === stageIdx;
            const isPassed = idx < stageIdx || completed;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={
                  isFa
                    ? `مرحله ${toFaDigits(st.index)} از ${toFaDigits(totalStages)}: ${st.titleFa}`
                    : `Stage ${st.index} of ${totalStages}: ${st.titleEn}`
                }
                onClick={() => goToStage(idx)}
                className={`min-h-[40px] px-2 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  isCurrent
                    ? 'bg-[#0066D6] text-white border-[#0066D6]'
                    : isPassed
                      ? 'bg-sky-50 dark:bg-sky-950/35 text-[#173B59] dark:text-sky-200 border-sky-200/90 dark:border-sky-800/60 hover:bg-sky-100/80 dark:hover:bg-sky-900/40'
                      : 'bg-slate-50 dark:bg-[#0D161A] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span className="font-mono tabular-nums">{isFa ? toFaDigits(st.index) : st.index}</span>
                <span className="hidden md:inline truncate">
                  {isFa ? st.titleFa.split('؛')[0] : st.titleEn.split(':')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main two-zone stage body: Concept Slide + Interactive Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* Concept Slide: Analogy FIRST, then Formula, then Engineering Takeaway */}
        <article
          aria-live="polite"
          className="lg:col-span-5 rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-slate-50/75 dark:bg-[#0D161A] p-4 sm:p-5 space-y-4"
        >
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-[#0066D6] dark:text-sky-400 text-start">
              {isFa
                ? `گام ${toFaDigits(activeStage.index)} · درک شهودی پیش از فرمول`
                : `Step ${activeStage.index} · Intuition before formula`}
            </div>
            <h3 className="text-base sm:text-[17px] font-extrabold text-[#173B59] dark:text-white leading-snug text-start">
              {isFa ? activeStage.titleFa : activeStage.titleEn}
            </h3>
          </div>

          {/* 1. Simple intuitive analogy first */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-start">
              {isFa ? 'مثال ساده' : 'Intuitive analogy'}
            </div>
            <p className="text-[14px] sm:text-[14.5px] leading-[1.9] text-slate-800 dark:text-slate-200 text-start">
              {isFa ? activeStage.analogyFa : activeStage.analogyEn}
            </p>
          </div>

          {/* 2. Formula block */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#111D22] p-3.5 space-y-2">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-start">
              {isFa ? 'فرمول کلیدی' : 'Key formula'}
            </div>
            <div dir="ltr" className="overflow-x-auto py-1 text-center">
              <TextbookMath expr={activeStage.formulaLatex} displayMode size="md" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed text-start">
              {isFa ? activeStage.formulaCaptionFa : activeStage.formulaCaptionEn}
            </p>
          </div>

          {/* 3. Concise practical takeaway */}
          <p className="text-xs sm:text-[13px] font-semibold text-[#173B59] dark:text-sky-200 leading-relaxed text-start">
            {isFa ? activeStage.takeawayFa : activeStage.takeawayEn}
          </p>

          {/* Narration cue / fallback notice */}
          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 text-start leading-relaxed">
            {statusMessage ?? (isFa ? activeStage.narrationCueFa : activeStage.narrationCueEn)}
          </div>
        </article>

        {/* Interactive SVG Simulator Stage */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-[#111D22] p-3.5 sm:p-4">
          <PresentationSimulator
            preset={activeStage.preset}
            stageKey={`${deck.lessonId}-${activeStage.id}`}
            isFa={isFa}
          />
        </div>
      </div>

      {/* Controls Bar: Mobile-first, accessible touch targets (>= 44px) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-200/85 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={
              completed
                ? isFa
                  ? 'پخش مجدد ارائه از مرحله اول'
                  : 'Replay presentation from stage 1'
                : isPlaying
                  ? isFa
                    ? 'توقف موقت ارائه'
                    : 'Pause presentation'
                  : isFa
                    ? 'شروع پخش خودکار ارائه'
                    : 'Play interactive presentation'
            }
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            {completed ? (
              <>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{isFa ? 'پخش مجدد' : 'Replay'}</span>
              </>
            ) : isPlaying ? (
              <>
                <Pause className="w-4 h-4" aria-hidden="true" />
                <span>{isFa ? 'توقف' : 'Pause'}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{isFa ? 'پخش ارائه' : 'Play'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={stageIdx === 0}
            onClick={() => goToStage(stageIdx - 1)}
            aria-label={isFa ? 'مرحله قبلی' : 'Previous stage'}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {isFa ? (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isFa ? 'قبلی' : 'Prev'}</span>
          </button>

          <button
            type="button"
            disabled={stageIdx >= totalStages - 1}
            onClick={() => goToStage(stageIdx + 1)}
            aria-label={isFa ? 'مرحله بعدی' : 'Next stage'}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{isFa ? 'بعدی' : 'Next'}</span>
            {isFa ? (
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoAdvance((v) => !v)}
            aria-pressed={autoAdvance}
            aria-label={isFa ? 'تغییر وضعیت پیشروی خودکار به مرحله بعد' : 'Toggle automatic stage advance'}
            className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              autoAdvance
                ? 'border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-[#0066D6] dark:text-sky-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D161A] text-slate-600 dark:text-slate-400'
            }`}
          >
            {isFa
              ? autoAdvance
                ? 'پیشروی خودکار: روشن'
                : 'پیشروی خودکار: خاموش'
              : autoAdvance
                ? 'Auto-advance: On'
                : 'Auto-advance: Off'}
          </button>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-pressed={isMuted}
            aria-label={isMuted ? (isFa ? 'وصل کردن صدا' : 'Unmute narration') : isFa ? 'قطع کردن صدا' : 'Mute narration'}
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
};

export default AutoPresentationPlayer;
