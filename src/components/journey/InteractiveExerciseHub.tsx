import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  FlaskConical,
  Keyboard,
  Play,
  Ruler,
  Sparkles,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  INTERACTIVE_EXERCISES,
  INTERACTIVE_EXERCISE_MAP,
  type InteractiveArchetype,
  type InteractiveExerciseSpec,
} from '../../data/journey_interactive_exercises';
import { createSingleAttemptGuard } from '../../lib/journey/interactive_engine';
import {
  appendMasteryEvidence,
  appendMistakeEntry,
  mapMissionToSkillId,
  readMasteryStore,
  resolveMistakesForMission,
  saveMasteryStore,
  type MasteryNotebookStore,
} from '../../lib/journey/mastery_engine';
import { recordAnswer, type Progress } from '../../lib/journey/progress';
import { createJourneyAttemptId, type JourneyAttemptEvent } from '../../lib/journey/sync_merge';
import { BilingualSubtitle } from '../BilingualSubtitle';
import { InteractiveArchetypeRunner } from './InteractiveArchetypeRunners';
import { StaticsBeamLab } from './StaticsBeamLab';

export interface InteractiveExerciseHubProps {
  p: Progress;
  commit: (progress: Progress, attempt?: JourneyAttemptEvent) => void;
  langMode: LangMode;
  initialExerciseId?: string | null;
  onClearInitialExercise?: () => void;
  onMasteryStoreChange?: (store: MasteryNotebookStore) => void;
}

const FLAGSHIP_ID = 'ex_statics_beam_6m';

function itemRecordKey(item: { id: string; slot: number }): string {
  return `${item.id}.${item.slot}`;
}

