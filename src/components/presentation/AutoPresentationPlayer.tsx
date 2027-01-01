import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import {
  STAGE_CUE_SEQUENCE,
  computeWatchdogTimeoutMs,
  evaluateStageKeyframes,
  getAutoPresentationForLesson,
  resolveStageAudioUrls,
  resolveStageCue,
  type AutoPresentationDeck,
  type StageCueZone,
} from '../../lib/presentation/auto_presentation';
import { PresentationSimulator } from './PresentationSimulators';
import { TrussPresentationPlayer } from './TrussPresentationPlayer';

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

const StandardAutoPresentationPlayer: React.FC<AutoPresentationPlayerProps> = ({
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
  const [animProgress, setAnimProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Interactive camera focus & manual takeover state
  const [manualOverride, setManualOverride] = useState(false);
  const [userScrollPaused, setUserScrollPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [manualCueZone, setManualCueZone] = useState<StageCueZone | null>(null);

  const containerRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const audioStallGuardRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const fallbackStartedAtRef = useRef<number>(0);
  const fallbackOffsetSecRef = useRef<number>(0);
  const lastUiSyncMsRef = useRef<number>(0);

  // Focusable section refs for camera auto-focus & spotlight
  const analogyRef = useRef<HTMLDivElement | null>(null);
  const formulaRef = useRef<HTMLDivElement | null>(null);
  const simulatorRef = useRef<HTMLDivElement | null>(null);
  const readoutRef = useRef<HTMLDivElement | null>(null);
  const autoScrollUntilMsRef = useRef<number>(0);
  const prevStageIdxRef = useRef<number>(0);
  const prevCueZoneRef = useRef<StageCueZone | null>(null);

  const isPlayingRef = useRef(isPlaying);
  const autoAdvanceRef = useRef(autoAdvance);
  const stageIdxRef = useRef(stageIdx);
  const audioModeRef = useRef(audioMode);
  const audioDurationRef = useRef(audioDuration);
  const userScrollPausedRef = useRef(userScrollPaused);

  isPlayingRef.current = isPlaying;
  autoAdvanceRef.current = autoAdvance;
  stageIdxRef.current = stageIdx;
  audioModeRef.current = audioMode;
  audioDurationRef.current = audioDuration;
  userScrollPausedRef.current = userScrollPaused;

  const clearTimers = useCallback(() => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
    if (audioStallGuardRef.current !== null) {
      window.clearTimeout(audioStallGuardRef.current);
      audioStallGuardRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Reset state whenever switching to another lesson deck
  useEffect(() => {
    clearTimers();
    setStageIdx(0);
    setIsPlaying(false);
    setCompleted(false);
    setAudioMode('primary');
    setAudioDuration(null);
    setCurrentTime(0);
    setAnimProgress(0);
    setStatusMessage(null);
    setManualOverride(false);
    setUserScrollPaused(false);
    setManualCueZone(null);
    fallbackOffsetSecRef.current = 0;
    prevStageIdxRef.current = 0;
    prevCueZoneRef.current = null;
  }, [lessonId, clearTimers]);

  const totalStages = deck?.stages.length ?? 0;
  const activeStage = deck ? deck.stages[Math.min(stageIdx, totalStages - 1)] : null;
  const stageUrls = useMemo(
    () => (activeStage ? resolveStageAudioUrls(activeStage) : null),
    [activeStage]
  );

  // Focus helper: centers target zone in viewport / fullscreen scroll container without fighting user
  const focusZoneElement = useCallback((zone: StageCueZone, force = false) => {
    if (!force && userScrollPausedRef.current) return;
    const targetMap: Record<StageCueZone, HTMLDivElement | null> = {
      analogy: analogyRef.current,
      formula: formulaRef.current,
      simulator: simulatorRef.current,
      readout: readoutRef.current,
    };
    const el = targetMap[zone];
    if (!el || typeof el.scrollIntoView !== 'function') return;

    const reduced = prefersReducedMotion();
    autoScrollUntilMsRef.current = Date.now() + (reduced ? 180 : 750);
    try {
      el.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'center',
        inline: 'nearest',
      });
    } catch {
      el.scrollIntoView();
    }
  }, []);

  // Detect manual user scroll/touch/wheel so auto-focus NEVER fights the user
  useEffect(() => {
    if (!isPlaying) return;
    const markUserScrolled = () => {
      if (Date.now() < autoScrollUntilMsRef.current) return;
      if (!userScrollPausedRef.current) {
        setUserScrollPaused(true);
      }
    };

    const opts: AddEventListenerOptions = { passive: true };
    window.addEventListener('wheel', markUserScrolled, opts);
    window.addEventListener('touchmove', markUserScrolled, opts);
    const fsContainer = isFullscreen ? containerRef.current : null;
    fsContainer?.addEventListener('wheel', markUserScrolled, opts);
    fsContainer?.addEventListener('touchmove', markUserScrolled, opts);

    return () => {
      window.removeEventListener('wheel', markUserScrolled);
      window.removeEventListener('touchmove', markUserScrolled);
      fsContainer?.removeEventListener('wheel', markUserScrolled);
      fsContainer?.removeEventListener('touchmove', markUserScrolled);
    };
  }, [isPlaying, isFullscreen]);

  // Keep native fullscreen state synced if user exits with browser Escape
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [isFullscreen]);

  const advanceOrFinish = useCallback(() => {
    clearTimers();
    if (!deck) return;
    const current = stageIdxRef.current;
    if (autoAdvanceRef.current && current < deck.stages.length - 1) {
      fallbackOffsetSecRef.current = 0;
      setCurrentTime(0);
      setAnimProgress(0);
      setAudioDuration(null);
      setAudioMode('primary');
      setStatusMessage(null);
      setCompleted(false);
      setManualOverride(false);
      setUserScrollPaused(false);
      setManualCueZone(null);
      setStageIdx(current + 1);
    } else {
      setIsPlaying(false);
      setAnimProgress(1);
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

  // Audio playback + RAF animation driver + fallback timer lifecycle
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

    const startRafDriver = (mode: AudioMode) => {
      lastUiSyncMsRef.current = 0;
      const tick = (nowMs: number) => {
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
          // While audio stream is negotiating or buffering, gently advance visual timeline
          elapsedSec =
            fallbackOffsetSecRef.current + (performance.now() - fallbackStartedAtRef.current) / 1000;
        }

        const clampedSec = Math.min(targetSec, Math.max(0, elapsedSec));
        const progress = Math.min(1, Math.max(0, clampedSec / targetSec));

        // Throttle React commits to ~28fps for crisp animation without mobile jank
        if (nowMs - lastUiSyncMsRef.current >= 36) {
          lastUiSyncMsRef.current = nowMs;
          setCurrentTime(clampedSec);
          setAnimProgress(progress);
        }

        if (mode === 'timer_fallback' && elapsedSec >= targetSec) {
          setCurrentTime(targetSec);
          setAnimProgress(1);
          advanceOrFinish();
          return;
        }

        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    };

    fallbackStartedAtRef.current = performance.now();

    if (audioMode === 'timer_fallback') {
      armWatchdog(null, fallbackOffsetSecRef.current, false);
      startRafDriver('timer_fallback');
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

    // Start smooth RAF driver immediately so sliders begin moving right away even while media checks CDN
    startRafDriver(audioMode);

    // Guard against slow/hung CDN requests: if audio hasn't started after 2.2s, switch cleanly to timer fallback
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
            ? 'فایل صوتی این مرحله هنوز بارگذاری نشده؛ ارائهٔ تعاملی با تایمر و انیمیشن زنده ادامه دارد.'
            : 'Stage narration audio is not available yet; continuing with live timed animation.'
        );
      }
    }, 2200);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (!isPlayingRef.current) return;
        fallbackOffsetSecRef.current =
          fallbackOffsetSecRef.current + (performance.now() - fallbackStartedAtRef.current) / 1000;
        setAudioMode('timer_fallback');
        setStatusMessage(
          isFa
            ? 'پخش خودکار صدا در دسترس نیست؛ ارائه با تایمر و شبیه‌ساز زنده ادامه دارد.'
            : 'Audio unavailable; continuing automatically with live animated timer.'
        );
      });
    }

    return clearTimers;
  }, [activeStage, stageUrls, isPlaying, audioMode, isMuted, armWatchdog, advanceOrFinish, clearTimers, isFa]);

  // Cleanup on unmount
  useEffect(() => clearTimers, [clearTimers]);

  // Derive active cue & RAF-animated simulator preset
  const activeCue = useMemo(() => {
    if (manualCueZone) {
      return STAGE_CUE_SEQUENCE.find((c) => c.zone === manualCueZone) ?? STAGE_CUE_SEQUENCE[0];
    }
    return resolveStageCue(animProgress);
  }, [animProgress, manualCueZone]);

  const animatedPreset = useMemo(() => {
    if (!activeStage) return null;
    if (!isPlaying || manualOverride) {
      return activeStage.preset;
    }
    return evaluateStageKeyframes(activeStage.preset, animProgress);
  }, [activeStage, isPlaying, manualOverride, animProgress]);

  // Auto-focus camera on stage change (manual next/prev/replay or auto-advance)
  useEffect(() => {
    if (!activeStage) return;
    if (prevStageIdxRef.current !== stageIdx) {
      prevStageIdxRef.current = stageIdx;
      prevCueZoneRef.current = 'analogy';
      focusZoneElement('analogy', true);
    }
  }, [stageIdx, activeStage, focusZoneElement]);

  // Auto-focus camera on within-stage cue transitions during active playback
  useEffect(() => {
    if (!isPlaying || !activeStage) return;
    if (prevCueZoneRef.current !== activeCue.zone) {
      prevCueZoneRef.current = activeCue.zone;
      focusZoneElement(activeCue.zone, false);
    }
  }, [isPlaying, activeCue.zone, activeStage, focusZoneElement]);

  if (!deck || !activeStage || !stageUrls || !animatedPreset) {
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
    setAnimProgress(0);
    setAudioDuration(null);
    setAudioMode('primary');
    setStatusMessage(null);
    setCompleted(false);
    setManualOverride(false);
    setUserScrollPaused(false);
    setManualCueZone(null);
    setStageIdx(bounded);
  };

  const handleTogglePlay = () => {
    if (completed) {
      goToStage(0);
      setIsPlaying(true);
      focusZoneElement('analogy', true);
      return;
    }
    if (isPlaying) {
      fallbackOffsetSecRef.current = currentTime;
      setIsPlaying(false);
    } else {
      setUserScrollPaused(false);
      setManualCueZone(null);
      setIsPlaying(true);
      focusZoneElement(activeCue.zone, true);
    }
  };

  const handleToggleFullscreen = () => {
    const next = !isFullscreen;
    setIsFullscreen(next);
    const el = containerRef.current;
    if (next) {
      if (el && typeof el.requestFullscreen === 'function') {
        el.requestFullscreen().catch(() => {
          // Overlay fullscreen fallback remains active cleanly
        });
      }
    } else if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleAudioError = () => {
    if (!isPlayingRef.current && audioMode === 'primary') {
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
          ? 'فایل صوتی این مرحله در دسترس نیست؛ ارائهٔ تعاملی به‌صورت خودکار با تایمر و انیمیشن زنده ادامه دارد.'
          : 'Stage narration audio is unavailable; continuing with live animated slide progression.'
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
      return;
    }
    if (e.key === 'Escape' && isFullscreen) {
      e.preventDefault();
      handleToggleFullscreen();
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

  const handleManualTakeover = () => {
    setManualOverride(true);
    setUserScrollPaused(true);
  };

  const handleResumeAutoAnim = () => {
    setManualOverride(false);
    setUserScrollPaused(false);
    if (!isPlaying) {
      setIsPlaying(true);
    }
  };

  const handleSelectCue = (zone: StageCueZone) => {
    setManualCueZone(zone);
    setUserScrollPaused(false);
    focusZoneElement(zone, true);
  };

  const displayDurationSec =
    audioMode !== 'timer_fallback' && audioDuration && audioDuration > 0.5
      ? audioDuration
      : activeStage.estimatedDurationSec;
  const stageFraction = Math.min(1, Math.max(0, animProgress));
  const overallFraction = Math.min(1, (stageIdx + (completed ? 1 : stageFraction)) / totalStages);

  const reducedMotion = prefersReducedMotion();
  const spotlightActive = isPlaying || manualCueZone !== null;

  const zoneSpotlightClass = (zone: StageCueZone): string => {
    const isFocused = spotlightActive && activeCue.zone === zone;
    const isDimmed = spotlightActive && !manualOverride && activeCue.zone !== zone;
    if (isFocused) {
      return `ring-2 ring-[#0066D6] dark:ring-sky-400 shadow-sm ${
        reducedMotion ? '' : 'transition-transform transition-opacity duration-300 scale-[1.008]'
      } opacity-100`;
    }
    if (isDimmed) {
      return `${reducedMotion ? '' : 'transition-opacity duration-300'} opacity-70`;
    }
    return `${reducedMotion ? '' : 'transition-opacity duration-300'} opacity-100`;
  };

  const spokenNarrationText = isFa
    ? activeStage.narrationScriptFa ?? activeStage.narrationCueFa
    : activeStage.narrationScriptEn ?? activeStage.narrationCueEn;

  return (
    <section
      ref={containerRef}
      dir={isFa ? 'rtl' : 'ltr'}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={isFa ? `ارائهٔ خودکار تعاملی: ${deck.titleFa}` : `Interactive presentation: ${deck.titleEn}`}
      data-testid={`auto-presentation-${deck.lessonId}`}
      data-active-cue={activeCue.zone}
      data-playing={isPlaying ? 'true' : 'false'}
      data-total-stages={totalStages}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 overflow-y-auto overflow-x-clip bg-white dark:bg-[#0D161A] px-3 sm:px-6 pb-8 pt-3 space-y-4 focus:outline-none'
          : 'uni-panel overflow-x-clip rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#111D22] p-3 sm:p-5 lg:p-6 space-y-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066D6] max-w-full'
      }
      style={
        isFullscreen
          ? {
              paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
              paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
            }
          : undefined
      }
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

      {/* Compact Sticky Control & Progress Header (mobile-first, >=44px touch targets) */}
      <div className="sticky top-0 z-20 px-3 sm:px-4 py-2.5 bg-white/95 dark:bg-[#111D22]/95 backdrop-blur-md border border-slate-200/85 dark:border-slate-800 space-y-2.5 rounded-xl">
        {/* Title + Stage Counter + Timer */}
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="space-y-0.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#0066D6] dark:text-sky-400">
              <Presentation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isFa ? 'ارائهٔ خودکار تعاملی' : 'Interactive Presentation'}</span>
              <span aria-hidden="true" className="opacity-45">·</span>
              <span
                data-testid="presentation-stage-counter"
                className="text-slate-700 dark:text-slate-200 font-mono tabular-nums"
              >
                {isFa
                  ? `مرحله ${toFaDigits(activeStage.index)} از ${toFaDigits(totalStages)}`
                  : `Stage ${activeStage.index} of ${totalStages}`}
              </span>
            </div>
            <h2 className="text-[15px] sm:text-lg font-extrabold text-[#173B59] dark:text-white text-start leading-snug truncate">
              {isFa ? deck.titleFa : deck.titleEn}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 text-[11px] sm:text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 pt-0.5">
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
            className="h-full w-full bg-[#0066D6] dark:bg-sky-500 transition-transform duration-150"
            style={{
              transformOrigin: isFa ? 'right center' : 'left center',
              transform: `scaleX(${Math.max(0.03, overallFraction)})`,
            }}
          />
        </div>

        {/* Compact Primary Controls Row (zero horizontal overflow at 360px) */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="presentation-play-btn"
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
              className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              {completed ? (
                <>
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isFa ? 'پخش مجدد' : 'Replay'}</span>
                </>
              ) : isPlaying ? (
                <>
                  <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isFa ? 'توقف' : 'Pause'}</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isFa ? 'پخش ارائه' : 'Play'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="presentation-prev-btn"
              disabled={stageIdx === 0}
              onClick={() => goToStage(stageIdx - 1)}
              aria-label={isFa ? 'مرحله قبلی' : 'Previous stage'}
              className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isFa ? (
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isFa ? 'قبلی' : 'Prev'}</span>
            </button>

            <button
              type="button"
              data-testid="presentation-next-btn"
              disabled={stageIdx >= totalStages - 1}
              onClick={() => goToStage(stageIdx + 1)}
              aria-label={isFa ? 'مرحله بعدی' : 'Next stage'}
              className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="hidden sm:inline">{isFa ? 'بعدی' : 'Next'}</span>
              {isFa ? (
                <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {userScrollPaused && isPlaying && (
              <button
                type="button"
                data-testid="presentation-resume-focus-btn"
                onClick={() => {
                  setUserScrollPaused(false);
                  focusZoneElement(activeCue.zone, true);
                }}
                aria-label={isFa ? 'بازگشت به فوکوس خودکار روی بخش فعال' : 'Resume auto-focus on active section'}
                className="min-h-[44px] px-2.5 py-2 rounded-xl border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-[#0066D6] dark:text-sky-300 text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{isFa ? 'فوکوس خودکار' : 'Auto-focus'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAutoAdvance((v) => !v)}
              aria-pressed={autoAdvance}
              aria-label={isFa ? 'تغییر وضعیت پیشروی خودکار به مرحله بعد' : 'Toggle automatic stage advance'}
              className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                autoAdvance
                  ? 'border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-[#0066D6] dark:text-sky-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D161A] text-slate-600 dark:text-slate-400'
              }`}
            >
              {isFa
                ? autoAdvance
                  ? 'خودکار'
                  : 'دستی'
                : autoAdvance
                  ? 'Auto'
                  : 'Manual'}
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-pressed={isMuted}
              aria-label={isMuted ? (isFa ? 'وصل کردن صدا' : 'Unmute narration') : isFa ? 'قطع کردن صدا' : 'Mute narration'}
              className="min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" aria-hidden="true" /> : <Volume2 className="w-4 h-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              data-testid="presentation-fullscreen-btn"
              onClick={handleToggleFullscreen}
              aria-pressed={isFullscreen}
              aria-label={
                isFullscreen
                  ? isFa
                    ? 'خروج از حالت تمام‌صفحه'
                    : 'Exit fullscreen'
                  : isFa
                    ? 'نمایش تمام‌صفحهٔ ارائه'
                    : 'Fullscreen presentation'
              }
              className="min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Stage Stepper (5-stage grid OR 9-stage mobile horizontal scroll strip + desktop 9-col grid) */}
      <div className="space-y-2">
        <div
          className={
            totalStages <= 5
              ? 'grid grid-cols-5 gap-1.5'
              : 'flex gap-1.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-9 sm:overflow-visible'
          }
          role="tablist"
          aria-label={
            isFa
              ? `مراحل ${toFaDigits(totalStages)}گانهٔ ارائه`
              : `${totalStages} presentation stages`
          }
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
                className={`min-h-[42px] ${
                  totalStages > 5 ? 'min-w-[42px] shrink-0 sm:min-w-0' : ''
                } px-2 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                  isCurrent
                    ? 'bg-[#0066D6] text-white border-[#0066D6]'
                    : isPassed
                      ? 'bg-sky-50 dark:bg-sky-950/35 text-[#173B59] dark:text-sky-200 border-sky-200/90 dark:border-sky-800/60 hover:bg-sky-100/80 dark:hover:bg-sky-900/40'
                      : 'bg-slate-50 dark:bg-[#0D161A] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span className="font-mono tabular-nums">{isFa ? toFaDigits(st.index) : st.index}</span>
                {totalStages <= 5 && (
                  <span className="hidden md:inline truncate">
                    {isFa ? st.titleFa.split('؛')[0] : st.titleEn.split(':')[0]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Within-Stage 4-Beat Narration Focus Track */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5"
          role="group"
          aria-label={isFa ? 'بخش‌های فعال در این مرحله' : 'Active beats in this stage'}
        >
          {STAGE_CUE_SEQUENCE.map((cue) => {
            const isCueNow = activeCue.zone === cue.zone && (isPlaying || manualCueZone !== null);
            const isCueDone = isPlaying && cue.cueIndex < activeCue.cueIndex;
            return (
              <button
                key={cue.zone}
                type="button"
                onClick={() => handleSelectCue(cue.zone)}
                data-cue-pill={cue.zone}
                data-cue-current={isCueNow ? 'true' : 'false'}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-lg border text-[11px] font-bold text-start transition-colors cursor-pointer flex items-center gap-1.5 ${
                  isCueNow
                    ? 'border-[#0066D6] dark:border-sky-400 bg-sky-50 dark:bg-sky-950/45 text-[#0066D6] dark:text-sky-300'
                    : isCueDone
                      ? 'border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-[#0D161A] text-slate-700 dark:text-slate-300'
                      : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#111D22] text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span className="font-mono tabular-nums shrink-0">
                  {isFa ? toFaDigits(cue.cueIndex + 1) : cue.cueIndex + 1}.
                </span>
                <span className="truncate">{isFa ? cue.labelFa : cue.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive Two-Zone Stage Body: Single-column mobile, 12-col split desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* Concept Slide: Analogy FIRST -> Key Formula -> Spoken Narration & Trap */}
        <article
          aria-live="polite"
          className="lg:col-span-5 rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-slate-50/75 dark:bg-[#0D161A] p-3.5 sm:p-5 space-y-3.5 min-w-0"
        >
          <div className="space-y-1">
            <div className="text-[11px] sm:text-xs font-bold text-[#0066D6] dark:text-sky-400 text-start">
              {isFa
                ? `گام ${toFaDigits(activeStage.index)} از ${toFaDigits(totalStages)} · درک شهودی پیش از فرمول`
                : `Step ${activeStage.index} of ${totalStages} · Intuition before formula`}
            </div>
            <h3 className="text-[15px] sm:text-[17px] font-extrabold text-[#173B59] dark:text-white leading-snug text-start">
              {isFa ? activeStage.titleFa : activeStage.titleEn}
            </h3>
          </div>

          {/* 1. Focus Target: Intuitive Analogy */}
          <div
            ref={analogyRef}
            data-focus-target="analogy"
            data-cue-active={spotlightActive && activeCue.zone === 'analogy' ? 'true' : 'false'}
            className={`rounded-xl border border-slate-200/80 dark:border-slate-700/75 bg-white dark:bg-[#111D22] p-3.5 space-y-1.5 ${zoneSpotlightClass(
              'analogy'
            )}`}
          >
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-start">
              {isFa ? '۱. مثال ساده و شهودی' : '1. Intuitive analogy'}
            </div>
            <p className="text-[14px] sm:text-[14.5px] leading-[1.9] text-slate-800 dark:text-slate-200 text-start">
              {isFa ? activeStage.analogyFa : activeStage.analogyEn}
            </p>
          </div>

          {/* 2. Focus Target: Key Formula */}
          <div
            ref={formulaRef}
            data-focus-target="formula"
            data-cue-active={spotlightActive && activeCue.zone === 'formula' ? 'true' : 'false'}
            className={`rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#111D22] p-3.5 space-y-2 ${zoneSpotlightClass(
              'formula'
            )}`}
          >
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-start">
              {isFa ? '۲. فرمول کلیدی' : '2. Key formula'}
            </div>
            <div dir="ltr" className="overflow-x-auto py-1 text-center max-w-full">
              <TextbookMath expr={activeStage.formulaLatex} displayMode size="md" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed text-start">
              {isFa ? activeStage.formulaCaptionFa : activeStage.formulaCaptionEn}
            </p>
          </div>

          {/* 4. Focus Target: Engineering Takeaway, Common Trap & Spoken Narration */}
          <div
            ref={readoutRef}
            data-focus-target="readout"
            data-cue-active={spotlightActive && activeCue.zone === 'readout' ? 'true' : 'false'}
            className={`rounded-xl border border-slate-200/85 dark:border-slate-700/80 bg-white dark:bg-[#111D22] p-3.5 space-y-2.5 ${zoneSpotlightClass(
              'readout'
            )}`}
          >
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-start">
                {isFa ? '۴. نکتهٔ مهندسی' : '4. Engineering takeaway'}
              </div>
              <p className="text-xs sm:text-[13px] font-semibold text-[#173B59] dark:text-sky-200 leading-relaxed text-start">
                {isFa ? activeStage.takeawayFa : activeStage.takeawayEn}
              </p>
            </div>

            {(activeStage.commonTrapFa || activeStage.commonTrapEn) && (
              <div className="rounded-lg border border-amber-200/90 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/30 p-2.5 flex items-start gap-2">
                <AlertTriangle
                  className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs text-amber-950 dark:text-amber-100 leading-relaxed text-start">
                  <strong className="font-bold">{isFa ? 'دام رایج: ' : 'Common trap: '}</strong>
                  {isFa
                    ? activeStage.commonTrapFa ?? activeStage.commonTrapEn
                    : activeStage.commonTrapEn ?? activeStage.commonTrapFa}
                </p>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 text-start">
                {isFa ? 'متن روایت گوینده' : 'Spoken narration'}
              </div>
              <p
                data-testid="presentation-narration-text"
                className="text-xs leading-[1.85] text-slate-700 dark:text-slate-300 text-start"
              >
                {spokenNarrationText}
              </p>
              {statusMessage && (
                <p
                  data-testid="presentation-audio-status"
                  className="text-[11px] text-[#0066D6] dark:text-sky-400 text-start leading-relaxed"
                >
                  {statusMessage}
                </p>
              )}
            </div>
          </div>
        </article>

        {/* 3. Focus Target: Interactive SVG Simulator Stage (live RAF-animated + manual override) */}
        <div
          ref={simulatorRef}
          data-focus-target="simulator"
          data-cue-active={spotlightActive && activeCue.zone === 'simulator' ? 'true' : 'false'}
          className={`lg:col-span-7 rounded-2xl border border-slate-200/85 dark:border-slate-700/75 bg-white dark:bg-[#111D22] p-3 sm:p-4 min-w-0 ${zoneSpotlightClass(
            'simulator'
          )}`}
        >
          <PresentationSimulator
            preset={animatedPreset}
            basePreset={activeStage.preset}
            stageKey={`${deck.lessonId}-${activeStage.id}`}
            isFa={isFa}
            isAutoAnimating={isPlaying && !manualOverride}
            manualOverride={manualOverride}
            activeCueZone={spotlightActive ? activeCue.zone : null}
            onManualTakeover={handleManualTakeover}
            onResumeAutoAnim={handleResumeAutoAnim}
          />
        </div>
      </div>
    </section>
  );
};

export const AutoPresentationPlayer: React.FC<AutoPresentationPlayerProps> = ({
  lessonId,
  langMode = 'fa',
}) => {
  const deck = useMemo(() => getAutoPresentationForLesson(lessonId), [lessonId]);
  if (!deck) return null;
  if (deck.lessonId === 'f1_trusses') {
    return <TrussPresentationPlayer deck={deck} langMode={langMode} />;
  }
  return <StandardAutoPresentationPlayer lessonId={lessonId} langMode={langMode} />;
};

export default AutoPresentationPlayer;
