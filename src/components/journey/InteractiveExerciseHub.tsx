import { ExamWorkshop } from './ExamWorkshop';
import { beamExercise } from '../../lib/journey/workshop';
import { PracticeLabs } from './PracticeLabs';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  AudioLines,
  Braces,
  ChevronLeft,
  ChevronRight,
  Construction,
  DraftingCompass,
  Eye,
  Layers3,
  ListChecks,
  ScanSearch,
  Spline,
  Gamepad2,
  Home,
  Keyboard,
  NotebookPen,
  Ruler,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  INTERACTIVE_EXERCISES,
  INTERACTIVE_EXERCISE_MAP,
  type InteractiveArchetype,
  type InteractiveExerciseSpec,
} from '../../data/journey/journey_interactive_exercises';
import { createSingleAttemptGuard } from '../../lib/journey/interactive_engine';
import {
  appendMasteryEvidence,
  appendMistakeEntry,
  mapMissionToSkillId,
  emptyMasteryStore,
  resolveMistakesForMission,
} from '../../lib/journey/mastery_engine';
import { recordAnswer, type Progress } from '../../lib/journey/progress';
import { createJourneyAttemptId, type JourneyAttemptEvent } from '../../lib/journey/sync_merge';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import { InteractiveArchetypeRunner } from './InteractiveArchetypeRunners';
import { StaticsBeamLab } from './StaticsBeamLab';
import type { JourneyPage } from './JourneyNavigation';

export interface InteractiveExerciseHubProps extends Pick<React.ComponentProps<typeof ExamWorkshop>, 'start' | 'openYear'> {
  p: Progress;
  commit: (progress: Progress, attempt?: JourneyAttemptEvent) => void;
  langMode: LangMode;
  initialExerciseId?: string | null;
  onClearInitialExercise?: () => void;
  onNavigate?: (page: JourneyPage) => void;
}

const FLAGSHIP_ID = beamExercise.id;
const exerciseIcons = {
  statics_beam_session: DraftingCompass, symbol_unit_match: Ruler,
  formula_builder: Braces, solution_completion: ListChecks,
  connection_visual_id: Eye, sieve_selection: Layers3, error_spotting: ScanSearch,
  deflection_prediction: Spline, audio_with_transcript: AudioLines, execution_decision: Construction,
} satisfies Record<InteractiveArchetype, typeof Ruler>;

function itemRecordKey(item: { id: string; slot: number }): string {
  return `${item.id}.${item.slot}`;
}

export const InteractiveExerciseHub: React.FC<InteractiveExerciseHubProps> = ({
  p,
  commit,
  langMode,
  initialExerciseId,
  onClearInitialExercise,
  onNavigate,
  start,
  openYear,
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
    let nextMastery = appendMasteryEvidence(p.study?.notebook ?? emptyMasteryStore(), {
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
        activeExercise.linkedItem.slot,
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


    commit({ ...nextProgress, study: { ...p.study, notebook: nextMastery } }, attemptEvent);
    setAttemptRecorded(true);
  };

  const flagshipDone = Boolean(p.records[itemRecordKey(beamExercise.linkedItem)]?.passed);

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
            <span>{t('بازگشت به کارگاه', 'Back to workshop')}</span>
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

  const Next = fa ? ChevronLeft : ChevronRight;
  return (
    <section className="trip-ilab-hub" data-testid="interactive-exercise-hub">
      <ExamWorkshop p={p} fa={fa} start={start} openYear={openYear} beamDone={flagshipDone}
        launchBeam={() => openExercise(FLAGSHIP_ID)}/>
      <PracticeLabs fa={fa}/>
      <section className="workshop-catalog">
        <div className="workshop-heading">
          <h2>{t('آزمایش‌های مرحله‌ای', 'Guided labs')}</h2>
          <span><CheckCircle2 size={17}/>{t(`${n(completedCount)} از ${n(INTERACTIVE_EXERCISES.length)} تکمیل شده`, `${completedCount} of ${INTERACTIVE_EXERCISES.length} complete`)}</span>
        </div>
        <div className="workshop-filter" role="group" aria-label={t('فیلتر آزمایشگاه‌ها', 'Filter labs')}>
          {([
            ['all', t('همه', 'All')],
            ['flagship', t('استاتیک', 'Statics')],
            ['drills', t('تمرین‌های تخصصی', 'Specialist drills')],
          ] as const).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={filterKind === key} onClick={() => setFilterKind(key)}>
              {label}
            </button>
          ))}
        </div>
        <div className="workshop-grid" data-testid="interactive-catalog-grid">
          {visibleExercises.map(ex => {
            const passed = Boolean(p.records[itemRecordKey(ex.linkedItem)]?.passed);
            const Icon = exerciseIcons[ex.archetype];
            return (
              <button key={ex.id} type="button" data-testid={`interactive-card-${ex.id}`}
                onClick={() => openExercise(ex.id)} title={ex.objective[i]}>
                <span className="workshop-icon"><Icon size={23}/></span>
                <span>
                  <span className="workshop-meta">
                    {ex.archetypeLabel[i]}
                    {passed ? <span className="trip-ilab-done-pill"><CheckCircle2 size={14}/>{t('تکمیل', 'Done')}</span>
                      : <span className="trip-ilab-time"><Clock size={13}/>{n(ex.estimatedMinutes)} {t('دقیقه', 'min')}</span>}
                  </span>
                  <strong>{ex.title[i]}</strong>
                </span>
                <Next size={20} aria-hidden="true"/>
              </button>
            );
          })}
        </div>
      </section>

      {onNavigate && (
        <nav
          className="trip-panel flex flex-wrap items-center justify-between gap-2 p-4"
          data-testid="interactive-journey-links"
          aria-label={t('ادامه در سایر بخش‌های مسیر یادگیری', 'Continue in Journey')}
        >
          <span className="text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
            {t('ادامهٔ مسیر یادگیری:', 'Continue your journey:')}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('today')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Home size={14} aria-hidden="true" />
              <span>{t('برنامهٔ امروز', 'Today')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Compass size={14} aria-hidden="true" />
              <span>{t('مسیر یادگیری', 'Roadmap')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mastery_mistakes')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <NotebookPen size={14} aria-hidden="true" />
              <span>{t('تسلط و اشتباهات', 'Mastery & Mistakes')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reverse_engineering')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Gamepad2 size={14} aria-hidden="true" />
              <span>{t('مهندسی معکوس', 'Reverse Hub')}</span>
            </button>
          </div>
        </nav>
      )}
    </section>
  );
};