export const InteractiveExerciseHub: React.FC<InteractiveExerciseHubProps> = ({
  p,
  commit,
  langMode,
  initialExerciseId,
  onClearInitialExercise,
  onMasteryStoreChange,
}) => {
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en');
  const BackArrow = fa ? ArrowRight : ArrowLeft;

  const [activeId, setActiveId] = useState<string | null>(
    initialExerciseId && INTERACTIVE_EXERCISE_MAP[initialExerciseId] ? initialExerciseId : null
  );
  const [filterKind, setFilterKind] = useState<'all' | 'flagship' | 'drills'>('all');
  const [attemptRecorded, setAttemptRecorded] = useState(false);

  const attemptGuardRef = useRef(createSingleAttemptGuard());
  const exerciseStartedAtRef = useRef<number>(Date.now());
  const progressRef = useRef(p);
  progressRef.current = p;

  useEffect(() => {
    if (initialExerciseId && INTERACTIVE_EXERCISE_MAP[initialExerciseId]) {
      setActiveId(initialExerciseId);
      attemptGuardRef.current.reset();
      exerciseStartedAtRef.current = Date.now();
      setAttemptRecorded(false);
    }
  }, [initialExerciseId]);

  const activeExercise: InteractiveExerciseSpec | null = activeId
    ? INTERACTIVE_EXERCISE_MAP[activeId] ?? null
    : null;

  const completedCount = useMemo(
    () =>
      INTERACTIVE_EXERCISES.filter((ex) => Boolean(p.records[itemRecordKey(ex.linkedItem)]?.passed))
        .length,
    [p.records]
  );

  const visibleExercises = useMemo(() => {
    if (filterKind === 'flagship') {
      return INTERACTIVE_EXERCISES.filter((ex) => ex.id === FLAGSHIP_ID);
    }
    if (filterKind === 'drills') {
      return INTERACTIVE_EXERCISES.filter((ex) => ex.id !== FLAGSHIP_ID);
    }
    return INTERACTIVE_EXERCISES;
  }, [filterKind]);

  const openExercise = (id: string) => {
    setActiveId(id);
    attemptGuardRef.current.reset();
    exerciseStartedAtRef.current = Date.now();
    setAttemptRecorded(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const closeExercise = () => {
    setActiveId(null);
    attemptGuardRef.current.reset();
    setAttemptRecorded(false);
    onClearInitialExercise?.();
  };

  const handleCompleteAttempt = (ok: boolean) => {
    if (!activeExercise) return;
    // Enforce Phase 3 invariant: record AT MOST ONE attempt per interactive exercise run
    if (!attemptGuardRef.current.tryCommit()) return;

    const now = new Date();
    const nowIso = now.toISOString();
    const elapsedMs = Math.max(1000, Date.now() - exerciseStartedAtRef.current);
    const key = itemRecordKey(activeExercise.linkedItem);
    const isFreshItem = !progressRef.current.records[key];

    const nextProgress = recordAnswer(
      progressRef.current,
      activeExercise.linkedItem,
      ok,
      'lesson',
      now
    );
    const attemptEvent: JourneyAttemptEvent = {
      attemptId: createJourneyAttemptId(),
      itemId: activeExercise.linkedItem.id,
      slot: activeExercise.linkedItem.slot,
      ok,
      mode: 'lesson',
      answeredAt: nowIso,
    };

    // Phase 4: record engineering-application mastery evidence & resolve matching mistakes
    let nextMastery = appendMasteryEvidence(readMasteryStore(), {
      skillId: mapMissionToSkillId(activeExercise.linkedItem.id),
      missionId: activeExercise.linkedItem.id,
      itemKey: `ilab_${activeExercise.id}`,
      ok,
      hintUsed: false,
      elapsedMs,
      suspectedGuess: false,
      isFreshItem,
      source: 'interactive',
      answeredAt: nowIso,
    });
    if (ok) {
      nextMastery = resolveMistakesForMission(
        nextMastery,
        activeExercise.linkedItem.id,
        undefined,
        nowIso
      );
    } else {
      nextMastery = appendMistakeEntry(nextMastery, {
        skillId: mapMissionToSkillId(activeExercise.linkedItem.id),
        missionId: activeExercise.linkedItem.id,
        slot: activeExercise.linkedItem.slot,
        prompt: activeExercise.title[i],
        category: 'unknown',
        studentClassified: false,
        remedialMissionId: activeExercise.linkedItem.id,
        remedialExerciseId: activeExercise.id,
        lessonUrl: `#${activeExercise.lessonPath}`,
        createdAt: nowIso,
      }).store;
    }
    saveMasteryStore(nextMastery);
    onMasteryStoreChange?.(nextMastery);

    commit(nextProgress, attemptEvent);
    setAttemptRecorded(true);
  };

  const flagship = INTERACTIVE_EXERCISE_MAP[FLAGSHIP_ID];
  const flagshipDone = flagship
    ? Boolean(p.records[itemRecordKey(flagship.linkedItem)]?.passed)
    : false;

  if (activeExercise) {
    const alreadyPassed = Boolean(p.records[itemRecordKey(activeExercise.linkedItem)]?.passed);

    return (
      <section className="trip-ilab-shell" data-testid="interactive-exercise-runner">
        <div className="trip-ilab-topbar">
          <button
            type="button"
            className="trip-ilab-back"
            data-testid="interactive-back-to-catalog"
            onClick={closeExercise}
          >
            <BackArrow size={17} aria-hidden="true" />
            <span>{t('بازگشت به فهرست آزمایشگاه‌های تعاملی', 'Back to Interactive Labs')}</span>
          </button>

          <div className="trip-ilab-topbar-meta">
            <span className="trip-ilab-badge">{activeExercise.archetypeLabel[i]}</span>
            <span className="trip-ilab-time tabular-nums">
              <Clock size={14} aria-hidden="true" />
              <span>{t(`~${n(activeExercise.estimatedMinutes)} دقیقه`, `~${activeExercise.estimatedMinutes} min`)}</span>
            </span>
            {alreadyPassed && (
              <span className="trip-ilab-done-pill">
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{t('گذرانده‌شده', 'Completed')}</span>
              </span>
            )}
          </div>
        </div>

        {/* Unified Exercise Contract Header: Objective, Sign Convention, SI Units, Evaluation, Drag-Free */}
        <header className="trip-panel trip-ilab-contract">
          <div className="trip-ilab-contract-title">
            <div>
              <h2>{activeExercise.title[i]}</h2>
              <BilingualSubtitle
                langMode={langMode}
                fa={activeExercise.title[0]}
                en={activeExercise.title[1]}
              />
            </div>
            <a className="trip-reading" href={`#${activeExercise.lessonPath}`}>
              <span>{t('درس مرتبط دانشگاه', 'Related lesson')}</span>
              <ArrowUpRight size={16} />
            </a>
          </div>

          <p className="trip-ilab-objective">{activeExercise.objective[i]}</p>

          <dl className="trip-ilab-meta-grid">
            <div>
              <dt>
                <Compass size={14} aria-hidden="true" />
                <span>{t('قرارداد علامت و فرض‌ها', 'Sign Convention & Assumptions')}</span>
              </dt>
              <dd>{activeExercise.signConvention[i]}</dd>
            </div>
            <div>
              <dt>
                <Ruler size={14} aria-hidden="true" />
                <span>{t('واحدهای مورد انتظار (SI)', 'Expected SI Units')}</span>
              </dt>
              <dd>{activeExercise.expectedUnitLabel[i]}</dd>
            </div>
            <div>
              <dt>
                <Keyboard size={14} aria-hidden="true" />
                <span>{t('دسترسی‌پذیری و کنترل', 'Accessibility & Input')}</span>
              </dt>
              <dd>{activeExercise.dragFreeNote[i]}</dd>
            </div>
          </dl>
        </header>

        {/* Active Exercise Engine Runner */}
        {activeExercise.archetype === 'statics_beam_session' ? (
          <StaticsBeamLab
            key={activeExercise.id}
            exercise={activeExercise}
            langMode={langMode}
            onCompleteAttempt={handleCompleteAttempt}
            attemptRecorded={attemptRecorded}
          />
        ) : (
          <InteractiveArchetypeRunner
            key={activeExercise.id}
            exercise={activeExercise}
            langMode={langMode}
            onCompleteAttempt={handleCompleteAttempt}
            attemptRecorded={attemptRecorded}
          />
        )}
      </section>
    );
  }

  const archetypeOrder: Record<InteractiveArchetype, string> = {
    statics_beam_session: '01',
    symbol_unit_match: '02',
    formula_builder: '03',
    solution_completion: '04',
    connection_visual_id: '05',
    sieve_selection: '06',
    error_spotting: '07',
    deflection_prediction: '08',
    audio_with_transcript: '09',
    execution_decision: '10',
  };

  return (
    <section className="trip-ilab-hub" data-testid="interactive-exercise-hub">
      {/* Flagship Statics 6 m Beam Hero */}
      {flagship && (
        <div className="trip-sky trip-ilab-hero" data-testid="interactive-flagship-hero">
          <div className="trip-ilab-hero-copy">
            <span className="trip-kicker">
              <FlaskConical size={16} aria-hidden="true" />
              <span>{t('آزمایشگاه تعاملی ویژه · استاتیک و تحلیل سازه', 'Featured Interactive Lab · Statics & Structural Analysis')}</span>
            </span>
            <h1>{flagship.title[i]}</h1>
            <p>{flagship.objective[i]}</p>

            <div className="trip-ilab-hero-actions">
              <button
                type="button"
                className="trip-gold"
                data-testid="launch-flagship-statics"
                onClick={() => openExercise(flagship.id)}
              >
                <Play size={16} fill="currentColor" />
                <span>
                  {flagshipDone
                    ? t('اجرای دوبارهٔ آزمایشگاه تیر ۶ متری', 'Replay 6 m Beam Statics Lab')
                    : t('شروع آزمایشگاه استاتیک تیر ۶ متری', 'Launch 6 m Beam Statics Lab')}
                </span>
              </button>
              <span className="trip-ilab-hero-pill tabular-nums">
                {t(
                  `${n(completedCount)} از ${n(INTERACTIVE_EXERCISES.length)} آزمایشگاه کامل‌شده`,
                  `${completedCount} of ${INTERACTIVE_EXERCISES.length} labs completed`
                )}
              </span>
            </div>
          </div>

          <div className="trip-ilab-hero-specs" dir="ltr">
            <div>
              <span>L</span>
              <strong>6 m</strong>
            </div>
            <div>
              <span>P</span>
              <strong>12 kN</strong>
            </div>
            <div>
              <span>R_A = R_B</span>
              <strong>6 kN</strong>
            </div>
            <div>
              <span>M_max</span>
              <strong>18 kN·m</strong>
            </div>
          </div>
        </div>
      )}

      {/* Filter Bar & 10-Archetype Catalog */}
      <div className="trip-panel trip-ilab-catalog">
        <div className="trip-ilab-catalog-head">
          <div>
            <h2>{t('کاتالوگ ۱۰ الگوی تعاملی مهندسی عمران', 'Catalog of 10 Civil Engineering Interactive Archetypes')}</h2>
            <p className="trip-map-sub">
              {t(
                'تمامی تمرین‌ها بدون نیاز به کشیدن و رها کردن (لمس، کلیک و صفحه‌کلید)، با قرارداد علامت شفاف، تفکیک خطای عدد از واحد SI و ثبت دقیق یک تلاش کار می‌کنند.',
                'All exercises are 100% drag-free (touch, click & keyboard), with explicit sign conventions, SI unit diagnostics, and exact single-attempt recording.'
              )}
            </p>
          </div>

          <div className="trip-branch-bar" role="group" aria-label={t('فیلتر آزمایشگاه‌ها', 'Filter labs')}>
            {([
              ['all', t('همه (۱۰ الگو)', 'All (10)')],
              ['flagship', t('جلسهٔ کامل استاتیک', 'Flagship Statics')],
              ['drills', t('۹ الگوی تخصصی', '9 Core Archetypes')],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filterKind === key}
                className={filterKind === key ? 'active' : ''}
                onClick={() => setFilterKind(key)}
              >
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="trip-ilab-grid" data-testid="interactive-catalog-grid">
          {visibleExercises.map((ex) => {
            const passed = Boolean(p.records[itemRecordKey(ex.linkedItem)]?.passed);
            const isFlagship = ex.id === FLAGSHIP_ID;
            return (
              <button
                key={ex.id}
                type="button"
                data-testid={`interactive-card-${ex.id}`}
                className={`trip-ilab-card${isFlagship ? ' flagship' : ''}${passed ? ' done' : ''}`}
                onClick={() => openExercise(ex.id)}
              >
                <div className="trip-ilab-card-top">
                  <span className="trip-ilab-card-num tabular-nums">
                    {isFlagship ? (
                      <Sparkles size={14} aria-hidden="true" />
                    ) : (
                      archetypeOrder[ex.archetype]
                    )}
                    <span>{ex.archetypeLabel[i]}</span>
                  </span>
                  {passed ? (
                    <span className="trip-ilab-done-pill">
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>{t('تکمیل', 'Done')}</span>
                    </span>
                  ) : (
                    <span className="trip-ilab-time tabular-nums">
                      <Clock size={13} aria-hidden="true" />
                      {t(`${n(ex.estimatedMinutes)} دق`, `${ex.estimatedMinutes}m`)}
                    </span>
                  )}
                </div>

                <h3>{ex.title[i]}</h3>
                <p>{ex.objective[i]}</p>

                <div className="trip-ilab-card-foot">
                  <span>{ex.expectedUnitLabel[i]}</span>
                  <strong className="trip-ilab-card-go">
                    {passed ? t('تمرین مجدد ←', 'Replay →') : t('شروع تمرین ←', 'Start →')}
                  </strong>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
