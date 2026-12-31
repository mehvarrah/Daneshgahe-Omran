import { useJourneyOwner } from './useJourneyOwner';
import { shouldIgnoreShortcut } from '../../lib/ui/keyboard_shortcut';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Flag, Play, RotateCcw, Timer, X } from 'lucide-react';
import { PracticeChoices, PracticePrompt, PracticeReview, PracticeSources, PracticeSubject, ScoreDial, choiceKey, type PracticeFilterProps } from './PracticeParts';
import type { Goal } from '../../data/journey';
import { formatCountdown, toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import type { PracticeCard, PracticeState } from '../../lib/journey/practice_studio';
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

interface SpeedRoundPanelProps extends PracticeFilterProps {
  goal: Goal;
  state: PracticeState;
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
    const spent = Math.max(0, (Math.min(Date.now(), deadlineAtRef.current) - cardEnteredAtRef.current) / 1000);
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
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [flushCurrentCardTime, negativeMarking, onSyncResults, owner, presetId, source, subject]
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

  const plannedCount = Math.min(activePreset.count, eligibleCount);
  const durationFor = (count: number) => count ? Math.max(60, Math.round(
    (count / activePreset.count) * activePreset.minutes * 60
  )) : 0;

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

    const proportionalSec = durationFor(built.length);
    limitSecRef.current = proportionalSec;
    deadlineAtRef.current = roundStartedAtRef.current + proportionalSec * 1000;
    setAnswers({});
    setRiskyFlags({});
    setIndex(0);
    setReport(null);
    setRemainingSec(proportionalSec);
    setCards(built);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const exitToSetup = () => {
    setCards(null);
    setReport(null);
    setAnswers({});
    setRiskyFlags({});
    setIndex(0);
  };

  const jumpTo = useCallback(
    (nextIdx: number) => {
      if (!cards || nextIdx < 0 || nextIdx >= cards.length) return;
      flushCurrentCardTime(cards[index]);
      setIndex(nextIdx);
      window.scrollTo({top: 0, behavior: 'instant'});
    },
    [cards, flushCurrentCardTime, index]
  );

  const selectChoice = useCallback(
    (card: PracticeCard, choiceIdx: number) => {
      if (Date.now() >= deadlineAtRef.current || finishedRef.current) return;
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

      const optIdx = choiceKey(e.key);
      if (optIdx >= 0) {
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

  if (cards && report) {
    const score = report.negativeMarkingUsed ? report.sanjeshPercent : report.rawPercent;
    return <div className="qs-session qs-stack" data-testid="speed-round-report">
      <section className="quick-panel">
        <div className="qs-score">
          <ScoreDial fa={fa} value={score} label={report.negativeMarkingUsed ? t('با منفی','Adjusted') : t('دقت','Accuracy')}/>
          <div><h1>{t('کارنامهٔ سرعتی','Sprint results')}</h1>
            <span>{formatCountdown(report.totalElapsedSeconds,fa)} · {t(`میانگین ${num(report.avgSecondsPerAnswered)} ثانیه`, `${report.avgSecondsPerAnswered}s per answer`)}</span>
          </div>
        </div>
        <div className="qs-pad qs-stack">
          <div className="qs-counts">
            <span data-result="correct">{num(report.correct)} {t('درست','correct')}</span>
            <span data-result="wrong">{num(report.wrong)} {t('غلط','wrong')}</span>
            <span>{num(report.blank)} {t('سفید','blank')}</span>
          </div>
          {report.negativeMarkingUsed && <div className="qs-note">
            {t(`درصد خام ${num(report.rawPercent)}٪ بود. نمرهٔ منفی ${num(report.negativePenaltyPoints)} واحد از آن کم کرد.`,
              `Raw score ${report.rawPercent}%. Negative marking cost ${report.negativePenaltyPoints} points.`)}
            {report.riskyWrongCount + report.riskyCorrectCount > 0 && <p>
              {t(`شک‌دارها شامل ${num(report.riskyCorrectCount)} درست و ${num(report.riskyWrongCount)} غلط بود. اگر آن‌ها را سفید می‌گذاشتی، درصدت ${num(report.ifRiskySkippedPercent)}٪ می‌شد.`,
                `Flagged answers included ${report.riskyCorrectCount} correct and ${report.riskyWrongCount} wrong. Leaving them blank would score ${report.ifRiskySkippedPercent}%.`)}
            </p>}
          </div>}
          <div className="qs-actions">
            <button type="button" className="qs-primary" disabled={!eligibleCount} onClick={startRound}><RotateCcw size={17}/>{t('دور بعدی','Next sprint')}</button>
            {report.wrong > 0 && <button type="button" className="qs-btn" onClick={onOpenMistakeBox}>{t('تمرین غلط‌ها','Retry misses')}</button>}
            <button type="button" className="qs-btn" onClick={exitToSetup}>{t('تنظیمات','Setup')}</button>
          </div>
        </div>
      </section>
      <PracticeReview fa={fa} items={report.items}/>
    </div>;
  }

  if (cards && activeCard) {
    const answered = Object.values(answers).filter(v => v !== undefined).length;
    const finish = () => finishRound(cards, answers, riskyFlags, index);
    const flagged = Boolean(riskyFlags[activeCard.id]);
    return <section className="qs-session qs-stack" data-testid="speed-round-active">
      <div className="qs-box qs-stack">
        <div className="qs-line">
          <button type="button" className="qs-btn" onClick={exitToSetup} aria-label={t('خروج','Exit')}><X size={18}/></button>
          <strong className="qs-clock" data-urgent={remainingSec <= 60} dir="ltr"><Timer size={19}/>{formatCountdown(remainingSec,fa)}</strong>
          <button type="button" className="qs-primary" data-testid="speed-round-finish" onClick={finish}>
            {t('پایان','Finish')} <bdi dir="ltr">{num(answered)}/{num(cards.length)}</bdi>
          </button>
        </div>
        <div className="qs-track"><i style={{width:100*remainingSec/limitSecRef.current+'%'}}/></div>
        <div className="qs-map" role="group" aria-label={t('انتخاب سؤال','Pick question')}>
          {cards.map((card, idx) => <button type="button" key={card.id} aria-current={index === idx ? 'step' : undefined}
            data-done={answers[card.id] !== undefined} onClick={() => jumpTo(idx)}>
            {num(idx+1)}{riskyFlags[card.id] && <Flag size={13} fill="currentColor" aria-label={t('شک‌دار','Flagged')}/>}
          </button>)}
        </div>
      </div>
      <article className="qs-box qs-stack" key={activeCard.id}>
        <div className="qs-line">
          <strong>{t(`سؤال ${num(index+1)} از ${num(cards.length)}`,`Question ${index+1} of ${cards.length}`)}</strong>
          <button type="button" className="qs-btn" aria-pressed={flagged} onClick={() => toggleRisky(activeCard.id)}>
            <Flag size={16} fill={flagged ? 'currentColor' : 'none'}/>{t('شک‌دار','Flag')}
          </button>
        </div>
        <PracticePrompt card={activeCard} fa={fa}/>
        <PracticeChoices card={activeCard} selected={answers[activeCard.id]} reveal={false}
          onSelect={idx => selectChoice(activeCard,idx)} prefix="sr" fa={fa}/>
        <div className="qs-actions">
          <button type="button" className="qs-btn" disabled={index === 0} onClick={() => jumpTo(index-1)}><PrevIcon size={17}/>{t('قبلی','Previous')}</button>
          <button type="button" className="qs-primary" onClick={index+1 === cards.length ? finish : () => jumpTo(index+1)}>
            {index+1 === cards.length ? t('پایان و کارنامه','Finish & score') : t('بعدی','Next')}<NextIcon size={17}/>
          </button>
        </div>
      </article>
    </section>;
  }

  return <div className="qs-stack" data-testid="speed-round-setup">
    <div className="qs-duo">
      <section className="quick-panel">
        <div className="qs-speed">
          <div className="qs-watch" dir="ltr">
            <svg viewBox="0 0 160 160" aria-hidden="true">
              <circle cx="80" cy="80" r="73" pathLength="60" strokeDasharray=".22 .78" strokeWidth="8" stroke="#a8cbff"/>
              <circle cx="80" cy="80" r="61" stroke="#3d649a" strokeWidth="5"/>
              <circle cx="80" cy="80" r="61" pathLength="15" strokeDasharray={plannedCount+' 15'} transform="rotate(-90 80 80)" stroke="#ffc972" strokeLinecap="round" strokeWidth="6"/>
            </svg>
            <b>{formatCountdown(durationFor(plannedCount),fa)}</b>
          </div>
          <div>
            <h1>{t('تمرین سرعتی','Speed round')}</h1>
            <span>{num(eligibleCount)} {t('سؤال در دسترس','available questions')}</span>
            {bestScore !== null && <span>{t('رکورد','Best')} <bdi dir="ltr">{num(bestScore)}%</bdi></span>}
          </div>
        </div>
        <div className="qs-pad qs-stack">
          <div className="qs-presets" role="group" aria-label={t('اندازهٔ دور','Round size')}>
            {SPEED_ROUND_PRESETS.map(p => <button type="button" key={p.id} aria-pressed={presetId === p.id} onClick={() => setPresetId(p.id)}>
              <strong>{num(p.count)} {t('سؤال','Qs')}</strong><span>{num(p.minutes)} {t('دقیقه','min')}</span>
            </button>)}
          </div>
          <button type="button" className="qs-primary" onClick={startRound} disabled={!plannedCount} data-testid="speed-round-start">
            <Play size={16} fill="currentColor"/>{t(`شروع با ${num(plannedCount)} سؤال`,`Start ${plannedCount} questions`)}
          </button>
        </div>
      </section>
      <section className="qs-box qs-stack">
        <h2>{t('تنظیمات دور','Round settings')}</h2>
        <PracticeSources fa={fa} source={source} onChangeSource={onChangeSource}/>
        <PracticeSubject fa={fa} subject={subject} onChangeSubject={onChangeSubject}/>
        <button type="button" className="qs-toggle" aria-pressed={negativeMarking} onClick={() => setNegativeMarking(v => !v)}>{t('نمرهٔ منفی ۳ به ۱','3 to 1 negative marking')}</button>
        <button type="button" className="qs-toggle" aria-pressed={mistakesOnly} onClick={() => setMistakesOnly(v => !v)}>{t('فقط اشتباهات','Misses only')} ({num(mistakesPoolCount)})</button>
        {!eligibleCount && <div className="qs-note">
          <p>{t('با این فیلتر سؤال تستی پیدا نشد.','No multiple-choice questions match these filters.')}</p>
          <button type="button" className="qs-btn" onClick={() => {setMistakesOnly(false);onChangeSource('all');onChangeSubject('all');}}>{t('همهٔ سؤال‌ها','All questions')}</button>
        </div>}
      </section>
    </div>
    {history.length > 0 && <section className="qs-box qs-stack">
      <h2>{t('دورهای اخیر','Recent rounds')}</h2>
      {history.slice(0,6).map(item => {
        const score = item.negativeMarkingUsed ? item.sanjeshPercent : item.rawPercent;
        return <div className="qs-history" key={item.id}>
          <div><strong>{num(item.total)} {t('سؤال','Qs')}</strong><small>{item.negativeMarkingUsed ? t('با منفی','Adjusted') : t('خام','Raw')}</small></div>
          <div className="qs-track"><i style={{width:Math.abs(score)+'%',background:score < 0 ? 'var(--qs-red)' : undefined}}/></div>
          <span dir="ltr">{formatCountdown(item.elapsedSeconds,fa)}</span><strong dir="ltr">{num(score)}%</strong>
        </div>;
      })}
    </section>}
  </div>;
};
