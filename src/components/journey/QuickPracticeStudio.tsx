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
import './practice-studio.css';
import { PracticePrompt, PracticeChoices, PracticeSources, PracticeReview, ScoreDial, choiceKey, type ReviewEntry } from './PracticeParts';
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
  const [hubMode, setHubMode] = useState<(typeof PRACTICE_MODES)[number]['id']>(() =>
    PRACTICE_MODES.find(mode => typeof window !== 'undefined' && mode.id === window.history.state?.practiceMode)?.id ?? 'hub'
  );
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
  const [results, setResults] = useState<ReviewEntry[]>([]);
  const [roundDone, setRoundDone] = useState(false);
  const [storageError, setStorageError] = useState(false);

  const cardStartRef = useRef<number>(Date.now());
  const numericRef = useRef<HTMLInputElement | null>(null);

  const persist = useCallback((next: PracticeState) => {
    setState(next);
    const ok = savePracticeState(next, owner);
    setStorageError(!ok);
  }, [owner]);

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

  const begin = (built: PracticeCard[], mode: PracticeQueueMode, topic: PatternTopicRow | null = null) => {
    if (!built.length) return;
    setActiveTopic(topic);
    setQueueMode(mode);
    setQueue(built);
    setIndex(0);
    setSelectedChoice(null);
    setNumericInput('');
    setAnswered(null);
    setShowTip(false);
    setShowSolution(false);
    setResults([]);
    setRoundDone(false);
    window.scrollTo({top:0, behavior:'instant'});
  };

  const launchQueue = (mode: PracticeQueueMode) => {
    const nextSeed = mode === 'fresh' ? shuffleSeed + 1 : shuffleSeed;
    if (mode === 'fresh') setShuffleSeed(nextSeed);
    const built = buildPracticeQueue(state, {
      source,
      subjectId: subject,
      mode,
      limit: roundSize,
      now: new Date(),
      shuffleSeed: nextSeed,
    });
    begin(built, mode);
  };

  const launchTopic = (topic: PatternTopicRow) =>
    begin(buildTopicPracticeQueue(state, topic, { limit: roundSize }), 'smart', topic);

  const closeSession = useCallback(() => {
    window.scrollTo({top:0, behavior:'instant'});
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

  const submit = useCallback((choice?: number) => {
    if (!activeCard || answered !== null) return;
    const numeric = activeCard.kind === 'numeric';
    if (numeric ? !numericInput.trim() : choice === undefined) return;
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - cardStartRef.current) / 1000));
    const ok = numeric ? checkNumericPracticeAnswer(numericInput, activeCard.numericAnswer ?? 0)
      : choice === activeCard.correctIndex;
    const status = ok ? 'correct' : 'wrong';
    setSelectedChoice(choice ?? null);
    setAnswered(status);
    setElapsedSec(elapsedSeconds);
    setShowSolution(!ok);
    setResults(prev => [...prev, { card:activeCard, status, elapsedSeconds, selectedIndex:choice, numericInput }]);
    persist(recordPracticeResult(state, activeCard, {result:status, elapsedSeconds}));
  }, [activeCard, answered, numericInput, persist, state]);

  const advance = useCallback(() => {
    if (!queue) return;
    window.scrollTo({top:0, behavior:'instant'});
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
    setResults(prev => [...prev, {card:activeCard, status:'skipped', elapsedSeconds:elapsed}]);
    advance();
  }, [activeCard, advance, persist, state]);

  const handleKnowSkip = useCallback(() => {
    if (!activeCard) return;
    persist(markCardMastered(state, activeCard));
    setResults(prev => [...prev, {card:activeCard, status:'known', elapsedSeconds:elapsedSec}]);
    advance();
  }, [activeCard, advance, elapsedSec, persist, state]);

  const handleSelectReason = (reason: MistakeReason) => {
    if (!activeCard) return;
    persist(tagMistakeReason(state, activeCard.id, reason));
  };

  // Keyboard shortcuts during active card flow
  useEffect(() => {
    if (!activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (shouldIgnoreShortcut(e)) return;

      if (answered === null && activeCard.kind === 'mcq' && choiceKey(e.key) >= 0) {
        const idx = choiceKey(e.key);
        const optLen = (fa ? activeCard.optionsFa : activeCard.optionsEn)?.length ?? 0;
        if (idx < optLen) {
          e.preventDefault();
          submit(idx);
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
  }, [activeCard, advance, answered, fa, submit]);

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

  const links = hasCompanionLinks && (
    <div className="qs-links" data-testid="qp-companion-links">
      {subject !== 'all' && activeSubjectMeta && onOpenSubjectRoadmap &&
        <button type="button" className="qs-btn" data-testid="qp-open-subject-roadmap" onClick={() => onOpenSubjectRoadmap(subject)}>
          <Compass size={17}/>{t(`گام‌های ${activeSubjectMeta.shortFa}`,`${activeSubjectMeta.shortEn} roadmap`)}
        </button>}
      {onOpenReverse && <button type="button" className="qs-btn" data-testid="qp-open-reverse" onClick={() =>
        onOpenReverse(activeSubjectReverse?.gamesLink ?? {tab:'games', gameDomain:'english'})}>
        <Gamepad2 size={17}/>{activeSubjectReverse ? t(activeSubjectReverse.gamesLabelFa,activeSubjectReverse.gamesLabelEn) : t('بازی و حفظ','Memory games')}
      </button>}
      {onOpenCustomExam && <button className="qs-btn" type="button" data-testid="qp-open-custom-exam"
        onClick={() => onOpenCustomExam(subject === 'all' ? undefined : subject)}><Target size={17}/>{t('آزمون‌ساز ۱۲ ساله','12-year exam builder')}</button>}
      {onOpenMistakes && <button className="qs-btn" type="button" data-testid="qp-open-mistakes" onClick={onOpenMistakes}>
        <NotebookPen size={17}/>{t('دفترچهٔ اشتباهات','Mistake notebook')}</button>}
    </div>
  );
  const saveNotice = storageError && <p className="qs-note" role="alert">{t('ذخیرهٔ تمرین انجام نشد.','Practice could not be saved.')}</p>;
  const selection = subject === 'all' ? overview : overview.subjects.find(row => row.subjectId === subject);
  const reviewCount = selection ? selection.mistakes + selection.slow : 0;
  const reviewSize = reviewCount || selection?.due || 0;
  const fresh = selection ? selection.total - selection.seen : 0;
  const canStart = Boolean(fresh || reviewSize);
  if (queue && roundDone) {
    const count = (status: ReviewEntry['status']) => results.filter(item => item.status === status).length;
    const correct = count('correct');
    const answeredCount = correct + count('wrong');
    const retry = results.filter(r => r.status === 'wrong' || (r.status === 'correct' && r.elapsedSeconds > r.card.slowThresholdSec));
    const nextMode = (queueMode === 'mistakes' && !reviewCount) || (queueMode === 'due' && !reviewSize) ||
      (queueMode === 'fresh' && !fresh) ? 'smart' : queueMode;
    return <section className="qs-session qs-stack" data-testid="quick-practice-summary">
      {saveNotice}
      <div className="quick-panel">
        <div className="qs-score">
          <ScoreDial value={answeredCount ? Math.round(correct * 100 / answeredCount) : null} label={t('دقت','Accuracy')} fa={fa}/>
          <div><h1>{t('پایان تمرین','Round complete')}</h1>
            <span>{num(queue.length)} {t('کارت','cards')} · {formatTimer(results.reduce((sum,r) => sum+r.elapsedSeconds,0))}</span>
          </div>
        </div>
        <div className="qs-pad qs-stack">
          <div className="qs-counts">
            <span data-result="correct">{num(correct)} {t('درست','correct')}</span>
            <span data-result="wrong">{num(count('wrong'))} {t('غلط','missed')}</span>
            <span>{num(count('skipped'))} {t('فردا','tomorrow')}</span>
            <span>{num(count('known'))} {t('بلدم','known')}</span>
          </div>
          <div className="qs-actions">
            {retry.length > 0 && <button type="button" className="qs-btn" onClick={() => begin(retry.map(r => r.card),queueMode,activeTopic)}>
              <RotateCcw size={16}/>{t('مرور غلط‌ها و کندها','Retry missed & slow')} ({num(retry.length)})
            </button>}
            {(activeTopic || canStart) && <button type="button" className="qs-primary" onClick={() => activeTopic ? launchTopic(activeTopic) : launchQueue(nextMode)}>
              <Play size={16}/>{t('دور بعدی','Next round')}
            </button>}
            <button type="button" className="qs-btn" onClick={closeSession}>{t('بازگشت','Back')}</button>
          </div>
        </div>
      </div>
      <PracticeReview items={results} fa={fa}/>
      {links}
    </section>;
  }

  if (queue && activeCard) {
    const meta = ARSHAD_1264_SUBJECTS.find(s => s.id === activeCard.subjectId)!;
    return <section className="qs-session qs-stack" data-testid="quick-practice-active">
      {saveNotice}
      <header className="qs-session-head">
        <div className="qs-line">
          <button type="button" className="qs-glass" onClick={closeSession}><BackIcon size={16}/>{t('خروج','Exit')}</button>
          <strong>{t(`کارت ${num(index+1)} از ${num(queue.length)}`,`Card ${index+1} of ${queue.length}`)}</strong>
          <span dir="ltr" data-urgent={elapsedSec > activeCard.slowThresholdSec}><Clock size={16}/>{formatTimer(elapsedSec)}</span>
        </div>
        <div className="qs-steps" aria-hidden="true">
          {queue.map((card, j) => <i key={card.id} data-result={results[j]?.status} data-current={j === index}/>)}
        </div>
      </header>
      <article key={activeCard.id} className="qs-box qs-stack">
        <div className="qs-line">
          <span className="qs-badge">{t(meta.shortFa, meta.shortEn)} · {activeCard.year ? num(activeCard.year) : t('دانشگاهی','University')}</span>
          <button type="button" className="qs-btn" onClick={() => setShowTip(v => !v)} aria-expanded={showTip}><Lightbulb size={17}/>{t('راهنما','Hint')}</button>
        </div>
        <PracticePrompt fa={fa} card={activeCard}/>
        {showTip && <div className="qs-note"><RichMathText text={t(activeCard.tipFa,activeCard.tipEn)}/></div>}
        {activeCard.kind === 'mcq' ? <PracticeChoices fa={fa} card={activeCard} reveal={answered !== null}
          selected={selectedChoice} onSelect={submit} prefix="qp"/> :
          <form className="qs-number" onSubmit={e => {e.preventDefault(); submit();}}>
            <input ref={numericRef} type="text" inputMode="decimal" dir="ltr" value={numericInput}
              aria-label={t('پاسخ عددی','Numeric answer')} placeholder={t('پاسخ عددی','Numeric answer')}
              disabled={answered !== null} onChange={e => setNumericInput(e.target.value)}/>
            {!answered && <button type="submit" className="qs-primary" disabled={!numericInput.trim()}>{t('بررسی پاسخ','Check')}</button>}
          </form>}
        {!answered ? <div className="qs-actions">
          <button type="button" className="qs-btn" onClick={handleKnowSkip}><FastForward size={16}/>{t('بلدم','I know it')}</button>
          <button type="button" className="qs-btn" onClick={handleSkipTomorrow}><SkipForward size={16}/>{t('مرور فردا','Tomorrow')}</button>
        </div> : <>
          <div className="qs-feedback" data-result={answered} role="status">
            <div>
              <strong>{answered === 'correct' ? <Check size={18}/> : <X size={18}/>}
                {answered === 'correct' ? t('پاسخ درست','Correct') : t('پاسخ نادرست','Incorrect')}</strong>
              {activeCard.kind === 'numeric' && answered === 'wrong' && <p>{t('جواب درست','Answer')} <bdi dir="ltr">{num(activeCard.numericAnswer ?? 0)}</bdi></p>}
              <span>{formatIntervalHint(currentRecord,fa)}</span>
            </div>
            <button type="button" className="qs-primary" onClick={advance} data-testid="qp-next-btn">
              {index+1 === queue.length ? t('کارنامه','Summary') : t('کارت بعدی','Next')}<NextIcon size={17}/>
            </button>
          </div>
          {answered === 'wrong' && <div className="qs-reasons">
            <strong>{t('چرا اشتباه شد؟','What went wrong?')}</strong>
            <div className="qs-actions">{reasons.map(r => <button key={r.id} type="button" className="qs-btn"
              aria-pressed={currentRecord?.reason === r.id} onClick={() => handleSelectReason(r.id)}>{r.label}</button>)}</div>
          </div>}
          <button type="button" className="qs-btn" aria-expanded={showSolution} onClick={() => setShowSolution(v => !v)}>
            {t('پاسخ تشریحی','Worked solution')}{showSolution ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}
          </button>
          {showSolution && <div className="qs-solution"><RichMathText text={t(activeCard.solutionFa,activeCard.solutionEn)}/></div>}
          <a className="qs-btn" href={activeCard.lessonUrl}><BookOpen size={16}/>{t(activeCard.lessonLabelFa,activeCard.lessonLabelEn)}</a>
        </>}
      </article>
    </section>;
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
          onClick={() => {
            window.history.replaceState({...window.history.state, practiceMode:id}, '');
            setHubMode(id);
          }}
        >
          <Icon size={19} aria-hidden="true" />
          {t(labelFa, en)}
        </button>
      ))}
    </div>
  );

  const filters = {fa, state, source, subject, onChangeSource:changeSource, onChangeSubject:setSubject};
  if (hubMode !== 'hub') return <div className="qs-stack qs-studio">
    {modeSwitcher}
    {saveNotice}
    {hubMode === 'audio' ? <AudioFlashPanel fa={fa} goal={goal}/> :
      hubMode === 'speed' ? <SpeedRoundPanel {...filters} goal={goal} onSyncResults={syncSpeedRoundResults}
        onOpenMistakeBox={() => launchQueue('mistakes')}/> :
      <PatternRadarPanel {...filters} onPracticeTopic={launchTopic}/>}
  </div>;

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
    <div className="qs-stack qs-studio" data-testid="quick-practice-hub">
      {modeSwitcher}
      {saveNotice}
      <div className="qs-home">
      <section className="quick-panel qs-start">
        <div className="qs-campus">
          <div className="qs-campus-scene" aria-hidden="true">
            <svg viewBox="0 0 430 185" preserveAspectRatio="xMinYMax slice">
              <circle cx="87" cy="82" r="64" fill="#acefff" opacity=".16"/>
              <circle cx="87" cy="82" r="80" fill="none" stroke="#acefff" opacity=".35" strokeDasharray="3 7"/>
              <path d="M0 88l38-25 39 38 46-14 40 33 58-19 71 52 102 23H0Z" fill="#98cbff" opacity=".23"/>
              <path d="M0 120l57-15 58 22 42-19 25 21 51 9 81 41H0Z" fill="#04327a" opacity=".78"/>
              <g fill="none" stroke="#89dcff" strokeWidth="2" opacity=".85">
                <path d="M0 142h430M0 147h430M28 178V52M34 178V52M184 178V52M190 178V52M0 94L30 57Q104 181 187 57Q250 135 360 142"/>
                <path d="M55 91v51M79 111v31M106 119v23M133 114v28M159 93v49M210 81v61M235 100v42M260 115v27M285 126v16M310 134v8"/>
              </g>
              <path d="M0 164h430v21H0Z" fill="#67cbff" opacity=".44"/>
              <path d="M5 171h55m32 3h132m-61 6h104m44-11h65" stroke="#8feaff" strokeWidth="2" opacity=".6"/>
              <path d="M141 23l2 7 6 2-6 2-2 7-2-7-6-2 6-2zM51 35l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#ffdf94"/>
            </svg>
            <img src="/images/omran-c/tutor.webp" alt="" width="320" height="240"/>
          </div>
          <div className="quick-intro">
            <h1><Zap size={28} fill="currentColor" aria-hidden="true" />{t('تمرین سریع', 'Quick Practice')}</h1>
            <p aria-live="polite">
              {activeSubjectMeta ? t(activeSubjectMeta.shortFa, activeSubjectMeta.shortEn) : allSubjects}
              {' · '}<span className="whitespace-nowrap">{num(selection?.total ?? 0)} {t('کارت', 'cards')}</span>
            </p>
          </div>
        </div>
        <div className="qs-pad qs-stack">
          <PracticeSources fa={fa} source={source} onChangeSource={changeSource}/>
          <div className="quick-size" role="group" aria-label={t('تعداد کارت', 'Cards per round')}>
            <span>{t('تعداد کارت', 'Cards per round')}</span>
            <div>
              {ROUND_SIZES.map(size => (
                <button key={size} type="button" aria-pressed={roundSize === size} onClick={() => setRoundSize(size)}>
                  {num(size)}
                </button>
              ))}
            </div>
          </div>
          <div className="qs-actions">
            <button type="button" className="qs-primary" disabled={!canStart} onClick={() => launchQueue('smart')} data-testid="quick-practice-start">
              <Play size={17} fill="currentColor" aria-hidden="true" />
              {t('شروع تمرین', 'Start practice')}
            </button>
            <button type="button" className="qs-btn" disabled={!fresh} onClick={() => launchQueue('fresh')}>
              <Layers3 size={16}/>{t('کارت تازه','New cards')}
            </button>
            <button type="button" className="qs-btn" disabled={!reviewSize} onClick={() => launchQueue(reviewCount ? 'mistakes' : 'due')}>
              <RotateCcw size={17} aria-hidden="true" />
              {t('جعبه مرور', 'Review box')}
              {reviewSize > 0 && <span>{num(reviewSize)}</span>}
            </button>
          </div>
        </div>

        {!canStart && <p className="qs-note">{t('کارت تازه یا موعددار نداری. از رادار یک مبحث انتخاب کن.','No new or due cards. Pick a topic on Radar.')}</p>}
      </section>
      <section className="quick-panel qs-overview">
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
        {subject !== 'all' && activeSubjectMeta && <button type="button" className="qs-primary qs-launch" disabled={!canStart} onClick={() => launchQueue('smart')}>
          <Play size={16}/>{t(`تمرین ${activeSubjectMeta.shortFa}`,`Practice ${activeSubjectMeta.shortEn}`)}
        </button>}
      </section>
      </div>
      {links}
    </div>
  );
};
