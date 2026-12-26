import { useJourneyOwner } from './useJourneyOwner';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Headphones,
  Pause,
  Play,
  Shuffle,
  Volume2,
} from 'lucide-react';
import type { Goal } from '../../data/journey';
import { isSpeechSupported, speakEnglish, stopEnglishSpeech } from '../../lib/english/english_speech';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import {
  AUDIO_DECKS,
  buildAudioFlashQueue,
  computeAudioDeckStats,
  defaultAudioDeckForGoal,
  readAudioFlashState,
  saveAudioFlashState,
  toggleAudioMastered,
  type AudioAccent,
  type AudioDeckId,
  type AudioFlashState,
  type AudioPauseSec,
  type AudioRate,
  type AudioRevealMode,
} from '../../lib/journey/audio_flash_queue';
import { RichMathText } from '../TextbookMath';

interface AudioFlashPanelProps {
  fa: boolean;
  goal: Goal;
}

const RATES: readonly AudioRate[] = [0.85, 1, 1.15];
const PAUSES: readonly AudioPauseSec[] = [2, 4, 6];

export const AudioFlashPanel: React.FC<AudioFlashPanelProps> = ({ fa, goal }) => {
  const owner = useJourneyOwner();
  const t = useCallback((a: string, b: string) => (fa ? a : b), [fa]);
  const num = useCallback((v: number | string) => toLocaleDigits(v, fa), [fa]);

  const speechAvailable = useMemo(() => isSpeechSupported(), []);

  const [audioState, setAudioState] = useState<AudioFlashState>(() =>
    readAudioFlashState(defaultAudioDeckForGoal(goal), owner)
  );
  const [deck, setDeck] = useState<AudioDeckId>(() => audioState.lastDeck);
  const [unmasteredOnly, setUnmasteredOnly] = useState(false);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [meaningRevealed, setMeaningRevealed] = useState(audioState.revealMode === 'always');
  const [storageError, setStorageError] = useState(false);

  const timerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const runTokenRef = useRef(0);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  const persist = useCallback((next: AudioFlashState) => {
    setAudioState(next);
    const ok = saveAudioFlashState(next, owner);
    setStorageError(!ok);
  }, []);

  const deckStatsMap = useMemo(() => {
    const map = {} as Record<AudioDeckId, { total: number; mastered: number; remaining: number }>;
    for (const meta of AUDIO_DECKS) {
      map[meta.id] = computeAudioDeckStats(audioState, meta.id);
    }
    return map;
  }, [audioState]);

  const activeDeckStats = deckStatsMap[deck];

  const [queueSnapshotMastered, setQueueSnapshotMastered] = useState<readonly string[]>(
    () => audioState.masteredIds
  );

  const queue = useMemo(
    () =>
      buildAudioFlashQueue(
        { ...audioState, masteredIds: queueSnapshotMastered },
        {
          deck,
          unmasteredOnly,
          shuffle: shuffleEnabled,
          seed: shuffleSeed,
        }
      ),
    [audioState, deck, queueSnapshotMastered, unmasteredOnly, shuffleEnabled, shuffleSeed]
  );

  const safeIndex = queue.length > 0 ? Math.min(index, queue.length - 1) : 0;
  const activeItem = queue[safeIndex] ?? null;
  const isMastered = activeItem ? audioState.masteredIds.includes(activeItem.id) : false;

  const stopPlayback = useCallback(() => {
    runTokenRef.current += 1;
    clearTimers();
    stopEnglishSpeech();
    setPlaying(false);
  }, [clearTimers]);

  // Cleanup speech and timers on unmount
  useEffect(() => {
    return () => {
      runTokenRef.current += 1;
      clearTimers();
      stopEnglishSpeech();
    };
  }, [clearTimers]);

  // Reset reveal state whenever active card or reveal mode changes
  useEffect(() => {
    setMeaningRevealed(audioState.revealMode === 'always');
  }, [activeItem?.id, audioState.revealMode]);

  const speakCurrentItem = useCallback(
    (onFinished?: () => void) => {
      if (!activeItem) return;
      runTokenRef.current += 1;
      const token = runTokenRef.current;
      clearTimers();
      stopEnglishSpeech();

      const textParts = [activeItem.speechTextEn];
      if (audioState.includeExample && activeItem.exampleEn) {
        textParts.push(activeItem.exampleEn);
      }
      const fullSpeech = textParts.join('. ');

      if (!speechAvailable) {
        if (audioState.revealMode === 'delayed') {
          revealTimerRef.current = window.setTimeout(() => {
            if (runTokenRef.current === token) setMeaningRevealed(true);
          }, 1400);
        }
        if (onFinished) {
          timerRef.current = window.setTimeout(() => {
            if (runTokenRef.current === token) onFinished();
          }, audioState.pauseSec * 1000 + 1600);
        }
        return;
      }

      if (audioState.revealMode === 'delayed') {
        revealTimerRef.current = window.setTimeout(() => {
          if (runTokenRef.current === token) setMeaningRevealed(true);
        }, 1200);
      }

      const started = speakEnglish(fullSpeech, {
        accent: audioState.accent,
        rate: audioState.rate,
        onEnd: () => {
          if (runTokenRef.current !== token) return;
          setMeaningRevealed(true);
          if (onFinished) {
            timerRef.current = window.setTimeout(() => {
              if (runTokenRef.current === token) onFinished();
            }, audioState.pauseSec * 1000);
          }
        },
      });

      if (!started && onFinished) {
        timerRef.current = window.setTimeout(() => {
          if (runTokenRef.current === token) {
            setMeaningRevealed(true);
            onFinished();
          }
        }, audioState.pauseSec * 1000);
      }
    },
    [
      activeItem,
      audioState.accent,
      audioState.includeExample,
      audioState.pauseSec,
      audioState.rate,
      audioState.revealMode,
      clearTimers,
      speechAvailable,
    ]
  );

  // Drive hands-free autoplay loop
  useEffect(() => {
    if (!playing || !activeItem) return;
    speakCurrentItem(() => {
      if (queue.length <= 1) {
        setPlaying(false);
        return;
      }
      setIndex((prev) => (prev + 1 < queue.length ? prev + 1 : 0));
    });
    return () => {
      clearTimers();
      stopEnglishSpeech();
    };
  }, [playing, safeIndex, activeItem, queue.length, speakCurrentItem, clearTimers]);

  const handleTogglePlay = useCallback(() => {
    if (!activeItem) return;
    if (playing) {
      stopPlayback();
    } else {
      setPlaying(true);
    }
  }, [activeItem, playing, stopPlayback]);

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      if (queue.length === 0) return;
      clearTimers();
      stopEnglishSpeech();
      setIndex((prev) => {
        const next = prev + delta;
        if (next < 0) return queue.length - 1;
        if (next >= queue.length) return 0;
        return next;
      });
    },
    [clearTimers, queue.length]
  );

  const handleReplay = useCallback(() => {
    if (!activeItem) return;
    if (playing) {
      speakCurrentItem(() => {
        if (queue.length <= 1) {
          setPlaying(false);
          return;
        }
        setIndex((prev) => (prev + 1 < queue.length ? prev + 1 : 0));
      });
    } else {
      speakCurrentItem();
    }
  }, [activeItem, playing, queue.length, speakCurrentItem]);

  const handleToggleMastered = useCallback(() => {
    if (!activeItem) return;
    const next = toggleAudioMastered(audioState, activeItem.id);
    persist(next);
  }, [activeItem, audioState, persist]);

  const handleChangeDeck = (nextDeck: AudioDeckId) => {
    stopPlayback();
    setDeck(nextDeck);
    setQueueSnapshotMastered(audioState.masteredIds);
    setIndex(0);
    persist({ ...audioState, lastDeck: nextDeck });
  };

  const handleToggleShuffle = () => {
    clearTimers();
    stopEnglishSpeech();
    if (!shuffleEnabled) {
      setShuffleSeed((s) => s + 1);
    }
    setQueueSnapshotMastered(audioState.masteredIds);
    setShuffleEnabled((v) => !v);
    setIndex(0);
  };

  const handleToggleUnmasteredOnly = () => {
    stopPlayback();
    setQueueSnapshotMastered(audioState.masteredIds);
    setUnmasteredOnly((v) => !v);
    setIndex(0);
  };

  const handleAccentChange = (accent: AudioAccent) => persist({ ...audioState, accent });
  const handleRateChange = (rate: AudioRate) => persist({ ...audioState, rate });
  const handlePauseChange = (pauseSec: AudioPauseSec) => persist({ ...audioState, pauseSec });
  const handleIncludeExampleToggle = () =>
    persist({ ...audioState, includeExample: !audioState.includeExample });
  const handleRevealModeChange = (revealMode: AudioRevealMode) =>
    persist({ ...audioState, revealMode });

  // Keyboard shortcuts for quick hands-free or desktop review
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStep(fa ? -1 : 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStep(fa ? 1 : -1);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleReplay();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        handleToggleMastered();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fa, handleReplay, handleStep, handleToggleMastered, handleTogglePlay]);

  const progressPct = queue.length > 0 ? ((safeIndex + 1) / queue.length) * 100 : 0;

  return (
    <div className="space-y-5" data-testid="audio-flash-panel">
      {storageError && (
        <p
          role="alert"
          className="rounded-xl border border-[#F5D08A] bg-[#FEF9EC] px-4 py-2.5 text-sm font-semibold text-[#7A3F06] dark:border-[#5C441B] dark:bg-[#31240E] dark:text-[#FDE68A]"
        >
          {t('ذخیره محلی وضعیت مرور صوتی انجام نشد.', 'Local Audio Flash progress could not be saved.')}
        </p>
      )}

      {/* Header & Deck Overview */}
      <section className="rounded-3xl border border-[#D5E3EE] bg-white p-5 shadow-sm dark:border-[#244766] dark:bg-[#102B42] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#0066D6] dark:text-[#64B5FF]">
              <Headphones size={14} />
              <span>{t('گوش‌دادن پشت‌سرهم · بدون نیاز به مطالعهٔ طولانی', 'Hands-free playback · Zero long reading')}</span>
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#102B42] dark:text-[#F1F6FB] sm:text-2xl">
              {t('مرور صوتی', 'Audio Flash Queue')}
            </h2>
          </div>
          <p className="text-xs font-semibold tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
            {t(
              `مسلط‌شده در این بسته: ${num(activeDeckStats.mastered)} از ${num(activeDeckStats.total)}`,
              `Mastered in deck: ${activeDeckStats.mastered} of ${activeDeckStats.total}`
            )}
          </p>
        </div>

        {/* Deck Selector */}
        <div
          className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
          role="radiogroup"
          aria-label={t('انتخاب بسته صوتی', 'Select audio deck')}
        >
          {AUDIO_DECKS.map((meta) => {
            const stats = deckStatsMap[meta.id];
            const active = deck === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                role="radio"
                aria-checked={active}
                data-testid={`audio-deck-${meta.id}`}
                onClick={() => handleChangeDeck(meta.id)}
                className={`flex min-h-[68px] flex-col items-start justify-between rounded-2xl border p-3 text-start transition-colors ${
                  active
                    ? 'border-[#0066D6] bg-[#EDF5FD] text-[#0055B3] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#E6F1FC]'
                    : 'border-[#DCE8F2] bg-[#F8FAFC] text-[#102B42] hover:border-[#9EC2E6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#DCE8F2] dark:hover:border-[#4A7AA3]'
                }`}
              >
                <span className="text-xs font-extrabold leading-5">
                  {fa ? meta.labelFa : meta.labelEn}
                </span>
                <span className="mt-1 text-[11px] font-semibold tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                  {num(stats.total)} {t('کارت', 'items')}
                  {stats.mastered > 0 ? ` · ${num(stats.mastered)} ✓` : ''}
                </span>
              </button>
            );
          })}
        </div>

        {!speechAvailable && (
          <p className="mt-4 rounded-xl border border-[#DCE8F2] bg-[#F4F8FB] px-3.5 py-2 text-xs font-semibold text-[#47647A] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#A4C6E0]">
            {t(
              'پخش صوتی مرورگر در این دستگاه در دسترس نیست؛ حالت پخش خودکار با تایمر نمایشی فعال است.',
              'Browser speech synthesis is unavailable on this device; timed visual auto-advance remains active.'
            )}
          </p>
        )}
      </section>

      {/* Main Player Card */}
      <section className="overflow-hidden rounded-3xl border border-[#D5E3EE] bg-white shadow-sm dark:border-[#244766] dark:bg-[#102B42]">
        {/* Hairline Progress Bar */}
        <div className="h-1 w-full bg-[#E5EFF6] dark:bg-[#1B3A54]">
          <div
            className={`h-full bg-[#0066D6] transition-transform duration-300 dark:bg-[#64B5FF] ${
              fa ? 'origin-right' : 'origin-left'
            }`}
            style={{ transform: `scaleX(${Math.max(0, Math.min(1, progressPct / 100))})` }}
          />
        </div>

        {activeItem ? (
          <div className="p-6 sm:p-8">
            {/* Quiet Unboxed Metadata Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-bold text-[#516B7E] tabular-nums dark:text-[#9AC0DC]">
                {fa ? activeItem.categoryFa : activeItem.categoryEn}
                {' · '}
                {num(safeIndex + 1)} / {num(queue.length)}
                {activeItem.yearTag ? ` · ${num(activeItem.yearTag)}` : ''}
              </p>

              <button
                type="button"
                data-testid="audio-toggle-mastered"
                onClick={handleToggleMastered}
                aria-pressed={isMastered}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                  isMastered
                    ? 'border-[#168757] bg-[#EAF7F0] text-[#0F633F] dark:border-[#34B47B] dark:bg-[#123626] dark:text-[#8EE0B9]'
                    : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#355066] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#C5DCF0]'
                }`}
              >
                <Check size={14} />
                <span>{isMastered ? t('بلدم (ثبت‌شده)', 'Mastered') : t('علامت‌گذاری: بلدم', 'Mark mastered')}</span>
              </button>
            </div>

            {/* Spoken English Term Stage */}
            <div className="mt-6 rounded-2xl border border-[#E5EFF6] bg-[#F7FAFD] px-5 py-7 text-center dark:border-[#244766] dark:bg-[#0C2133] sm:px-8">
              <div dir="ltr" className="space-y-1.5">
                <p
                  data-testid="audio-active-term"
                  className="text-2xl font-extrabold tracking-tight text-[#102B42] dark:text-[#F1F6FB] sm:text-4xl"
                >
                  {activeItem.termEn}
                </p>
                {activeItem.ipaEn && (
                  <p className="text-sm font-medium text-[#516B7E] dark:text-[#8FB4D0]">
                    {activeItem.ipaEn}
                  </p>
                )}
              </div>

              {activeItem.formulaLatex && (
                <div
                  dir="ltr"
                  className="mt-4 inline-block rounded-xl bg-white px-4 py-2 text-base text-[#102B42] shadow-xs dark:bg-[#13324B] dark:text-[#E6EDF3]"
                >
                  <RichMathText text={`$${activeItem.formulaLatex}$`} />
                </div>
              )}

              {/* Meaning / Active Recall Reveal */}
              <div className="mt-6 border-t border-[#DCE8F2] pt-5 dark:border-[#244766]">
                {meaningRevealed ? (
                  <div className="space-y-2">
                    <p
                      data-testid="audio-active-meaning"
                      className="text-lg font-extrabold text-[#0055B3] dark:text-[#7CC4FF] sm:text-xl"
                    >
                      {activeItem.meaningFa}
                    </p>
                    <p className="mx-auto max-w-2xl text-sm leading-7 text-[#355066] dark:text-[#B9D3E8]">
                      {activeItem.hintFa}
                    </p>
                    {activeItem.exampleEn && (
                      <p
                        dir="ltr"
                        className="mx-auto mt-3 max-w-2xl rounded-xl bg-white px-4 py-2.5 text-sm font-medium leading-6 text-[#1E3B54] dark:bg-[#13324B] dark:text-[#D5E6F5]"
                      >
                        {activeItem.exampleEn}
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMeaningRevealed(true)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D5E3EE] bg-white px-4 text-sm font-bold text-[#0066D6] transition-colors hover:bg-[#EDF5FD] dark:border-[#2B5375] dark:bg-[#13324B] dark:text-[#7CC4FF]"
                  >
                    <Eye size={16} />
                    <span>{t('نمایش معنی و توضیح', 'Reveal meaning')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Transport Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                aria-label={t('کارت قبلی', 'Previous item')}
                onClick={() => handleStep(-1)}
                className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3]"
              >
                {fa ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
              </button>

              <button
                type="button"
                data-testid="audio-play-toggle"
                onClick={handleTogglePlay}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0066D6] px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#0055B3] whitespace-nowrap shrink-0"
              >
                {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
                <span>{playing ? t('توقف پخش', 'Pause') : t('پخش خودکار', 'Auto play')}</span>
              </button>

              <button
                type="button"
                aria-label={t('کارت بعدی', 'Next item')}
                onClick={() => handleStep(1)}
                className="inline-flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3]"
              >
                {fa ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
              </button>

              <button
                type="button"
                aria-label={t('تکرار تلفظ', 'Replay pronunciation')}
                onClick={handleReplay}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-4 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] whitespace-nowrap shrink-0"
              >
                <Volume2 size={16} />
                <span>{t('تکرار', 'Replay')}</span>
              </button>

              <button
                type="button"
                aria-pressed={shuffleEnabled}
                onClick={handleToggleShuffle}
                className={`inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  shuffleEnabled
                    ? 'border-[#0066D6] bg-[#EDF5FD] text-[#0055B3] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                    : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#355066] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#C5DCF0]'
                }`}
              >
                <Shuffle size={15} />
                <span>{t('درهم‌ریزی', 'Shuffle')}</span>
              </button>

              <button
                type="button"
                aria-pressed={unmasteredOnly}
                data-testid="audio-unmastered-filter"
                onClick={handleToggleUnmasteredOnly}
                className={`inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  unmasteredOnly
                    ? 'border-[#0066D6] bg-[#EDF5FD] text-[#0055B3] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                    : 'border-[#D5E3EE] bg-[#F8FAFC] text-[#355066] hover:border-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#C5DCF0]'
                }`}
              >
                <span>{t('فقط بلدنشده‌ها', 'Unmastered only')}</span>
              </button>
            </div>

            {/* Playback Preferences Row */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-[#E5EFF6] pt-5 text-xs dark:border-[#244766]">
              {/* Accent */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#516B7E] dark:text-[#9AC0DC]">
                  {t('لهجه:', 'Accent:')}
                </span>
                <div className="inline-flex rounded-lg bg-[#F2F6FA] p-0.5 dark:bg-[#0E2438]">
                  {(['en-US', 'en-GB'] as const).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => handleAccentChange(acc)}
                      className={`min-h-[34px] rounded-md px-2.5 font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                        audioState.accent === acc
                          ? 'bg-white text-[#0066D6] shadow-xs dark:bg-[#173B59] dark:text-[#9ACFFF]'
                          : 'text-[#47647A] dark:text-[#A4C6E0]'
                      }`}
                    >
                      {acc === 'en-US' ? 'US' : 'UK'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Speed */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#516B7E] dark:text-[#9AC0DC]">
                  {t('سرعت:', 'Speed:')}
                </span>
                <div className="inline-flex rounded-lg bg-[#F2F6FA] p-0.5 dark:bg-[#0E2438]">
                  {RATES.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => handleRateChange(rate)}
                      className={`min-h-[34px] rounded-md px-2.5 font-extrabold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                        audioState.rate === rate
                          ? 'bg-white text-[#0066D6] shadow-xs dark:bg-[#173B59] dark:text-[#9ACFFF]'
                          : 'text-[#47647A] dark:text-[#A4C6E0]'
                      }`}
                    >
                      {num(rate)}×
                    </button>
                  ))}
                </div>
              </div>

              {/* Pause between cards */}
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#516B7E] dark:text-[#9AC0DC]">
                  {t('مکث:', 'Pause:')}
                </span>
                <div className="inline-flex rounded-lg bg-[#F2F6FA] p-0.5 dark:bg-[#0E2438]">
                  {PAUSES.map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => handlePauseChange(sec)}
                      className={`min-h-[34px] rounded-md px-2.5 font-extrabold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                        audioState.pauseSec === sec
                          ? 'bg-white text-[#0066D6] shadow-xs dark:bg-[#173B59] dark:text-[#9ACFFF]'
                          : 'text-[#47647A] dark:text-[#A4C6E0]'
                      }`}
                    >
                      {num(sec)}{t('ث', 's')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Read Example */}
              <button
                type="button"
                aria-pressed={audioState.includeExample}
                onClick={handleIncludeExampleToggle}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 font-bold transition-colors whitespace-nowrap shrink-0 ${
                  audioState.includeExample
                    ? 'border-[#0066D6] bg-[#EDF5FD] text-[#0055B3] dark:border-[#64B5FF] dark:bg-[#173B59] dark:text-[#9ACFFF]'
                    : 'border-[#D5E3EE] text-[#47647A] dark:border-[#244766] dark:text-[#A4C6E0]'
                }`}
              >
                <span>{t('خواندن مثال', 'Read example')}</span>
              </button>

              {/* Reveal Mode */}
              <button
                type="button"
                onClick={() =>
                  handleRevealModeChange(audioState.revealMode === 'always' ? 'delayed' : 'always')
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D5E3EE] px-3 font-bold text-[#355066] transition-colors hover:border-[#0066D6] dark:border-[#244766] dark:text-[#C5DCF0] whitespace-nowrap shrink-0"
              >
                {audioState.revealMode === 'always' ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>
                  {audioState.revealMode === 'always'
                    ? t('معنی همیشه نمایان', 'Meaning visible')
                    : t('نمایش با تأخیر (بازیابی فعال)', 'Delayed reveal')}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center">
            <p className="text-base font-extrabold text-[#102B42] dark:text-[#F1F6FB]">
              {t('همهٔ کارت‌های این بسته را بلد شده‌اید.', 'You have mastered every item in this deck.')}
            </p>
            <button
              type="button"
              onClick={() => {
                setUnmasteredOnly(false);
                setIndex(0);
              }}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#0066D6] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0055B3]"
            >
              {t('نمایش دوبارهٔ همهٔ کارت‌ها', 'Show all cards again')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
