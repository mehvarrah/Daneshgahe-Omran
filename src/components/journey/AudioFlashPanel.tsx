import { useJourneyOwner } from './useJourneyOwner';
import { shouldIgnoreShortcut } from '../../lib/ui/keyboard_shortcut';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Headphones,
  SlidersHorizontal,
  Star,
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
import { RichMathText } from '../lesson/TextbookMath';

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
  }, [owner]);

  const deckStatsMap = useMemo(() => {
    const map = {} as Record<AudioDeckId, { total: number; mastered: number; remaining: number }>;
    for (const meta of AUDIO_DECKS) {
      map[meta.id] = computeAudioDeckStats(audioState, meta.id);
    }
    return map;
  }, [audioState]);

  const activeDeckStats = deckStatsMap[deck];
  const meta = AUDIO_DECKS.find(item => item.id === deck)!;
  const [speechFailed, setSpeechFailed] = useState(false);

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

      const speechEnded = (failed: boolean) => {
        if (runTokenRef.current !== token) return;
        setSpeechFailed(failed);
        setMeaningRevealed(true);
        if (onFinished) {
          timerRef.current = window.setTimeout(() => {
            if (runTokenRef.current === token) onFinished();
          }, audioState.pauseSec * 1000);
        }
      };
      const started = speakEnglish(fullSpeech, {
        accent: audioState.accent,
        rate: audioState.rate,
        onEnd: () => speechEnded(false),
        onError: () => speechEnded(true),
      });
      if (!started) speechEnded(true);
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

  const seek = useCallback((target: number) => {
    if (!queue.length || target === safeIndex) return;
    runTokenRef.current += 1;
    clearTimers();
    stopEnglishSpeech();
    setIndex(target);
  }, [safeIndex, clearTimers, queue.length]);

  const handleStep = useCallback((delta: -1 | 1) => {
    if (queue.length) seek((safeIndex + delta + queue.length) % queue.length);
  }, [seek, safeIndex, queue.length]);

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
    stopPlayback();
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
      if (shouldIgnoreShortcut(e)) return;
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

  return <div className="qs-duo" data-testid="audio-flash-panel">
    <div className="qs-stack">
      <section className="quick-panel">
        <div className="qs-player" data-playing={playing}>
          <div className="qs-line">
            <h1><Headphones size={22}/>{t('مرور صوتی','Audio review')}</h1>
            {activeItem && <button className="qs-glass" type="button" aria-pressed={isMastered}
              onClick={handleToggleMastered} data-testid="audio-toggle-mastered">
              <Star size={17} fill={isMastered ? 'currentColor' : 'none'}/>{t('بلدم','Known')}
            </button>}
          </div>
          {activeItem && <>
            <span>{t(activeItem.categoryFa,activeItem.categoryEn)} {activeItem.yearTag && ' · '+num(activeItem.yearTag)}</span>
            <strong dir="ltr" lang="en" data-testid="audio-active-term">{activeItem.termEn}</strong>
            {activeItem.ipaEn && <span dir="ltr">{activeItem.ipaEn}</span>}
            {activeItem.formulaLatex && <div className="qs-formula" dir="ltr"><RichMathText text={'$'+activeItem.formulaLatex+'$'}/></div>}
            <div className="qs-wave" aria-hidden="true">
              {Array.from({length: 53},(_,i) => <i key={i} style={{
                height: 13 + 80 * Math.abs(Math.sin(i*.89)*Math.cos(i*.21)) + '%',
                animationDelay: -(i%11)*.13+'s',
              }}/>)}
            </div>
            <div className="qs-seek">
              <span>{num(safeIndex+1)}</span>
              <input aria-label={t('شمارهٔ کارت','Card number')} type="range" min={1} max={queue.length}
                value={safeIndex+1} onChange={e => seek(Number(e.target.value)-1)}/>
              <span>{num(queue.length)}</span>
            </div>
            <div className="qs-transport">
              <button type="button" className="qs-glass" aria-pressed={shuffleEnabled}
                aria-label={t('پخش تصادفی','Shuffle')} onClick={handleToggleShuffle}><Shuffle size={19}/></button>
              <button type="button" aria-label={t('کارت قبلی','Previous card')} onClick={() => handleStep(-1)}>
                {fa ? <ChevronRight/> : <ChevronLeft/>}
              </button>
              <button type="button" data-testid="audio-play-toggle" aria-pressed={playing}
                aria-label={playing ? t('مکث','Pause') : t('پخش','Play')} onClick={handleTogglePlay}>
                {playing ? <Pause fill="currentColor"/> : <Play fill="currentColor"/>}
              </button>
              <button type="button" aria-label={t('کارت بعدی','Next card')} onClick={() => handleStep(1)}>
                {fa ? <ChevronLeft/> : <ChevronRight/>}
              </button>
              <button type="button" className="qs-glass" aria-label={t('تلفظ دوباره','Replay')} onClick={handleReplay}><Volume2 size={20}/></button>
            </div>
          </>}
        </div>
        <div className="qs-meaning qs-stack" key={activeItem?.id}>
          {activeItem ? <>
            <button type="button" className="qs-btn" aria-expanded={meaningRevealed} onClick={() => setMeaningRevealed(v => !v)}>
              {meaningRevealed ? <EyeOff size={17}/> : <Eye size={17}/>}
              {meaningRevealed ? t('پنهان کردن معنی','Hide meaning') : t('نمایش معنی و مثال','Reveal meaning & example')}
            </button>
            {meaningRevealed && <div dir="rtl" lang="fa">
              <strong data-testid="audio-active-meaning">{activeItem.meaningFa}</strong>
              <p>{activeItem.hintFa}</p>
              {activeItem.exampleEn && <p dir="ltr" lang="en">{activeItem.exampleEn}</p>}
            </div>}
          </> : <>
            <strong>{t('همهٔ کارت‌های این بسته را بلدی.','You know all the cards in this deck.')}</strong>
            <button type="button" className="qs-btn" onClick={handleToggleUnmasteredOnly}>{t('نمایش همه','Show all')}</button>
          </>}
          {(!speechAvailable || speechFailed) && <p role="status">{t('صدای انگلیسی در دسترس نیست. مرور متنی ادامه دارد.','English voice unavailable. Text review is still available.')}</p>}
          {storageError && <p role="alert">{t('ذخیرهٔ مرور صوتی انجام نشد.','Could not save audio review.')}</p>}
        </div>
      </section>
      <details className="qs-box qs-settings">
        <summary><SlidersHorizontal size={19}/>{t('تنظیمات پخش','Playback')} <bdi dir="ltr">{audioState.accent.slice(-2)} · {audioState.rate}×</bdi></summary>
        <div className="qs-stack">
          <div className="qs-line">{t('لهجه','Accent')}
            <div className="qs-segment">{(['en-US','en-GB'] as const).map(acc =>
              <button type="button" key={acc} aria-pressed={audioState.accent === acc} onClick={() => handleAccentChange(acc)}>
                {acc === 'en-US' ? t('آمریکایی','US') : t('بریتانیایی','UK')}
              </button>)}</div>
          </div>
          <div className="qs-line">{t('سرعت','Speed')}
            <div className="qs-segment" dir="ltr">{RATES.map(rate =>
              <button type="button" key={rate} aria-pressed={audioState.rate === rate} onClick={() => handleRateChange(rate)}>{num(rate)}×</button>)}</div>
          </div>
          <div className="qs-line">{t('مکث بین کارت‌ها','Pause')}
            <div className="qs-segment">{PAUSES.map(sec =>
              <button key={sec} type="button" aria-pressed={audioState.pauseSec === sec} onClick={() => handlePauseChange(sec)}>{num(sec)} {t('ث','s')}</button>)}</div>
          </div>
          <button type="button" className="qs-toggle" aria-pressed={audioState.includeExample} onClick={handleIncludeExampleToggle}>{t('خواندن جملهٔ نمونه','Read the example')}</button>
          <button type="button" className="qs-toggle" aria-pressed={audioState.revealMode === 'delayed'}
            onClick={() => handleRevealModeChange(audioState.revealMode === 'always' ? 'delayed' : 'always')}>{t('نمایش معنی با تأخیر','Delay the meaning')}</button>
        </div>
      </details>
    </div>
    <section className="qs-box qs-stack">
      <div className="qs-line"><h2>{t('بسته‌های مرور','Review decks')}</h2>
        <span>{num(activeDeckStats.mastered)} {t('از','of')} {num(activeDeckStats.total)} {t('بلدم','known')}</span>
      </div>
      <div className="qs-decks">
        {AUDIO_DECKS.map(item => {
          const stats = deckStatsMap[item.id];
          return <button type="button" key={item.id} aria-pressed={item.id === deck} data-testid={`audio-deck-${item.id}`} onClick={() => handleChangeDeck(item.id)}>
            <strong>{t(item.labelFa,item.labelEn)}</strong>
            <span>{num(stats.total)} {t('کارت','cards')} {item.id === deck && <Check size={17}/>}</span>
            <span className="qs-track"><i style={{width:(100*stats.mastered/(stats.total || 1))+'%'}}/></span>
          </button>;
        })}
      </div>
      <p>{t(meta.descFa,meta.descEn)}</p>
      <button type="button" className="qs-toggle" data-testid="audio-unmastered-filter" aria-pressed={unmasteredOnly}
        onClick={handleToggleUnmasteredOnly}>{t('فقط کارت‌های نابلد','Only unmastered cards')}</button>
    </section>
  </div>;
};
