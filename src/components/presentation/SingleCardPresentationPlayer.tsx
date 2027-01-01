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
  Radio,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import {
  buildNarrationSentenceTimeline,
  computeWatchdogTimeoutMs,
  resolveActiveFocusSegment,
  resolveActiveNarrationSentenceIndex,
  resolveStageAudioUrls,
  stageHasInteractiveWidget,
  type AutoPresentationDeck,
  type FocusSectionId,
} from '../../lib/presentation/auto_presentation';
import {
  CentroidInertiaStageWidget,
  DifferentialEquationsStageWidget,
  ShearTorsionStageWidget,
} from './NextFiveMathMechanicsSimulators';
import {
  RoadPavementStageWidget,
  SoilCompactionStageWidget,
} from './NextFiveSoilHighwaySimulators';

interface SingleCardPresentationPlayerProps {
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
      data-testid="presentation-formula-block"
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
 * Unified Gemini Agent Canvas-faithful single-card interactive auto-presentation player
 * with narration-synced in-card spotlight focus:
 * - Single active step card (Step 1 of 9 .. 9 of 9); step changes replace content in place
 * - Table-of-contents drawer (open/close button, 9 named steps with visited checkmarks)
 * - Narration-synced spotlight focus: highlights the exact card section, diagram sub-part,
 *   and spoken verbatim sentence in sync with audio currentTime/duration (or watchdog timer fallback),
 *   dimming sibling blocks and smoothly keeping the focused block visible INSIDE the card scroll box
 * - ZERO page jump: never touches outer viewport scrolling or unguarded element focus
 * - Strictly user-controlled sliders: highlighting never moves sliders; user interaction pauses autoplay
 * - Sticky bottom bar lifted above MobileNavDock + safe-area on < md, two wrapping rows below md, >= 44px touch targets
 */
export const SingleCardPresentationPlayer: React.FC<SingleCardPresentationPlayerProps> = ({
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
  const [manualFocusSection, setManualFocusSection] = useState<FocusSectionId | null>(null);

  const cardScrollRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<Partial<Record<FocusSectionId, HTMLDivElement | null>>>({});
  const lastAutoScrolledKeyRef = useRef<string>('');
  const manualCardScrollUntilRef = useRef<number>(0);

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

  // Reset ONLY the presentation card's own internal scroll box on step change (never touches page scroll!)
  useEffect(() => {
    if (cardScrollRef.current) {
      cardScrollRef.current.scrollTop = 0;
    }
    lastAutoScrolledKeyRef.current = '';
    manualCardScrollUntilRef.current = 0;
    setManualFocusSection(null);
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

  // Audio playback + lightweight progress clock (never mutates simulator controls, never scrolls outer page)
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
      }, 150);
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

    // If CDN audio stalls or is pending media-repo upload, fall back cleanly to timed narration progression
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
            ? 'فایل صوتی این مرحله در دسترس نیست؛ ارائه و فوکوس همگام با تایمر مرحله ادامه دارد.'
            : 'Stage narration audio is unavailable; continuing synced spotlight with step timer.'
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
            ? 'پخش خودکار صدا در مرورگر محدود است؛ ارائه و فوکوس همگام با تایمر ادامه دارد.'
            : 'Browser audio playback restricted; continuing synced spotlight with step timer.'
        );
      });
    }

    return clearTimers;
  }, [activeStage, stageUrls, isPlaying, audioMode, isMuted, armWatchdog, advanceOrFinish, clearTimers, isFa]);

  useEffect(() => clearTimers, [clearTimers]);

  const displayDurationSec =
    audioMode !== 'timer_fallback' && audioDuration && audioDuration > 0.5
      ? audioDuration
      : activeStage?.estimatedDurationSec ?? 30;

  const focusResolution = useMemo(() => {
    if (!activeStage) return null;
    return resolveActiveFocusSegment(activeStage, currentTime, displayDurationSec);
  }, [activeStage, currentTime, displayDurationSec]);

  const stepProgress01 = focusResolution?.progress01 ?? 0;
  const activeSegment = focusResolution?.segment ?? null;
  const focusSegments = focusResolution?.segments ?? [];

  // Active highlighted section: tracks timed narration during playback, or explicit user focus chip tap
  const spotlightActive = isPlaying || manualFocusSection !== null;
  const activeHighlightSection: FocusSectionId | null = isPlaying
    ? activeSegment?.section ?? null
    : manualFocusSection;

  const spokenNarrationText = activeStage
    ? isFa
      ? activeStage.narrationScriptFa ?? activeStage.narrationCueFa
      : activeStage.narrationScriptEn ?? activeStage.narrationCueEn
    : '';

  const narrationSentences = useMemo(
    () => buildNarrationSentenceTimeline(spokenNarrationText),
    [spokenNarrationText]
  );

  const activeNarrationSentenceIdx = isPlaying
    ? resolveActiveNarrationSentenceIndex(narrationSentences, stepProgress01)
    : -1;

  /**
   * Brings a section cleanly into view strictly INSIDE `cardScrollRef` (inner overflow container).
   * NEVER touches outer page scroll or browser viewport position.
   */
  const bringSectionIntoCardView = useCallback((sectionId: FocusSectionId) => {
    const container = cardScrollRef.current;
    const targetEl = sectionRefs.current[sectionId];
    if (!container || !targetEl) return;
    if (container.scrollHeight <= container.clientHeight + 8) return;

    const cRect = container.getBoundingClientRect();
    const elRect = targetEl.getBoundingClientRect();
    const relativeTop = elRect.top - cRect.top;
    const relativeBottom = elRect.bottom - cRect.top;

    // Keep the focused block comfortably inside the card viewport (especially clear on mobile)
    const isComfortablyVisible = relativeTop >= 8 && relativeBottom <= container.clientHeight - 24;
    if (isComfortablyVisible) return;

    const desiredTop = Math.max(0, container.scrollTop + relativeTop - 12);
    if (Math.abs(desiredTop - container.scrollTop) > 12) {
      container.scrollTop = desiredTop;
    }
  }, []);

  // Automatically track narrator's active section strictly inside the active card during playback
  useEffect(() => {
    if (!isPlaying || !activeSegment) return;
    const transitionKey = `${stageIdx}:${activeSegment.id}`;
    if (lastAutoScrolledKeyRef.current === transitionKey) return;
    if (Date.now() < manualCardScrollUntilRef.current) return;

    lastAutoScrolledKeyRef.current = transitionKey;
    bringSectionIntoCardView(activeSegment.section);
  }, [isPlaying, activeSegment, stageIdx, bringSectionIntoCardView]);

  if (!activeStage || !stageUrls || !activeSegment) return null;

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
    setManualFocusSection(null);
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
      setManualFocusSection(null);
      manualCardScrollUntilRef.current = 0;
      setIsPlaying(true);
    }
  };

  const handleRestart = () => {
    goToStage(0);
    setIsPlaying(false);
  };

  /** Interacting with any slider/quiz pauses autoplay advancement until Play is pressed again. */
  const handleUserSimulatorInteract = () => {
    if (isPlayingRef.current) {
      fallbackOffsetSecRef.current = currentTime;
      setIsPlaying(false);
    }
  };

  /** Tapping a focus segment chip previews that section inside the card (and seeks audio if playing). */
  const handleSelectFocusSegment = (segIndex: number) => {
    const seg = focusSegments[segIndex];
    if (!seg) return;
    manualCardScrollUntilRef.current = 0;

    if (isPlaying) {
      const targetSec = seg.startRatio * displayDurationSec + 0.05;
      fallbackOffsetSecRef.current = targetSec;
      fallbackStartedAtRef.current = performance.now();
      setCurrentTime(targetSec);
      const audio = audioRef.current;
      if (audio && audioMode !== 'timer_fallback' && Number.isFinite(audio.duration) && audio.duration > 0.5) {
        try {
          audio.currentTime = Math.min(audio.duration - 0.1, targetSec);
        } catch {
          // Ignore seek errors before metadata loads
        }
      }
      lastAutoScrolledKeyRef.current = `${stageIdx}:${seg.id}`;
      bringSectionIntoCardView(seg.section);
    } else {
      setManualFocusSection((prev) => (prev === seg.section ? null : seg.section));
      bringSectionIntoCardView(seg.section);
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
          ? 'فایل صوتی این مرحله در دسترس نیست؛ ارائه و فوکوس همگام با تایمر مرحله ادامه دارد.'
          : 'Stage narration audio is unavailable; continuing synced spotlight with step timer.'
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
    if (Number.isFinite(audio.currentTime) && audio.currentTime >= 0) {
      setCurrentTime(audio.currentTime);
    }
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
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.tagName === 'BUTTON')
    ) {
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToStage(isFa ? stageIdx + 1 : stageIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToStage(isFa ? stageIdx - 1 : stageIdx + 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      handleTogglePlay();
    }
  };

  const sectionSpotlightClass = (section: FocusSectionId): string => {
    if (!spotlightActive) {
      return 'border-slate-200/85 dark:border-slate-700/80 bg-white dark:bg-[#111D22] opacity-100';
    }
    if (activeHighlightSection === section) {
      return 'border-[#0066D6] dark:border-sky-400 ring-2 ring-[#0066D6]/35 dark:ring-sky-400/40 bg-sky-50/55 dark:bg-sky-950/30 shadow-md shadow-sky-900/10 opacity-100';
    }
    return 'border-slate-200/75 dark:border-slate-700/70 bg-white dark:bg-[#111D22] opacity-55 dark:opacity-50';
  };

  const renderSpeakingBadge = (section: FocusSectionId) => {
    if (!spotlightActive || activeHighlightSection !== section) return null;
    return (
      <span
        data-testid={`focus-speaking-badge-${section}`}
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0066D6] text-white text-[10px] font-bold shrink-0"
      >
        <Radio className="w-3 h-3 shrink-0 motion-safe:animate-pulse" aria-hidden="true" />
        <span>{isPlaying ? (isFa ? 'در حال توضیح' : 'Speaking') : isFa ? 'در فوکوس' : 'Focused'}</span>
      </span>
    );
  };

  const renderStageWidget = () => {
    const widgetKey = `${deck.lessonId}-${activeStage.id}`;
    const preset = activeStage.preset;
    switch (preset.kind) {
      case 'differential_equations':
        return (
          <DifferentialEquationsStageWidget
            key={widgetKey}
            preset={preset}
            isFa={isFa}
            onUserInteract={handleUserSimulatorInteract}
          />
        );
      case 'centroid_inertia':
        return (
          <CentroidInertiaStageWidget
            key={widgetKey}
            preset={preset}
            isFa={isFa}
            onUserInteract={handleUserSimulatorInteract}
          />
        );
      case 'shear_torsion':
        return (
          <ShearTorsionStageWidget
            key={widgetKey}
            preset={preset}
            isFa={isFa}
            onUserInteract={handleUserSimulatorInteract}
          />
        );
      case 'soil_compaction':
        return (
          <SoilCompactionStageWidget
            key={widgetKey}
            preset={preset}
            isFa={isFa}
            onUserInteract={handleUserSimulatorInteract}
          />
        );
      case 'road_pavement':
        return (
          <RoadPavementStageWidget
            key={widgetKey}
            preset={preset}
            isFa={isFa}
            onUserInteract={handleUserSimulatorInteract}
          />
        );
      default:
        return null;
    }
  };

  const tocDrawerId = `${deck.lessonId}-toc-drawer`;

  return (
    <section
      dir={isFa ? 'rtl' : 'ltr'}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      aria-label={isFa ? `ارائهٔ خودکار تعاملی: ${deck.titleFa}` : `Interactive presentation: ${deck.titleEn}`}
      data-testid={`auto-presentation-${deck.lessonId}`}
      data-playing={isPlaying ? 'true' : 'false'}
      data-total-stages={totalStages}
      data-active-step={activeStage.index}
      data-active-focus-section={activeHighlightSection ?? 'none'}
      data-active-focus-segment={activeSegment.id}
      className="relative uni-panel overflow-x-clip rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-[#111D22] flex flex-col w-full max-w-full min-w-0 box-border outline-none"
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
      <header className="px-3.5 sm:px-5 py-3 border-b border-slate-200/85 dark:border-slate-800 flex items-center justify-between gap-2.5 bg-white dark:bg-[#111D22] rounded-t-2xl min-w-0">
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
          data-testid="presentation-toc-open-btn"
          aria-expanded={tocOpen}
          aria-controls={tocDrawerId}
          onClick={() => setTocOpen((v) => !v)}
          className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <List className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isFa ? 'فهرست مراحل' : 'Contents'}</span>
        </button>
      </header>

      {/* Pinned Mobile-Clear Narration Focus Indicator Strip (syncs with currentTime/duration) */}
      <div
        data-testid="presentation-focus-sync-bar"
        className="px-3.5 sm:px-5 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0D161A] flex flex-wrap items-center justify-between gap-2 min-w-0 max-w-full box-border"
      >
        <div className="flex items-center gap-1.5 min-w-0 text-[11px] sm:text-xs font-bold text-[#173B59] dark:text-sky-200">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isPlaying ? 'bg-[#0066D6] dark:bg-sky-400 motion-safe:animate-pulse' : 'bg-slate-400 dark:bg-slate-500'
            }`}
            aria-hidden="true"
          />
          <span className="text-slate-500 dark:text-slate-400 font-semibold shrink-0">
            {isFa ? 'تمرکز گوینده:' : 'Now explaining:'}
          </span>
          <span
            data-testid="presentation-active-focus-label"
            className="text-[#0066D6] dark:text-sky-300 truncate"
          >
            {isFa ? activeSegment.labelFa : activeSegment.labelEn}
          </span>
        </div>

        <div
          className="flex items-center gap-1 shrink-0"
          role="group"
          aria-label={isFa ? 'بخش‌های تمرکز این مرحله' : 'Stage focus segments'}
        >
          {focusSegments.map((seg, idx) => {
            const isCurrentSeg =
              (isPlaying && seg.id === activeSegment.id) ||
              (!isPlaying && manualFocusSection === seg.section && idx === focusSegments.findIndex((s) => s.section === manualFocusSection));
            return (
              <button
                key={seg.id}
                type="button"
                data-testid={`focus-segment-dot-${idx + 1}`}
                aria-label={isFa ? `فوکوس روی ${seg.labelFa}` : `Focus on ${seg.labelEn}`}
                aria-pressed={isCurrentSeg}
                onClick={() => handleSelectFocusSegment(idx)}
                className={`h-6 min-w-[24px] px-1.5 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                  isCurrentSeg
                    ? 'bg-[#0066D6] text-white'
                    : 'bg-white dark:bg-[#111D22] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-[#0066D6]/50'
                }`}
              >
                {isFa ? toFaDigits(idx + 1) : idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table-of-Contents Drawer */}
      {tocOpen && (
        <div
          id={tocDrawerId}
          data-testid="presentation-toc-drawer"
          role="dialog"
          aria-label={isFa ? `فهرست ۹ مرحلهٔ ${deck.titleFa}` : `Table of contents: 9 steps`}
          className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-[#0D161A] px-4 sm:px-5 py-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-extrabold text-[#173B59] dark:text-white">
              {isFa ? 'فهرست مراحل (۹ گام)' : 'Table of Contents (9 Steps)'}
            </h3>
            <button
              type="button"
              data-testid="presentation-toc-close-btn"
              onClick={() => setTocOpen(false)}
              aria-label={isFa ? 'بستن فهرست مراحل' : 'Close table of contents'}
              className="min-h-[44px] min-w-[44px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111D22] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer"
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
                    data-testid={`presentation-toc-step-${st.index}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => {
                      goToStage(idx);
                      setTocOpen(false);
                    }}
                    className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-xs text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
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

      {/* Single Active Step Card (internal scroll container only; NEVER scrolls outer page) */}
      <div
        ref={cardScrollRef}
        data-testid="presentation-card-scroll-container"
        onWheel={() => {
          manualCardScrollUntilRef.current = Date.now() + 4500;
        }}
        onTouchMove={() => {
          manualCardScrollUntilRef.current = Date.now() + 4500;
        }}
        className="p-4 pb-40 sm:px-5 sm:pt-5 sm:pb-40 md:p-5 lg:p-6 space-y-4 overflow-y-auto overscroll-contain motion-safe:scroll-smooth max-h-[max(15rem,calc(100dvh-20.5rem-env(safe-area-inset-bottom,0px)))] md:max-h-[70vh] min-w-0"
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
            ref={(el) => {
              sectionRefs.current.analogy = el;
            }}
            data-highlight-section="analogy"
            data-highlighted={activeHighlightSection === 'analogy' ? 'true' : 'false'}
            className={`rounded-xl border p-3.5 sm:p-4 space-y-1.5 transition-[color,background-color,border-color,opacity,box-shadow] duration-200 ${sectionSpotlightClass(
              'analogy'
            )}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 text-start">
                {isFa ? 'درک شهودی' : 'Core Intuition'}
              </div>
              {renderSpeakingBadge('analogy')}
            </div>
            <p className="text-sm sm:text-[15px] leading-[1.9] text-slate-800 dark:text-slate-200 text-start">
              {isFa ? activeStage.analogyFa : activeStage.analogyEn}
            </p>
          </div>

          {/* 2. Key Formula (always wraps cleanly, never truncates) */}
          <div
            ref={(el) => {
              sectionRefs.current.formula = el;
            }}
            data-highlight-section="formula"
            data-highlighted={activeHighlightSection === 'formula' ? 'true' : 'false'}
            className={`rounded-xl border p-3.5 sm:p-4 space-y-2 transition-[color,background-color,border-color,opacity,box-shadow] duration-200 ${sectionSpotlightClass(
              'formula'
            )}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 text-start">
                {isFa ? 'رابطهٔ کلیدی' : 'Key Equation'}
              </div>
              {renderSpeakingBadge('formula')}
            </div>
            <WrappingFormulaBlock latex={activeStage.formulaLatex} />
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed text-start">
              {isFa ? activeStage.formulaCaptionFa : activeStage.formulaCaptionEn}
            </p>
          </div>

          {/* 3. Step-Specific Interactive Diagram / Simulator / Worked Example / Quiz */}
          {stageHasInteractiveWidget(activeStage) && (
            <div
              ref={(el) => {
                sectionRefs.current.interactive = el;
              }}
              data-highlight-section="interactive"
              data-highlighted={activeHighlightSection === 'interactive' ? 'true' : 'false'}
              data-diagram-focus-part={
                activeHighlightSection === 'interactive' ? activeSegment.diagramPart ?? 'primary_visual' : 'none'
              }
              className={`rounded-xl border p-2.5 sm:p-3.5 space-y-2.5 min-w-0 transition-[color,background-color,border-color,opacity,box-shadow] duration-200 ${sectionSpotlightClass(
                'interactive'
              )}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="text-xs font-bold text-[#173B59] dark:text-sky-300 text-start">
                  {activeHighlightSection === 'interactive'
                    ? isFa
                      ? `بخش تعاملی — ${activeSegment.labelFa}`
                      : `Interactive — ${activeSegment.labelEn}`
                    : isFa
                      ? 'نمودار و بخش تعاملی این مرحله'
                      : 'Interactive Stage Visual'}
                </div>
                {renderSpeakingBadge('interactive')}
              </div>
              {renderStageWidget()}
            </div>
          )}

          {/* 4. Engineering Takeaway & Common Trap */}
          <div
            ref={(el) => {
              sectionRefs.current.takeaway = el;
            }}
            data-highlight-section="takeaway"
            data-highlighted={activeHighlightSection === 'takeaway' ? 'true' : 'false'}
            className={`rounded-xl border p-3 sm:p-3.5 space-y-2.5 transition-[color,background-color,border-color,opacity,box-shadow] duration-200 ${sectionSpotlightClass(
              'takeaway'
            )}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 text-start">
                {isFa ? 'نکتهٔ مهندسی و دام رایج' : 'Engineering Takeaway & Common Trap'}
              </div>
              {renderSpeakingBadge('takeaway')}
            </div>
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
          </div>

          {/* 5. Verbatim Spoken Narration Transcript with Sentence-Level Synced Highlight */}
          <div
            ref={(el) => {
              sectionRefs.current.narration = el;
            }}
            data-highlight-section="narration"
            data-highlighted={activeHighlightSection === 'narration' ? 'true' : 'false'}
            className={`rounded-xl border p-3.5 sm:p-4 space-y-1.5 transition-[color,background-color,border-color,opacity,box-shadow] duration-200 ${sectionSpotlightClass(
              'narration'
            )}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300 text-start">
                {isFa ? 'متن روایت گوینده' : 'Spoken Narration'}
              </div>
              {renderSpeakingBadge('narration')}
            </div>
            <p
              data-testid="presentation-narration-text"
              className="text-xs sm:text-[13.5px] leading-[1.95] text-slate-700 dark:text-slate-300 text-start"
            >
              {narrationSentences.map((chunk) => {
                const isSentenceActive = isPlaying && chunk.index === activeNarrationSentenceIdx;
                return (
                  <span
                    key={chunk.index}
                    data-narration-sentence={isSentenceActive ? 'active' : 'idle'}
                    className={
                      isSentenceActive
                        ? 'bg-sky-100/95 dark:bg-sky-900/60 text-[#0F2A42] dark:text-white rounded px-0.5 font-semibold transition-colors'
                        : 'transition-colors'
                    }
                  >
                    {chunk.text}
                  </span>
                );
              })}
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
        data-testid="presentation-bottom-player-bar"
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
                data-testid={`presentation-progress-segment-${st.index}`}
                aria-label={
                  isFa
                    ? `رفتن به مرحله ${toFaDigits(st.index)} از ${toFaDigits(totalStages)}: ${st.titleFa}`
                    : `Jump to step ${st.index} of ${totalStages}: ${st.titleEn}`
                }
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => goToStage(idx)}
                className="group w-full min-w-0 box-border py-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066D6] rounded"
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

        {/* Bottom Controls: 2 compact wrapping rows below md (Row 1: Nav + Step/Time, Row 2: Autoplay + Sound); 1 row on md+ */}
        <div className="flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-1.5 md:gap-2 w-full max-w-full min-w-0 box-border">
          {/* Row 1 (< md): Primary Playback Navigation + Step Counter & Full LTR Time */}
          <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 w-full md:w-auto md:flex-1 min-w-0 max-w-full box-border">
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
                className="min-h-[44px] px-2.5 md:px-3.5 py-2 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1 md:gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer box-border"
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
                className="min-h-[44px] min-w-[36px] sm:min-w-[44px] px-1.5 md:px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer box-border"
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
                className="min-h-[44px] min-w-[36px] sm:min-w-[44px] px-1.5 md:px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer box-border"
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
                className="min-h-[44px] min-w-[36px] sm:min-w-[44px] px-1.5 md:px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer box-border"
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
              className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-[11px] sm:text-xs font-bold whitespace-nowrap max-w-full box-border transition-colors cursor-pointer ${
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
              className="min-h-[44px] min-w-[44px] px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D161A] hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 box-border transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" /> : <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
              <span className="md:hidden">{isMuted ? (isFa ? 'بی‌صدا' : 'Muted') : isFa ? 'صدا' : 'Sound'}</span>
            </button>
          </div>
        </div>
      </footer>
    </section>
  );
};

export default SingleCardPresentationPlayer;
