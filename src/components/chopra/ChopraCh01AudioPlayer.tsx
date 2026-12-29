import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  Gauge,
  Headphones,
  ListMusic,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHOPRA_ALL_AUDIO_EPISODES,
  CHOPRA_CH01_AUDIO_EPISODE,
  CHOPRA_CH01_PLAYBACK_RATES,
  CHOPRA_CH02_AUDIO_EPISODE,
  CHOPRA_CH03_AUDIO_EPISODE,
  CHOPRA_CH04_AUDIO_EPISODE,
  CHOPRA_CH05_AUDIO_EPISODE,
  CHOPRA_CH06_AUDIO_EPISODE,
  CHOPRA_CH07_AUDIO_EPISODE,
  CHOPRA_CH08_AUDIO_EPISODE,
  clampAudioTime,
  computeProgressRatio,
  findActiveAudioChapter,
  formatAudioTime,
  generateWaveformBars,
  getNextPlaybackRate,
  stepAudioTime,
  type ChopraAudioChapter,
  type ChopraAudioEpisode,
} from '../../lib/chopra/chopra_ch01_audio';
import { toPersianDigits } from '../../lib/chopra/chopra_chapter_cards';
import { readDocumentDarkMode, subscribeDocumentDarkMode } from '../../platform/design/liquid_glass_policy';
import { downloadMediaViaBlob } from '../../platform/media/download_media';
import { readStudyPreferences } from '../../platform/preferences/study_preferences';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import './study-player.css';
import './mobile-player.css';
import { RichMathText } from '../lesson/TextbookMath';
import { UniversityGlassButton, UniversityGlassSlider, notifyGlassToast } from '../university-glass';

function resolveEpisodeLessonId(episodeId: string): string | null {
  const match = episodeId.match(/^chopra-ch0?([1-9]|1[0-9]|2[0-3])$/i);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  return `f7_ch${String(num).padStart(2, '0')}`;
}

export interface ChopraCh01AudioPlayerProps {
  isDark?: boolean;
  isFa: boolean;
}

export interface ChopraChapterAudioPlayerProps {
  episode: ChopraAudioEpisode;
  compact?: boolean;
  studyLayout?: boolean;
  isDark?: boolean;
  isFa: boolean;
}

const WAVEFORM_BARS = generateWaveformBars(68);
const EQUALIZER_BAR_COUNT = 5;

function useDocumentDarkMode(explicit?: boolean): boolean {
  const [detected, setDetected] = useState<boolean>(() => readDocumentDarkMode());

  useEffect(() => {
    if (explicit !== undefined) return;
    setDetected(readDocumentDarkMode());
    return subscribeDocumentDarkMode(setDetected);
  }, [explicit]);

  return explicit !== undefined ? explicit : detected;
}

