import { GameHeader, CardSource } from './GameHeader';
import { ignoreGameKey } from './game_keys';
import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { FormulaMemoryState, MemoryArcadeProgress } from '../../contracts/konkoor_reverse';
import {
  selectPrioritizedDeck,
  type MemoryGameCard,
} from '../../lib/konkoor_reverse/memory_games_engine';
import { toPersianDigits } from '../../lib/konkoor_reverse/scoring';
import { playGameSfx, speakEnglishTerm } from './game_audio';
import { MathExpr, RichText } from './RichText';

type SpeedPreset = 'fast' | 'normal' | 'calm';

const SPEED_CONFIG: Record<
  SpeedPreset,
  { labelFa: string; askMs: number; answerMs: number }
> = {
  fast: { labelFa: 'تند (۲٫۵ث)', askMs: 2500, answerMs: 3500 },
  normal: { labelFa: 'متعادل (۴ث)', askMs: 4000, answerMs: 5200 },
  calm: { labelFa: 'آرام (۶ث)', askMs: 6000, answerMs: 7000 },
};

interface CouchAutoFeedStageProps {
  deck: readonly MemoryGameCard[];
  domainLabelFa: string;
  itemMastery: MemoryArcadeProgress['itemMastery'];
  formulaProgress?: Record<string, FormulaMemoryState>;
  muted: boolean;
  onToggleMute: () => void;
  onRecordAnswer: (card: MemoryGameCard, ok: boolean, combo: number) => number;
  onBack: () => void;
}