export const ChopraChapterAudioPlayer: React.FC<ChopraChapterAudioPlayerProps> = memo(({
  episode,
  compact = false,
  studyLayout = false,
  isDark: explicitDark,
  isFa,
}) => {
  const isDark = useDocumentDarkMode(explicitDark);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const eqBarsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const isScrubbingRef = useRef<boolean>(false);

  const account = useOptionalAccountSession();
  const episodeLessonId = useMemo(() => resolveEpisodeLessonId(episode.id), [episode.id]);
  const lastSavedMediaSecRef = useRef<number>(-1);
  const cuedServerSeqRef = useRef<number>(-1);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(episode.defaultDurationSec);
  const [bufferedRatio, setBufferedRatio] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(
    () => readStudyPreferences().defaultPlaybackRate
  );
  const [volume, setVolume] = useState<number>(0.9);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showDetails, setShowDetails] = useState(false);
  const [chaptersOpen, setChaptersOpen] = useState(!studyLayout);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPercent, setHoverPercent] = useState<number>(0);
  const [expanded, setExpanded] = useState(!compact);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [downloadState, setDownloadState] = useState<'idle' | 'downloading' | 'error'>('idle');
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [downloadFallbackUrl, setDownloadFallbackUrl] = useState<string>('');
  const downloadAbortRef = useRef<AbortController | null>(null);
  const sources = useMemo(
    () => [episode.audioUrl, episode.fallbackAudioUrl, episode.localAudioUrl].filter(Boolean) as string[],
    [episode.audioUrl, episode.fallbackAudioUrl, episode.localAudioUrl]
  );
  const previousEpisode = useRef(episode.id);
  const activeAudioSrc = sources[sourceIndex] ?? episode.audioUrl;

  // A fast CDN failure can occur while Suspense is still preparing the player.
  // Start loading once the audio element and its error handler have both mounted.
  useEffect(() => {
    const el = audioRef.current;
    if (el && el.getAttribute('src') !== activeAudioSrc) el.src = activeAudioSrc;
  }, [activeAudioSrc]);

  useEffect(() => {
    if (previousEpisode.current === episode.id) return;
    previousEpisode.current = episode.id;
    setShowDetails(false);
    downloadAbortRef.current?.abort();
    downloadAbortRef.current = null;
    setDownloadState('idle');
    setDownloadProgress(null);
    setDownloadFallbackUrl('');
    setIsPlaying(false);
    setIsBuffering(false);
    setHasError(false);
    setSourceIndex(0);
    setCurrentTime(0);
    setDuration(episode.defaultDurationSec);
    setBufferedRatio(0);
    setHoverTime(null);
  }, [episode.id, episode.defaultDurationSec]);

  useEffect(() => {
    return () => {
      downloadAbortRef.current?.abort();
      downloadAbortRef.current = null;
    };
  }, []);

  const handleDownloadAudio = useCallback(async () => {
    if (downloadState === 'downloading') return;
    downloadAbortRef.current?.abort();
    const controller = new AbortController();
    downloadAbortRef.current = controller;
    setDownloadState('downloading');
    setDownloadProgress(null);
    setDownloadFallbackUrl('');

    const orderedCandidates = [activeAudioSrc, ...sources];
    const result = await downloadMediaViaBlob(orderedCandidates, episode.downloadName, {
      signal: controller.signal,
      onProgress: (percent) => {
        if (!controller.signal.aborted) {
          setDownloadProgress(percent);
        }
      },
    });

    if (controller.signal.aborted) return;
    downloadAbortRef.current = null;

    if (result.ok) {
      setDownloadState('idle');
      setDownloadProgress(null);
      notifyGlassToast(isFa ? 'فایل صوتی M4A دانلود شد.' : 'M4A audio file downloaded.');
    } else if (!result.aborted) {
      setDownloadState('error');
      setDownloadProgress(null);
      setDownloadFallbackUrl(result.fallbackUrl || activeAudioSrc);
    }
  }, [activeAudioSrc, downloadState, episode.downloadName, isFa, sources]);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      !!window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const hasChapters = episode.chapters.length > 0;

  const activeChapter = useMemo(
    () => findActiveAudioChapter(currentTime, episode.chapters),
    [currentTime, episode.chapters]
  );

  const hoverChapter = useMemo(
    () => (hoverTime !== null ? findActiveAudioChapter(hoverTime, episode.chapters) : null),
    [hoverTime, episode.chapters]
  );

  const progressRatio = useMemo(
    () => computeProgressRatio(currentTime, duration),
    [currentTime, duration]
  );

  const remainingSec = Math.max(0, duration - currentTime);

  // Keep native <audio> element synced with volume, mute, and playback rate
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = volume;
    el.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.playbackRate = playbackRate;
  }, [playbackRate]);

  // React may have detached the ref by the time the effect is cleaned up.
  useEffect(() => {
    const el = audioRef.current;
    return () => {
      if (!el) return;
      el.pause();
      el.removeAttribute('src');
      el.load();
    };
  }, []);

  // Direct DOM equalizer bar animation while playing (zero React 60Hz re-renders)
  useEffect(() => {
    const bars = eqBarsRef.current;
    if (!isPlaying || reducedMotion || !expanded) {
      const rest = [0.34, 0.58, 0.44, 0.72, 0.38];
      for (let i = 0; i < EQUALIZER_BAR_COUNT; i++) {
        const bar = bars[i];
        if (bar) bar.style.transform = `scaleY(${rest[i]})`;
      }
      return;
    }

    let rafId = 0;
    const animate = (now: number) => {
      const t = now * 0.0055;
      for (let i = 0; i < EQUALIZER_BAR_COUNT; i++) {
        const bar = bars[i];
        if (!bar) continue;
        const wave =
          0.5 +
          0.32 * Math.sin(t * (1.15 + i * 0.27) + i * 1.4) +
          0.18 * Math.cos(t * (1.9 - i * 0.16) - i * 0.8);
        const clamped = Math.max(0.2, Math.min(1, wave));
        bar.style.transform = `scaleY(${clamped.toFixed(3)})`;
      }
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, reducedMotion, expanded]);

  const persistMediaPosition = useCallback(
    (sec: number, force = false) => {
      if (account?.status !== 'signed_in' || !episodeLessonId) return;
      const floored = Math.max(0, Math.floor(sec));
      if (!force && Math.abs(floored - lastSavedMediaSecRef.current) < 15) return;
      if (floored === lastSavedMediaSecRef.current) return;
      lastSavedMediaSecRef.current = floored;
      void account.saveStudyPosition('fac07', episodeLessonId, {
        mediaPositionSec: floored,
      });
    },
    [account, episodeLessonId]
  );

  // Cue saved podcast timestamp from PostgreSQL (NEVER auto-plays audio!)
  useEffect(() => {
    if (account?.status !== 'signed_in' || !account.summary || !episodeLessonId) return;
    if (!readStudyPreferences().autoCuePodcast) return;
    const savedPos =
      (account.summary.resume?.contentId === episodeLessonId ? account.summary.resume : null) ??
      account.summary.recentPositions.find((p) => p.contentId === episodeLessonId) ??
      null;
    if (!savedPos || savedPos.mediaPositionSec <= 0) return;
    if (cuedServerSeqRef.current === savedPos.serverSeq) return;
    cuedServerSeqRef.current = savedPos.serverSeq;
    lastSavedMediaSecRef.current = savedPos.mediaPositionSec;
    const clamped = clampAudioTime(savedPos.mediaPositionSec, duration);
    setCurrentTime(clamped);
    const el = audioRef.current;
    if (el && Number.isFinite(clamped)) {
      try {
        el.currentTime = clamped;
      } catch {
        // Metadata not loaded yet; handleLoadedMetadata will apply currentTime
      }
    }
  }, [account?.status, account?.summary, episodeLessonId, duration]);

  const seekTo = useCallback(
    (targetSec: number) => {
      const clamped = clampAudioTime(targetSec, duration);
      setCurrentTime(clamped);
      const el = audioRef.current;
      if (el && Number.isFinite(clamped)) {
        try {
          el.currentTime = clamped;
        } catch {
          // Ignore seek errors before metadata completes loading
        }
      }
    },
    [duration]
  );

  const togglePlay = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;
    setHasError(false);

    if (el.paused || el.ended) {
      try {
        if (el.ended) {
          el.currentTime = 0;
          setCurrentTime(0);
        }
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        notifyGlassToast(
          isFa
            ? 'مرورگر اجازه پخش خودکار را نداد؛ دوباره روی دکمه پخش کلیک کنید.'
            : 'Playback blocked by browser; tap Play again.'
        );
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [isFa]);

  const handleSkip = useCallback(
    (deltaSec: number) => {
      const next = stepAudioTime(currentTime, deltaSec, duration);
      seekTo(next);
      persistMediaPosition(next, true);
    },
    [currentTime, duration, seekTo, persistMediaPosition]
  );

  const handleCycleSpeed = useCallback(() => {
    setPlaybackRate((prev) => getNextPlaybackRate(prev, CHOPRA_CH01_PLAYBACK_RATES));
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleVolumeChange = useCallback((nextVal: number) => {
    const clamped = Math.max(0, Math.min(1, nextVal));
    setVolume(clamped);
    if (clamped > 0) {
      setIsMuted(false);
    } else {
      setIsMuted(true);
    }
  }, []);

  const handleChapterSelect = useCallback(
    (ch: ChopraAudioChapter) => {
      seekTo(ch.timeSec);
      const el = audioRef.current;
      if (el) {
        setHasError(false);
        void el
          .play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch(() => {
            // Keep seek position even if browser blocks autoplay
          });
      }
    },
    [seekTo]
  );

  // Pointer scrubbing on waveform bar track (always LTR geometry)
  const getTimeFromClientX = useCallback(
    (clientX: number): { time: number; ratio: number } => {
      const track = scrubberRef.current;
      if (!track) return { time: currentTime, ratio: progressRatio };
      const rect = track.getBoundingClientRect();
      const rawRatio = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
      const ratio = Math.max(0, Math.min(1, rawRatio));
      return { time: ratio * duration, ratio };
    },
    [currentTime, duration, progressRatio]
  );

  const handleScrubberPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      isScrubbingRef.current = true;
      const { time, ratio } = getTimeFromClientX(e.clientX);
      setHoverTime(time);
      setHoverPercent(ratio * 100);
      seekTo(time);
    },
    [getTimeFromClientX, seekTo]
  );

  const handleScrubberPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const { time, ratio } = getTimeFromClientX(e.clientX);
      setHoverTime(time);
      setHoverPercent(ratio * 100);
      if (isScrubbingRef.current) {
        seekTo(time);
      }
    },
    [getTimeFromClientX, seekTo]
  );

  const handleScrubberPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      isScrubbingRef.current = false;
      const { time } = getTimeFromClientX(e.clientX);
      persistMediaPosition(time, true);
    },
    [getTimeFromClientX, persistMediaPosition]
  );

  const handleScrubberKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSkip(5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSkip(-5);
      } else if (e.key === 'Home') {
        e.preventDefault();
        seekTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        seekTo(duration);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        void togglePlay();
      }
    },
    [duration, handleSkip, seekTo, togglePlay]
  );

  // Audio DOM event handlers
  const handleLoadedMetadata = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    if (Number.isFinite(el.duration) && el.duration > 0) {
      setDuration(el.duration);
    }
    el.playbackRate = playbackRate;
    el.volume = volume;
    el.muted = isMuted;
    if (currentTime > 0 && Math.abs(el.currentTime - currentTime) > 1) {
      try {
        el.currentTime = clampAudioTime(currentTime, Number.isFinite(el.duration) && el.duration > 0 ? el.duration : duration);
      } catch {
        // Ignore seek errors
      }
    }
    setHasError(false);
  }, [isMuted, playbackRate, volume, currentTime, duration]);

  const handleTimeUpdate = useCallback(() => {
    if (isScrubbingRef.current) return;
    const el = audioRef.current;
    if (!el) return;
    setCurrentTime(el.currentTime);
    persistMediaPosition(el.currentTime, false);
  }, [persistMediaPosition]);

  const handleProgress = useCallback(() => {
    const el = audioRef.current;
    if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
    if (el.buffered.length > 0) {
      const end = el.buffered.end(el.buffered.length - 1);
      setBufferedRatio(Math.max(0, Math.min(1, end / el.duration)));
    }
  }, []);

  const episodeLabel = isFa ? episode.kickerFa : episode.kickerEn;
  const episodeTitle = (
    <h3 className="text-base sm:text-lg font-black tracking-tight text-[#0F273B] dark:text-white leading-snug">
      <RichMathText text={isFa ? episode.titleFa : episode.titleEn} />
    </h3>
  );
  const episodeSubtitle = (
    <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
      {isFa ? (
        <>
          <RichMathText text={episode.subtitleFaPrefix} />{' '}
          <span dir="ltr" className="inline-block align-baseline font-mono-tabular font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
            <RichMathText text={episode.subtitleFaCode} />
          </span>{' '}
          <RichMathText text={episode.subtitleFaSuffix} />
        </>
      ) : (
        <RichMathText text={episode.subtitleEn} />
      )}
    </p>
  );
  const episodeDescription = <div className="podcast-description">{episodeTitle}{episodeSubtitle}</div>;

  const VolumeIcon = isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      data-testid={episode.testId}
      data-study-player={studyLayout || undefined}
      data-podcast-details={showDetails}
      data-playing={isPlaying ? 'true' : 'false'}
      data-cued-position={Math.floor(currentTime)}
      className="podcast-player lg-card relative rounded-3xl overflow-hidden border border-white/65 dark:border-white/15"
    >
      {/* Hidden native HTML5 audio element */}
      <audio
        ref={audioRef}
        preload="metadata"
        onLoadedMetadata={handleLoadedMetadata}
        onDurationChange={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onProgress={handleProgress}
        onPlay={() => {
          setIsPlaying(true);
          setIsBuffering(false);
        }}
        onPause={() => {
          setIsPlaying(false);
          if (audioRef.current) {
            persistMediaPosition(audioRef.current.currentTime, true);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          persistMediaPosition(0, true);
        }}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onError={() => {
          if (sourceIndex + 1 < sources.length) {
            setSourceIndex(sourceIndex + 1);
            setIsBuffering(true);
            return;
          }
          setIsPlaying(false);
          setIsBuffering(false);
          setHasError(true);
        }}
      />

      {compact && (
        <div className="relative z-10 flex items-center gap-2 p-2 text-[#173b59] dark:text-sky-50">
          <button type="button" onClick={togglePlay}
            aria-label={isPlaying ? (isFa ? 'توقف پادکست' : 'Pause podcast') : (isFa ? 'پخش پادکست' : 'Play podcast')}
            className="grid place-items-center size-11 shrink-0 rounded-full bg-[#0062cb] text-white cursor-pointer">
            {isPlaying ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between flex-wrap gap-1 text-sm">
              <strong>{isFa ? 'پادکست فصل' : 'Podcast'}</strong>
              <span dir="ltr" className="tabular-nums">
                {isFa ? toPersianDigits(formatAudioTime(currentTime)) : formatAudioTime(currentTime)}
                {' / '}
                {isFa ? toPersianDigits(formatAudioTime(duration)) : formatAudioTime(duration)}
              </span>
            </div>
            {hasError ? (
              <span role="alert" className="text-sm">{isFa ? 'خطا در دریافت صدا' : 'Audio unavailable'}</span>
            ) : (
              <div dir="ltr" className="bg-[#007aff]/15 rounded-full h-1 mt-1.5 overflow-hidden">
                <div className="h-full bg-[#007aff]" style={{ width: `${100 * progressRatio}%` }} />
              </div>
            )}
          </div>
          <button type="button" aria-expanded={expanded}
            aria-label={isFa ? 'کنترل پخش و فهرست پادکست' : 'Podcast controls and chapters'}
            onClick={() => setExpanded(!expanded)}
            className="grid place-items-center size-11 shrink-0 rounded-full bg-[#007aff]/10 cursor-pointer">
            {expanded ? <ChevronUp size={19} /> : <ListMusic size={19} />}
          </button>
        </div>
      )}
      {expanded && <>
      {/* Ambient Apple Liquid Glass specular refraction wash (System Blue only) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isPlaying ? 'opacity-100' : 'opacity-65'
        }`}
        style={{
          background: isDark
            ? 'radial-gradient(circle at 12% 14%, rgba(10, 132, 255, 0.24), transparent 46%), radial-gradient(circle at 88% 82%, rgba(100, 181, 255, 0.16), transparent 50%)'
            : 'radial-gradient(circle at 12% 14%, rgba(0, 122, 255, 0.13), transparent 46%), radial-gradient(circle at 88% 82%, rgba(50, 145, 255, 0.10), transparent 50%)',
        }}
      />

      <div className={studyLayout ? "podcast-body relative p-3 sm:p-5 space-y-3" : "podcast-body relative p-5 sm:p-6 space-y-5"}>
        {/* Top Row: Liquid Glass Episode Artwork + Title + Quick Meta */}
        <div className={studyLayout ? "podcast-heading flex items-center gap-3 sm:gap-5" : "podcast-heading flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5"}>
          {/* Bespoke Apple Podcasts / Music Liquid Glass Artwork Tile */}
          <div className="podcast-art relative shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shadow-lg ring-1 ring-white/45 dark:ring-white/20 bg-gradient-to-br from-[#0F273B] via-[#12457A] to-[#007AFF]">
            {/* Frosted specular top sheen */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent"
            />
            {/* Damped SDOF harmonic wave SVG emblem */}
            <svg
              viewBox="0 0 96 96"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-90"
            >
              <defs>
                <linearGradient id={episode.gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.4" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#64B5FF" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <line
                x1="8"
                y1="48"
                x2="88"
                y2="48"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <path
                d="M 10 48 C 16 18, 22 18, 28 48 C 34 74, 40 74, 46 48 C 52 28, 58 28, 64 48 C 70 62, 76 62, 82 48 L 88 48"
                fill="none"
                stroke={`url(#${episode.gradientId})`}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <circle cx="28" cy="48" r="2.6" fill="#FFFFFF" />
              <circle cx="64" cy="48" r="2.2" fill="#93D5FF" />
            </svg>

            {/* Chapter label pill */}
            <div
              dir="ltr"
              className="podcast-badge absolute top-2 left-2 rounded-full bg-[#0F273B]/75 border border-white/25 px-2 py-0.5 text-xs font-bold tracking-wider text-white"
            >
              {episode.chapterBadge}
            </div>

            {/* Live 5-bar frosted acoustic equalizer */}
            <div
              aria-hidden="true"
              className="podcast-equalizer absolute bottom-2 right-2 flex items-end gap-[2.5px] h-5 px-1.5 py-1 rounded-lg bg-[#0F273B]/75 border border-white/20"
            >
              {Array.from({ length: EQUALIZER_BAR_COUNT }, (_, idx) => (
                <span
                  key={idx}
                  ref={(el) => {
                    eqBarsRef.current[idx] = el;
                  }}
                  className="w-[2.5px] h-3 rounded-full bg-gradient-to-t from-[#64B5FF] to-white origin-bottom"
                  style={{ transform: `scaleY(${[0.34, 0.58, 0.44, 0.72, 0.38][idx]})` }}
                />
              ))}
            </div>
          </div>

          {/* Episode Title, Active Chapter Context, & Actions */}
          <div className="podcast-info flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
              <div className="podcast-kicker inline-flex items-center gap-1.5 max-w-full min-w-0 rounded-full border border-[#007AFF]/25 dark:border-[#64B5FF]/30 bg-[#007AFF]/10 dark:bg-[#0A84FF]/18 px-3 py-1 text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                <Headphones className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline truncate">{studyLayout ? (isFa ? 'پادکست فصل' : 'Podcast') : episodeLabel}</span>
                <span className="sm:hidden">
                  {isFa ? 'پادکست' : 'Podcast'} ·{' '}
                  <bdi dir="ltr">
                    {isFa ? toPersianDigits(formatAudioTime(duration)) : formatAudioTime(duration)}
                  </bdi>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span hidden={studyLayout} data-audio-duration
                  dir="ltr"
                  className="lg-surface rounded-full px-2.5 py-1 text-xs font-mono-tabular font-semibold text-[#173B59] dark:text-slate-200"
                >
                  {isFa ? toPersianDigits(formatAudioTime(duration)) : formatAudioTime(duration)}
                </span>
                <button
                  type="button"
                  data-audio-download="true"
                  data-testid="audio-download-m4a"
                  disabled={downloadState === 'downloading'}
                  onClick={() => void handleDownloadAudio()}
                  aria-busy={downloadState === 'downloading'}
                  aria-label={isFa ? episode.downloadAriaFa : episode.downloadAriaEn}
                  className="lg-surface inline-flex items-center gap-1.5 min-h-[44px] rounded-full px-3.5 py-2 text-xs font-semibold text-[#0F273B] dark:text-slate-100 hover:border-[#007AFF]/50 dark:hover:border-[#64B5FF]/50 disabled:opacity-70 cursor-pointer transition-colors duration-150"
                >
                  {downloadState === 'downloading' ? (
                    <Loader2 className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#64B5FF] animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#64B5FF]" />
                  )}
                  <span className={studyLayout && downloadState !== 'downloading' ? 'hidden sm:inline' : ''}>
                    {downloadState === 'downloading'
                      ? downloadProgress !== null
                        ? isFa
                          ? `در حال دانلود… ${downloadProgress.toLocaleString('fa-IR')}٪`
                          : `Downloading… ${downloadProgress}%`
                        : isFa
                          ? 'در حال دانلود…'
                          : 'Downloading…'
                      : isFa
                        ? 'دانلود M4A'
                        : 'Download M4A'}
                  </span>
                </button>
              </div>
            </div>

            {studyLayout ? <div className="sm:hidden">{episodeTitle}</div> : episodeDescription}

            {/* Active Chapter Pill & Status */}
            {(activeChapter || isBuffering || hasError || downloadState === 'error') && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {activeChapter && (
                  <span className="inline-flex items-center gap-1.5 max-w-full overflow-hidden rounded-full bg-white/75 dark:bg-white/10 border border-slate-200/80 dark:border-white/15 px-3 py-1 font-semibold text-[#0F273B] dark:text-slate-100 leading-normal">
                    <span
                      className={`w-1.5 h-1.5 shrink-0 rounded-full ${
                        isPlaying
                          ? 'bg-[#007AFF] dark:bg-[#64B5FF]'
                          : 'bg-slate-400 dark:bg-slate-500'
                      }`}
                    />
                    <span
                      dir="ltr"
                      className="shrink-0 whitespace-nowrap font-mono-tabular text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF]"
                    >
                      {activeChapter.sectionRef}
                    </span>
                    <span className="min-w-0 truncate">
                      <RichMathText text={isFa ? activeChapter.titleFa : activeChapter.titleEn} />
                    </span>
                  </span>
                )}
                {isBuffering && (
                  <span className="text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF]">
                    {isFa ? 'در حال بارگذاری صدا…' : 'Buffering…'}
                  </span>
                )}
                {hasError && (
                  <span role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {isFa
                      ? 'خطا در بارگذاری فایل صوتی — لطفاً دوباره تلاش کنید.'
                      : 'Unable to load audio stream — please retry.'}
                  </span>
                )}
                {downloadState === 'error' && (
                  <div
                    role="alert"
                    data-testid="audio-download-error"
                    className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-900 dark:text-amber-200"
                  >
                    <span>
                      {isFa
                        ? 'دانلود مستقیم با خطا مواجه شد.'
                        : 'Direct download failed.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleDownloadAudio()}
                      className="underline font-bold cursor-pointer"
                    >
                      {isFa ? 'تلاش مجدد' : 'Retry'}
                    </button>
                    {downloadFallbackUrl && (
                      <a
                        href={downloadFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline font-bold"
                      >
                        <span>{isFa ? 'لینک مستقیم فایل' : 'Direct audio link'}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {downloadState === 'downloading' && (
          <progress className="block w-full sm:hidden" value={downloadProgress ?? undefined} max={100}
            aria-label={isFa ? 'پیشرفت دانلود' : 'Download progress'} />
        )}

        {/* Interactive Scrubbable Liquid Glass Waveform Timeline (LTR timeline geometry) */}
        <div
          dir="ltr"
          className="podcast-timeline rounded-2xl bg-white/75 dark:bg-white/[0.06] border border-white/80 dark:border-white/12 px-3.5 sm:px-4 pt-4 pb-3 space-y-2.5 shadow-inner"
        >
          <div
            ref={scrubberRef}
            role="slider"
            tabIndex={0}
            data-testid="audio-waveform-scrubber"
            aria-label={isFa ? episode.scrubberAriaFa : episode.scrubberAriaEn}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            aria-valuetext={`${formatAudioTime(currentTime)} / ${formatAudioTime(duration)}`}
            onPointerDown={handleScrubberPointerDown}
            onPointerMove={handleScrubberPointerMove}
            onPointerUp={handleScrubberPointerUp}
            onPointerLeave={() => {
              if (!isScrubbingRef.current) setHoverTime(null);
            }}
            onKeyDown={handleScrubberKeyDown}
            className="relative h-14 flex items-center select-none touch-none cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF] rounded-xl"
          >
            {/* Hover Timestamp Preview Tooltip */}
            {hoverTime !== null && (
              <div
                style={{ left: `${Math.min(88, Math.max(12, hoverPercent))}%` }}
                className="pointer-events-none absolute -top-7 -translate-x-1/2 z-20 whitespace-nowrap rounded-full bg-[#0F273B]/92 dark:bg-slate-900/95 text-white px-2.5 py-0.5 text-xs font-mono-tabular shadow-md border border-white/20"
              >
                {hoverChapter
                  ? `${isFa ? toPersianDigits(formatAudioTime(hoverTime)) : formatAudioTime(hoverTime)} · ${episode.approximateChapters ? '~' : ''}${hoverChapter.sectionRef}`
                  : isFa
                    ? toPersianDigits(formatAudioTime(hoverTime))
                    : formatAudioTime(hoverTime)}
              </div>
            )}

            {/* 68 Acoustic Waveform Bars */}
            <div className="w-full h-10 flex items-center justify-between gap-[2px] sm:gap-[3px]">
              {WAVEFORM_BARS.map((amp, i) => {
                const barRatio = (i + 0.5) / WAVEFORM_BARS.length;
                const isPlayed = barRatio <= progressRatio;
                const isBuffered = !isPlayed && barRatio <= bufferedRatio;
                const barHeightPct = Math.round(amp * 100);
                return (
                  <span
                    key={i}
                    style={{ height: `${barHeightPct}%` }}
                    className={`flex-1 rounded-full transition-colors duration-150 ${
                      isPlayed
                        ? 'bg-gradient-to-t from-[#0066D6] to-[#3291FF] dark:from-[#0A84FF] dark:to-[#64B5FF]'
                        : isBuffered
                          ? 'bg-[#007AFF]/25 dark:bg-[#64B5FF]/25'
                          : 'bg-slate-400/35 dark:bg-white/18 group-hover:bg-slate-400/50 dark:group-hover:bg-white/28'
                    }`}
                  />
                );
              })}
            </div>

            {/* Chapter Tick Markers along bottom rail */}
            {activeChapter && episode.chapters.map((ch) => {
              const pct = computeProgressRatio(ch.timeSec, duration) * 100;
              const isCurrent = ch.id === activeChapter.id;
              return (
                <span
                  key={ch.id}
                  aria-hidden="true"
                  style={{ left: `${pct}%` }}
                  className={`pointer-events-none absolute bottom-0.5 -translate-x-1/2 rounded-full transition-transform duration-150 ${
                    isCurrent
                      ? 'w-2 h-2 bg-[#007AFF] dark:bg-[#64B5FF] ring-2 ring-white dark:ring-slate-900 scale-110'
                      : 'w-1.5 h-1.5 bg-slate-400/75 dark:bg-white/40'
                  }`}
                />
              );
            })}

            {/* Floating Liquid Glass Playhead Needle */}
            <div
              aria-hidden="true"
              style={{ left: `${progressRatio * 100}%` }}
              className="pointer-events-none absolute inset-y-1 -translate-x-1/2 flex flex-col items-center justify-center"
            >
              <span className="w-[2px] h-full rounded-full bg-[#007AFF] dark:bg-[#64B5FF] shadow-sm" />
              <span className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white dark:bg-slate-900 border-2 border-[#007AFF] dark:border-[#64B5FF] shadow-md" />
            </div>
          </div>

          {/* Monospace Time Counter Row */}
          <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
            <span
              data-testid="audio-current-time"
              className="font-bold text-[#0F273B] dark:text-white"
            >
              {isFa ? toPersianDigits(formatAudioTime(currentTime)) : formatAudioTime(currentTime)}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isFa
                ? `${toPersianDigits(Math.round(progressRatio * 100))}٪`
                : `${Math.round(progressRatio * 100)}%`}
            </span>
            <span data-testid="audio-remaining-time">
              −{isFa ? toPersianDigits(formatAudioTime(remainingSec)) : formatAudioTime(remainingSec)}
              <span className="hidden sm:inline">
                {' / '}
                {isFa ? toPersianDigits(formatAudioTime(duration)) : formatAudioTime(duration)}
              </span>
            </span>
          </div>
        </div>

        {/* Transport & Precision Controls Deck */}
        <div className="audio-controls flex flex-col items-stretch gap-3 min-w-0">
          {/* Primary Media Transport (universal LTR order: -15s | Play/Pause | +15s) */}
          <div
            dir="ltr"
            className="podcast-transport flex flex-wrap items-center justify-center gap-2.5 max-w-full"
            role="group"
            aria-label={isFa ? 'کنترل‌های پخش صوتی' : 'Audio transport controls'}
          >
            <button
              type="button"
              data-testid="audio-rewind-btn"
              onClick={() => handleSkip(-15)}
              aria-label={isFa ? '۱۵ ثانیه به عقب' : 'Rewind 15 seconds'}
              className="podcast-skip lg-surface inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 rounded-full text-xs font-mono-tabular font-bold text-[#0F273B] dark:text-slate-100 hover:border-[#007AFF]/50 dark:hover:border-[#64B5FF]/50 transition-colors duration-150 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-[#007AFF] dark:text-[#64B5FF]" />
              <span>{isFa ? toPersianDigits(15) : '15'}</span>
            </button>

            <UniversityGlassButton
              size="md"
              material="tinted"
              cssOnly
              data-testid="audio-play-toggle"
              onClick={() => void togglePlay()}
              aria-pressed={isPlaying}
              className="podcast-play min-h-[44px] !bg-[#0066D6] hover:!bg-[#0055B3] !text-white !border-[#0066D6]/70 dark:!bg-[#0062CC] dark:hover:!bg-[#0052AD] dark:!border-[#64B5FF]/50 shadow-md shadow-[#007AFF]/25"
              aria-label={
                isPlaying
                  ? isFa
                    ? 'توقف پخش پادکست'
                    : 'Pause podcast'
                  : isFa
                    ? episode.playAriaFa
                    : episode.playAriaEn
              }
              icon={
                isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )
              }
              iconPosition="start"
            >
              <span className="hidden sm:inline">{isPlaying
                ? isFa
                  ? 'توقف'
                  : 'Pause'
                : isFa
                  ? 'پخش پادکست'
                  : 'Play Podcast'}</span>
            </UniversityGlassButton>

            <button
              type="button"
              data-testid="audio-forward-btn"
              onClick={() => handleSkip(15)}
              aria-label={isFa ? '۱۵ ثانیه به جلو' : 'Forward 15 seconds'}
              className="podcast-skip lg-surface inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 rounded-full text-xs font-mono-tabular font-bold text-[#0F273B] dark:text-slate-100 hover:border-[#007AFF]/50 dark:hover:border-[#64B5FF]/50 transition-colors duration-150 cursor-pointer"
            >
              <span>{isFa ? toPersianDigits(15) : '15'}</span>
              <RotateCw className="w-4 h-4 text-[#007AFF] dark:text-[#64B5FF]" />
            </button>
          </div>

          <button type="button" className="podcast-more sm:hidden" aria-expanded={showDetails}
            aria-label={isFa ? 'توضیحات و تنظیمات پادکست' : 'Podcast details and settings'}
            onClick={() => setShowDetails(open => !open)}>
            {showDetails ? <ChevronUp size={20} /> : <SlidersHorizontal size={18} />}
          </button>

          {/* Speed Selector + Volume Slider + Chapter Drawer Toggle */}
          <div className="podcast-options flex flex-wrap items-center justify-center gap-2.5 min-w-0 max-w-full">
            {/* Playback Speed Liquid Glass Selector */}
            <div
              dir="ltr"
              className="podcast-rate lg-surface inline-flex flex-wrap items-center justify-center gap-1 max-w-full rounded-full p-1"
              role="group"
              aria-label={isFa ? 'سرعت پخش صدا' : 'Playback speed'}
            >
              <button
                type="button"
                data-testid="audio-speed-btn"
                onClick={handleCycleSpeed}
                aria-label={
                  isFa
                    ? `تغییر سرعت پخش (فعلی ${toPersianDigits(playbackRate).replace('.', '٫')} برابر)`
                    : `Cycle playback speed (current ${playbackRate}x)`
                }
                className="podcast-speed inline-flex sm:hidden items-center justify-center gap-1 min-h-[44px] min-w-[44px] rounded-full px-3 py-1.5 text-xs font-mono-tabular font-bold text-[#0066D6] dark:text-[#7CC4FF] hover:bg-[#007AFF]/10 transition-colors duration-150 cursor-pointer"
              >
                <Gauge className="w-3.5 h-3.5" />
                <span>{isFa ? toPersianDigits(playbackRate).replace('.', '٫') : playbackRate}×</span>
              </button>
              <div className="hidden sm:flex items-center gap-0.5 px-0.5">
                {CHOPRA_CH01_PLAYBACK_RATES.map((rate) => {
                  const active = Math.abs(playbackRate - rate) < 0.01;
                  return (
                    <button
                      key={rate}
                      type="button"
                      data-testid={`audio-rate-${rate}`}
                      aria-pressed={active}
                      onClick={() => setPlaybackRate(rate)}
                      className={`min-h-[36px] rounded-full px-2.5 py-1 text-xs font-mono-tabular font-bold transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'bg-[#0066D6] text-white dark:bg-[#0062CC]'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/10'
                      }`}
                    >
                      {isFa ? toPersianDigits(rate).replace('.', '٫') : rate}×
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Volume Mute + Liquid Glass Slider */}
            <div
              dir="ltr"
              className="podcast-sound lg-surface inline-flex items-center gap-1 rounded-full px-2 py-0.5 min-h-[44px]"
            >
              <button
                type="button"
                data-testid="audio-mute-btn"
                onClick={handleToggleMute}
                aria-pressed={isMuted}
                aria-label={
                  isMuted
                    ? isFa
                      ? 'وصل صدای پادکست'
                      : 'Unmute podcast'
                    : isFa
                      ? 'قطع صدای پادکست'
                      : 'Mute podcast'
                }
                className="podcast-mute min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-[#0F273B] dark:text-slate-100 hover:text-[#007AFF] dark:hover:text-[#64B5FF] transition-colors duration-150 cursor-pointer"
              >
                <VolumeIcon className="w-4 h-4" />
              </button>
              <div
                className={`podcast-volume w-20 sm:w-24 pe-2 flex items-center transition-opacity duration-150 ${
                  isMuted ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <UniversityGlassSlider
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  min={0}
                  max={1}
                  step={0.05}
                  ariaLabel={isFa ? 'میزان صدای پادکست' : 'Podcast volume'}
                  accentColor={isDark ? '#64B5FF' : '#007AFF'}
                  size="sm"
                  cssOnly
                />
              </div>
            </div>

            {/* Toggle Chapter Index Button */}
            {hasChapters && (
              <button
                type="button"
                data-testid="audio-chapters-toggle"
                aria-label={studyLayout ? (isFa ? 'توضیحات و سرفصل‌های پادکست' : 'Podcast details and chapters') : undefined}
                aria-expanded={chaptersOpen}
                onClick={() => setChaptersOpen((prev) => !prev)}
                className="podcast-index lg-surface inline-flex items-center gap-1.5 min-h-[44px] rounded-full px-3.5 py-2 text-xs font-semibold text-[#0F273B] dark:text-slate-100 hover:border-[#007AFF]/50 dark:hover:border-[#64B5FF]/50 transition-colors duration-150 cursor-pointer"
              >
                <ListMusic className="w-3.5 h-3.5 text-[#007AFF] dark:text-[#64B5FF]" />
                <span className={studyLayout ? "hidden sm:inline" : ""}>
                  {isFa
                    ? `سرفصل‌ها (${toPersianDigits(episode.chapters.length)})`
                    : `Chapters (${episode.chapters.length})`}
                </span>
                {chaptersOpen ? (
                  <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                )}
              </button>
            )}
          </div>
        </div>

        {showDetails && (
          <div className="podcast-summary sm:hidden">
            <strong className="text-sm">{episodeLabel}</strong>
            {episodeSubtitle}
          </div>
        )}

        {/* Interactive Chapter Liquid Glass Index */}
        {hasChapters && activeChapter && chaptersOpen && (
          <div className="podcast-chapters pt-4 border-t border-slate-200/75 dark:border-white/10 space-y-2.5">
            {studyLayout && episodeDescription}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                {episode.approximateChapters
                  ? isFa
                    ? 'فهرست سرفصل‌های فصل (پرش تقریبی همگام با بخش‌های کتاب چوپرا)'
                    : 'Chapter Section Guide (Estimated jumps aligned to Chopra 4e sections)'
                  : isFa
                    ? 'پرش سریع به سرفصل‌های پادکست (همگام با بخش‌های کتاب چوپرا)'
                    : 'Quick Chapter Jump (Synced to Chopra 4th Ed. Sections)'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {episode.approximateChapters
                  ? isFa
                    ? 'زمان‌های تقریبی (~) · کلیک برای پرش'
                    : 'Approx. times (~) · Tap to jump'
                  : isFa
                    ? 'روی هر بخش کلیک کنید'
                    : 'Tap any chapter to jump'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {episode.chapters.map((ch, idx) => {
                const isActive = ch.id === activeChapter.id;
                const isFinaleOdd =
                  episode.chapters.length % 2 === 1 &&
                  idx === episode.chapters.length - 1;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    data-testid={`audio-chapter-${ch.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => handleChapterSelect(ch)}
                    className={`w-full min-h-[44px] text-start rounded-2xl px-3.5 py-2.5 border transition-colors duration-150 cursor-pointer flex items-start gap-3 ${
                      isFinaleOdd ? 'md:col-span-2' : ''
                    } ${
                      isActive
                        ? 'bg-[#007AFF]/12 dark:bg-[#0A84FF]/20 border-[#007AFF]/45 dark:border-[#64B5FF]/50 shadow-xs'
                        : 'bg-white/45 dark:bg-white/[0.035] border-slate-200/75 dark:border-white/10 hover:bg-white/75 dark:hover:bg-white/[0.08] hover:border-[#007AFF]/35 dark:hover:border-[#64B5FF]/35'
                    }`}
                  >
                    <div className="shrink-0 flex flex-col items-center gap-1 pt-0.5">
                      <span
                        dir="ltr"
                        className={`rounded-full px-2 py-0.5 text-xs font-mono-tabular font-bold ${
                          isActive
                            ? 'bg-[#0066D6] text-white dark:bg-[#0062CC]'
                            : 'bg-slate-200/75 dark:bg-white/10 text-[#173B59] dark:text-slate-200'
                        }`}
                      >
                        {episode.approximateChapters ? '~' : ''}
                        {isFa ? toPersianDigits(formatAudioTime(ch.timeSec)) : formatAudioTime(ch.timeSec)}
                      </span>
                      <span
                        dir="ltr"
                        className="text-xs font-mono-tabular font-semibold text-slate-500 dark:text-slate-400"
                      >
                        {ch.sectionRef}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div
                        className={`text-xs font-bold leading-relaxed ${
                          isActive
                            ? 'text-[#0066D6] dark:text-[#7CC4FF]'
                            : 'text-[#0F273B] dark:text-slate-100'
                        }`}
                      >
                        {isFa ? toPersianDigits(ch.index) : ch.index}. <RichMathText text={isFa ? ch.titleFa : ch.titleEn} />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        <RichMathText text={isFa ? ch.summaryFa : ch.summaryEn} />
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      </>}
    </div>
  );
});
ChopraChapterAudioPlayer.displayName = 'ChopraChapterAudioPlayer';

export const ChopraCh01AudioPlayer: React.FC<ChopraCh01AudioPlayerProps> = ({ isDark, isFa }) => (
  <ChopraChapterAudioPlayer studyLayout episode={CHOPRA_CH01_AUDIO_EPISODE} isDark={isDark} isFa={isFa} />
);

export const ChopraCh02AudioPlayer: React.FC<ChopraCh01AudioPlayerProps> = ({ isDark, isFa }) => (
  <ChopraChapterAudioPlayer studyLayout episode={CHOPRA_CH02_AUDIO_EPISODE} isDark={isDark} isFa={isFa} />
);

export const ChopraCh03AudioPlayer: React.FC<ChopraCh01AudioPlayerProps> = ({ isDark, isFa }) => (
  <ChopraChapterAudioPlayer studyLayout episode={CHOPRA_CH03_AUDIO_EPISODE} isDark={isDark} isFa={isFa} />
);

export const ChopraCh04AudioPlayer: React.FC<ChopraCh01AudioPlayerProps> = ({ isDark, isFa }) => (
  <ChopraChapterAudioPlayer studyLayout episode={CHOPRA_CH04_AUDIO_EPISODE} isDark={isDark} isFa={isFa} />
);

export const ChopraCh05AudioPlayer: React.FC<ChopraCh01AudioPlayerProps> = ({ isDark, isFa }) => (
  <ChopraChapterAudioPlayer compact episode={CHOPRA_CH05_AUDIO_EPISODE} isDark={isDark} isFa={isFa} />
);

export const ChopraCh06AudioPlayer: React.FC<ChopraCh01AudioPlayerProps> = ({ isDark, isFa }) => (
  <ChopraChapterAudioPlayer studyLayout episode={CHOPRA_CH06_AUDIO_EPISODE} isDark={isDark} isFa={isFa} />
);

export const ChopraCh07AudioPlayer: React.FC<ChopraCh01AudioPlayerProps> = ({ isDark, isFa }) => (
  <ChopraChapterAudioPlayer studyLayout episode={CHOPRA_CH07_AUDIO_EPISODE} isDark={isDark} isFa={isFa} />
);

export const ChopraCh08AudioPlayer: React.FC<ChopraCh01AudioPlayerProps> = ({ isDark, isFa }) => (
  <ChopraChapterAudioPlayer studyLayout episode={CHOPRA_CH08_AUDIO_EPISODE} isDark={isDark} isFa={isFa} />
);

export interface ChopraLessonAudioPlayerProps extends ChopraCh01AudioPlayerProps {
  lessonId: string;
  compact?: boolean;
  studyLayout?: boolean;
}

export const ChopraLessonAudioPlayer: React.FC<ChopraLessonAudioPlayerProps> = ({
  lessonId,
  isDark,
  isFa,
  compact = false,
  studyLayout = false,
}) => {
  const match = /^f7_ch(\d{2})$/.exec(lessonId);
  const episodeId = match ? `chopra-ch${match[1]}` : '';
  const episode = CHOPRA_ALL_AUDIO_EPISODES.find((ep) => ep.id === episodeId);
  if (!episode) return null;
  return (
    <ChopraChapterAudioPlayer
      episode={episode}
      compact={compact}
      studyLayout={studyLayout}
      isDark={isDark}
      isFa={isFa}
    />
  );
};