export function CouchAutoFeedStage({
  deck,
  domainLabelFa,
  itemMastery,
  formulaProgress,
  muted,
  onToggleMute,
  onRecordAnswer,
  onBack,
}: CouchAutoFeedStageProps) {
  const [cards] = useState<MemoryGameCard[]>(() =>
    selectPrioritizedDeck(deck, itemMastery, formulaProgress, Math.min(25, deck.length))
  );
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<'ask' | 'reveal'>('ask');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<SpeedPreset>('normal');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [masteredSession, setMasteredSession] = useState<Record<string, 'known' | 'again'>>({});

  const current = cards[index];
  const cfg = SPEED_CONFIG[speed];
  const phaseDuration = phase === 'ask' ? cfg.askMs : cfg.answerMs;

  const advanceNext = useCallback(() => {
    setIndex((prev) => (prev + 1) % cards.length);
    setPhase('ask');
    setElapsedMs(0);
  }, [cards.length]);

  const goPrev = useCallback(() => {
    setIndex((prev) => (prev - 1 + cards.length) % cards.length);
    setPhase('ask');
    setElapsedMs(0);
  }, [cards.length]);

  const revealNow = useCallback(() => {
    setPhase('reveal');
    setElapsedMs(0);
    playGameSfx('flip', muted);
  }, [muted]);

  // Speak English pronunciation softly when a new English card appears (if unmuted)
  useEffect(() => {
    if (!current || muted || !current.speechText || phase !== 'ask') return;
    speakEnglishTerm(current.speechText, muted);
  }, [current, muted, phase]);

  // Smooth auto-play timer loop (pauses cleanly when user taps Pause)
  useEffect(() => {
    if (!playing || !current) return;
    const tickMs = 80;
    const id = window.setInterval(() => setElapsedMs(prev => prev + tickMs), tickMs);
    return () => window.clearInterval(id);
  }, [playing, current, phase]);

  useEffect(() => {
    if (!playing || !current || elapsedMs < phaseDuration) return;
    if (phase === 'ask') revealNow();
    else advanceNext();
  }, [playing, current, elapsedMs, phaseDuration, phase, revealNow, advanceNext]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ignoreGameKey(e)) return;
      if (e.key === 'Escape') {
        onBack();
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === 'Enter' || e.key === 'ArrowLeft') {
        e.preventDefault();
        if (phase === 'ask') revealNow();
        else advanceNext();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advanceNext, goPrev, onBack, phase, revealNow]);

  if (!current) return null;

  const phasePct = Math.min(100, Math.round((elapsedMs / phaseDuration) * 100));
  const rated = masteredSession[current.id];

  const handleMark = (ok: boolean) => {
    onRecordAnswer(current, ok, ok ? 2 : 0);
    playGameSfx(ok ? 'correct' : 'wrong', muted);
    setMasteredSession((prev) => ({ ...prev, [current.id]: ok ? 'known' : 'again' }));
    advanceNext();
  };

  return (
    <div className="mg-stage mg-couch-stage" data-testid="memory-stage-couch">
      <GameHeader title="پخش خودکار" label={`${domainLabelFa} · ${toPersianDigits(index + 1)} از ${toPersianDigits(cards.length)}`}
        progress={phasePct} muted={muted} onToggleMute={onToggleMute} onBack={onBack}>
        <span>{phase === 'ask' ? 'زمان فکر' : 'پاسخ'}</span>
      </GameHeader>
      <div className="mg-couch-speed" role="group" aria-label="سرعت پخش خودکار">
        {(['fast', 'normal', 'calm'] as const).map((sp) => (
          <button
            key={sp}
            type="button"
            className="mg-couch-speed-btn"
            aria-pressed={speed === sp}
            onClick={() => {
              setSpeed(sp);
              setElapsedMs(0);
            }}
          >
            {SPEED_CONFIG[sp].labelFa}
          </button>
        ))}
      </div>

      {/* Main Hands-Free Card */}
      <article className="mg-couch-card" data-phase={phase}>
        <CardSource card={current}/>
        <div
          className="mg-couch-front"
          dir={current.kind === 'english' ? 'ltr' : 'rtl'}
        >
          <RichText text={current.frontTitle} />
        </div>

        {current.latex && (
          <div className="mg-prompt-latex" dir="ltr">
            <MathExpr expr={current.latex} display />
          </div>
        )}

        {phase === 'ask' ? (
          <div className="mg-couch-waiting">
            <Sparkles size={16} />
            <span>
              {playing
                ? 'بدون لمس گوشی، جواب تا چند ثانیهٔ دیگر خودکار ظاهر می‌شود...'
                : 'پخش متوقف است — برای دیدن پاسخ دکمهٔ پایین را بزن.'}
            </span>
          </div>
        ) : (
          <div className="mg-couch-reveal" data-testid="couch-answer-reveal">
            <div className="mg-couch-answer">
              <RichText text={current.matchRightText} />
            </div>
            <div className="mg-feedback-grid">
              <div className="mg-feedback-box">
                <strong>ترفند حفظ بی‌قلم</strong>
                <div>
                  <RichText text={current.memoryHookFa} />
                </div>
              </div>
              <div className="mg-feedback-box">
                <strong>تلهٔ طراح سنجش</strong>
                <div>
                  <RichText text={current.trapFa} />
                </div>
              </div>
            </div>
          </div>
        )}
      </article>

      {/* Lazy One-Thumb Control Bar */}
      <div className="mg-couch-controls">
        <button
          type="button"
          className="mg-couch-nav-btn"
          onClick={goPrev}
          aria-label="کارت قبلی"
        >
          <ChevronRight size={20} />
          قبلی
        </button>

        <button
          type="button"
          className="mg-couch-play-btn"
          onClick={() => setPlaying((p) => !p)}
          data-playing={playing}
          data-testid="couch-toggle-play"
        >
          {playing ? <Pause size={19} /> : <Play size={19} />}
          {playing ? 'توقف' : 'ادامه'}
        </button>

        {phase === 'ask' ? (
          <button
            type="button"
            className="mg-couch-nav-btn"
            onClick={revealNow}
            data-testid="couch-reveal-btn"
          >
            <Eye size={18} />
            پاسخ
          </button>
        ) : (
          <button
            type="button"
            className="mg-couch-nav-btn"
            onClick={advanceNext}
            data-testid="couch-next-btn"
          >
            بعدی
            <ChevronLeft size={20} />
          </button>
        )}
      </div>

      {/* Optional Lazy Mastery Thumb Buttons */}
      <div className="mg-couch-rate-row">
        <button
          type="button"
          className="mg-couch-rate-btn"
          data-tone="known"
          aria-pressed={rated === 'known'}
          onClick={() => handleMark(true)}
          data-testid="couch-mark-known"
        >
          <Check size={17} />
          بلدم
        </button>
        <button
          type="button"
          className="mg-couch-rate-btn"
          data-tone="again"
          aria-pressed={rated === 'again'}
          onClick={() => handleMark(false)}
          data-testid="couch-mark-again"
        >
          <RotateCcw size={16} />
          مرور دوباره
        </button>
      </div>
    </div>
  );
}
