import { ExamRoadmap } from './ExamRoadmap';
import { useJourneyOwner } from './useJourneyOwner';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  GitBranch,
  GraduationCap,
  HardHat,
  Map,
  PencilLine,
  Play,
  Target,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { ArshadExamYear, ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { goals, specialties, stagesFor, type Goal, type Specialty } from '../../data/journey';
import type { StudySessionModeId } from '../../data/journey/journey_mastery_catalog';
import { computeSanjeshPercent } from '../../lib/journey/arshad_1264_engine';
import {
  emptyCityStore,
  readCityStore,
  saveCityStore,
  type CityStore,
} from '../../lib/journey/capstone_city_engine';
import {
  emptyMasteryStore,
  type AdaptivePlacementReport,
  type MasteryNotebookStore,
} from '../../lib/journey/mastery_engine';
import {
  computeStreakWithRestDays,
  emptyMotivationStore,
  readMotivationStore,
  saveMotivationStore,
  type MotivationStore,
} from '../../lib/journey/motivation_engine';
import {
  buildDailyRecommendation,
  buildStageMetadataList,
  classifyStageBranch,
  DISCIPLINE_BRANCHES,
  type DisciplineBranchId,
  type NodeMetadata,
} from '../../lib/journey/journey_plan';
import {
  buildJourneyCrossPulse,
  type JourneyCrossPulse,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';
import type { ExamRoadmapPhase } from '../../lib/journey/exam_roadmap';
import {
  computePracticeOverview,
  defaultSourceForGoal,
  readPracticeState,
} from '../../lib/journey/practice_studio';
import {
  buildSmartKonkoorPlan,
  readPlannerConfig,
} from '../../lib/journey/smart_planner';
import { mergeStudy } from '../../lib/journey/study_records';
import { arcadeXpSource, loadProgress as loadReverseProgress } from '../../lib/konkoor_reverse/storage';
import { repairItems } from '../../lib/journey/mistake_repair';
import { addExamMistakes } from '../../lib/journey/exam_mistakes';
import { readCustomExamDraft } from '../../lib/journey/custom_exam_draft';
import { readSession, sessionKey, readPlacement, type BankPosition } from '../../lib/journey/session_draft';
import { removeSafe } from '../../platform/storage/safe_storage';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import type { Item } from '../../lib/journey/missions';
import {
  type Progress,
  type Target as GoalTarget,
  initialProgress,
  plan,
  missionItems,
  sprintItems,
} from '../../lib/journey/progress';
import { createJourneyAttemptId, applyAttemptEvents, type JourneyAttemptEvent } from '../../lib/journey/sync_merge';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { BridgeChapterMap } from './BridgeChapterMap';
import { Crossing } from './Crossing';
import { FocusChoices, JourneyDock, JourneyHeader, JourneyLinks, useJourneyPage, type JourneyPage as JourneyExamTab, type NavigateJourney, type JourneyChrome } from './JourneyNavigation';
import { TodayPlan } from './TodayPlan';
import type { CustomExamCompletionPayload } from './CustomExamBuilder';
import type { MockExamCompletionPayload } from './ArshadMockSimulator';
import { JourneySyncBar } from './JourneySyncBar';
import { JourneyBackupVaultCard } from './JourneyBackupVaultCard';
import { OmranCCompanionBanner } from './OmranCCompanionBanner';
import { Session, type Run } from './Session';
import { useTimedExam, type ExamController } from './useTimedExam';
import { useJourneySync } from './useJourneySync';
import './journey.css';
import './today.css';
import './practice.css';
import './harmony.css';
import { SavedQuestions } from './QuestionBookmarks';
import './focus/focus.css';
import { useFocusTimer, type FocusController } from './focus/useFocusTimer';
import { FocusMini } from './focus/FocusClock';

const FocusRoom = lazyWithRetry(() => import('./focus/FocusRoom').then(m => ({ default: m.FocusRoom })));
const ProfileAnalytics = lazyWithRetry(() =>
  import('./ProfileAnalytics').then(m => ({ default: m.ProfileAnalytics })));
const SmartPlannerPanel = lazyWithRetry(() =>
  import('./SmartPlannerPanel').then(m => ({ default: m.SmartPlannerPanel })));
const CustomExamBuilder = lazyWithRetry(() =>
  import('./CustomExamBuilder').then(m => ({ default: m.CustomExamBuilder })));

const QuickPracticeStudio = lazyWithRetry(() =>
  import('./QuickPracticeStudio').then(m => ({ default: m.QuickPracticeStudio })));
const OmranCMotivationHub = lazyWithRetry(() =>
  import('./OmranCMotivationHub').then(m => ({ default: m.OmranCMotivationHub })));
const InteractiveExerciseHub = lazyWithRetry(() =>
  import('./InteractiveExerciseHub').then(m => ({ default: m.InteractiveExerciseHub })));
const CapstoneAndCityHub = lazyWithRetry(() =>
  import('./CapstoneAndCityHub').then(m => ({ default: m.CapstoneAndCityHub })));
const Arshad1264ExamCenter = lazyWithRetry(() =>
  import('./Arshad1264ExamCenter').then(m => ({ default: m.Arshad1264ExamCenter })));
const MasteryAndMistakesHub = lazyWithRetry(() =>
  import('./MasteryAndMistakesHub').then(m => ({ default: m.MasteryAndMistakesHub })));
const KonkoorReverseHub = lazyWithRetry(
  () => import('../konkoor-reverse/KonkoorReverseHub')
);

const icons = { exam: Target, engineer: HardHat, graduate: GraduationCap };

export type StartMode = 'zero' | 'placement' | 'free';

function Setup({
  langMode,
  previous,
  currentGoal,
  isSignedIn,
  onSave,
  cancel,
}: {
  langMode: LangMode;
  previous: Progress | null;
  currentGoal: Goal;
  isSignedIn: boolean;
  onSave: (
    goal: Goal,
    target: GoalTarget,
    specialty: Specialty,
    startMode: StartMode,
    chosenStartAt?: string,
    chosenStageIndex?: number
  ) => void;
  cancel: () => void;
}) {
  const [goal, choose] = useState<Goal>(previous?.goal ?? currentGoal);
  const [specialty, setSpecialty] = useState<Specialty>(previous?.specialty ?? 'structures');
  const [target, setTarget] = useState<GoalTarget>(previous?.target ?? 4);
  const [freeOpen, setFreeOpen] = useState(false);
  const [freeBranch, setFreeBranch] = useState<DisciplineBranchId>('all');
  const [freeStageIdx, setFreeStageIdx] = useState(0);

  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en');
  const Arrow = fa ? ChevronLeft : ChevronRight;

  const previewStages = useMemo(() => stagesFor(goal, specialty), [goal, specialty]);
  const previewBranches = useMemo(() => {
    const seen = new Set<Exclude<DisciplineBranchId, 'all'>>();
    for (const s of previewStages) seen.add(classifyStageBranch(s));
    const order: Exclude<DisciplineBranchId, 'all'>[] = [
      'foundation',
      'structures',
      'geotech',
      'water',
      'roads',
      'construction',
      'konkoor',
    ];
    return ['all', ...order.filter((b) => seen.has(b))] as DisciplineBranchId[];
  }, [previewStages]);

  const filteredFreeStages = useMemo(
    () =>
      previewStages
        .map((stage, stageIndex) => ({
          stage,
          stageIndex,
          branchId: classifyStageBranch(stage),
        }))
        .filter((entry) => freeBranch === 'all' || entry.branchId === freeBranch),
    [previewStages, freeBranch]
  );

  useEffect(() => {
    setFreeBranch('all');
    setFreeStageIdx(0);
  }, [goal, specialty]);

  useEffect(() => {
    if (!filteredFreeStages.some((e) => e.stageIndex === freeStageIdx)) {
      setFreeStageIdx(filteredFreeStages[0]?.stageIndex ?? 0);
    }
  }, [filteredFreeStages, freeStageIdx]);

  const selectedFreeStage = previewStages[freeStageIdx] ?? previewStages[0];

  return (
    <div className="trip-setup trip-panel" data-testid="journey-setup">
      <div className="trip-sky trip-intro">
        <div>
          <span className="trip-kicker">
            <Map size={17} />
            {t('مسیر یادگیری من', 'My learning journey')}
          </span>
          <h1>{t('با هم پل بسازیم!', 'Let’s build a bridge!')}</h1>
          <p>
            {t(
              'من عمران‌سی‌ام. با هر فصل، یک قطعه از پل را با هم می‌سازیم — از صفر، با تعیین سطح، یا از هر شاخه‌ای که خودت انتخاب کنی.',
              'I’m Omran-C. Finish each chapter to build a section of our bridge — start from zero, test your level, or pick any chapter freely.'
            )}
          </p>
        </div>
        <Crossing built={3} total={12} />
        <img className="trip-guide" src="/images/omran-c/hero.webp" alt="" width="486" height="648" />
      </div>

      <div className="trip-config">
        <h2>{t('هدفت چیه؟', 'Where are you headed?')}</h2>
        <BilingualSubtitle langMode={langMode} fa="هدفت چیه؟" en="Where are you headed?" />
        <div className="trip-goals">
          {(['engineer', 'exam', 'graduate'] as Goal[]).map((id) => {
            const Icon = icons[id];
            return (
              <button key={id} type="button" aria-pressed={goal === id} onClick={() => choose(id)}>
                <span className={'trip-mark ' + id}>
                  <Icon />
                </span>
                <span>
                  <strong>
                    {id === 'engineer'
                      ? t('دانشجوی کارشناسی — از صفر تا مهندسی عمران', 'Undergraduate — civil engineering from scratch')
                      : goals[id].title[i]}
                  </strong>
                  <small>
                    {id === 'engineer'
                      ? t('از ترم اول و ریاضی پایه تا درس‌های تخصصی و اجرا؛ مناسب تازه‌واردها',
                          'From term one and basic math to specialist courses and site work; made for newcomers')
                      : goals[id].description[i]}
                  </small>
                </span>
                <span className="trip-radio">
                  {goal === id && <Check size={15} strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>

        {goal === 'graduate' && (
          <label className="trip-specialty">
            {t('گرایش', 'Specialty')}
            <select value={specialty} onChange={(event) => setSpecialty(event.target.value as Specialty)}>
              {(Object.keys(specialties) as Specialty[]).map((key) => (
                <option value={key} key={key}>
                  {specialties[key][i]}
                </option>
              ))}
            </select>
          </label>
        )}

        <h3>{t('هدف روزانه', 'Daily goal')}</h3>
        <div className="trip-paces">
          {([2, 4, 8] as const).map((val) => (
            <button
              key={val}
              type="button"
              aria-pressed={val === target}
              onClick={() => setTarget(val)}
            >
              {t(val.toLocaleString('fa-IR') + ' پاسخ درست', val + ' correct')}
            </button>
          ))}
        </div>

        {previous ? (
          <div className="trip-setup-actions">
            <button
              className="trip-primary"
              type="button"
              data-testid="journey-save-continue"
              onClick={() => onSave(goal, target, specialty, 'zero')}
            >
              <span>{t('ذخیره و ادامه', 'Save & continue')}</span>
              <Arrow size={19} />
            </button>
            <button className="trip-text" type="button" onClick={cancel}>
              {t('انصراف', 'Cancel')}
            </button>
          </div>
        ) : (
          <div className="trip-newcomer-choices" data-testid="journey-newcomer-choices">
            <h3>{t('چطور می‌خواهی شروع کنی؟', 'How would you like to start?')}</h3>
            <button
              className="trip-primary"
              type="button"
              data-testid="journey-start-zero"
              onClick={() => onSave(goal, target, specialty, 'zero')}
            >
              <Play size={18} fill="currentColor" />
              <span>{t('شروع از صفر', 'Start from zero')}</span>
              <Arrow size={19} />
            </button>

            <div className="trip-choice-grid">
              <button
                className="trip-choice-btn"
                type="button"
                data-testid="journey-start-placement"
                onClick={() => onSave(goal, target, specialty, 'placement')}
              >
                <PencilLine size={18} />
                <span>
                  <strong>{t('تعیین سطح تطبیقی چندپرسشی', 'Adaptive Multi-Question Placement')}</strong>
                  <small>{t('کشف پیش‌نیازهای ضعیف بدون عبور اشتباه', 'Find weak prerequisites with no false skips')}</small>
                </span>
              </button>

              <button
                className={`trip-choice-btn${freeOpen ? ' active' : ''}`}
                type="button"
                aria-expanded={freeOpen}
                data-testid="journey-start-free"
                onClick={() => setFreeOpen((open) => !open)}
              >
                <Compass size={18} />
                <span>
                  <strong>{t('انتخاب آزاد فصل و شاخه', 'Choose chapter & branch freely')}</strong>
                  <small>{t('خاک، آب، راه، سازه یا کنکور', 'Soil, Water, Roads, Structures or Konkoor')}</small>
                </span>
              </button>
            </div>

            {freeOpen && (
              <div className="trip-free-picker" data-testid="journey-free-picker">
                {previewBranches.length > 2 && (
                  <div className="trip-branch-bar" role="group" aria-label={t('فیلتر شاخه', 'Filter branch')}>
                    {previewBranches.map((bId) => (
                      <button
                        key={bId}
                        type="button"
                        aria-pressed={freeBranch === bId}
                        className={freeBranch === bId ? 'active' : ''}
                        onClick={() => setFreeBranch(bId)}
                      >
                        {bId !== 'all' && DISCIPLINE_BRANCHES[bId].parallel && (
                          <GitBranch size={13} aria-hidden="true" />
                        )}
                        <span>
                          {bId === 'all'
                            ? t('همه', 'All')
                            : DISCIPLINE_BRANCHES[bId].shortLabel[i]}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <label className="trip-free-select">
                  <span>{t('فصل شروع را انتخاب کن:', 'Pick your starting chapter:')}</span>
                  <select
                    aria-label={t('انتخاب آزاد فصل', 'Free chapter selection')}
                    value={freeStageIdx}
                    onChange={(e) => setFreeStageIdx(Number(e.target.value))}
                  >
                    {filteredFreeStages.map(({ stage, stageIndex, branchId }) => (
                      <option key={stageIndex} value={stageIndex}>
                        {t(
                          `فصل ${n(stageIndex + 1)} (${DISCIPLINE_BRANCHES[branchId].shortLabel[0]}) — ${stage.title[0]}`,
                          `Ch ${stageIndex + 1} (${DISCIPLINE_BRANCHES[branchId].shortLabel[1]}) — ${stage.title[1]}`
                        )}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  className="trip-secondary-cta"
                  data-testid="journey-confirm-free"
                  onClick={() => {
                    if (!selectedFreeStage) return;
                    onSave(
                      goal,
                      target,
                      specialty,
                      'free',
                      selectedFreeStage.ids[0],
                      freeStageIdx
                    );
                  }}
                >
                  <Compass size={17} />
                  <span>
                    {t(
                      `ورود مستقیم به «${selectedFreeStage?.title[0] ?? ''}»`,
                      `Jump straight into "${selectedFreeStage?.title[1] ?? ''}"`
                    )}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        <small className="trip-setup-footnote">
          {isSignedIn
            ? t(
                'پیشرفتت به حساب کاربری‌ات همگام می‌شود و در صورت قطع شبکه، آفلاین ذخیره و خودکار ارسال خواهد شد.',
                'Your progress syncs to your student account and queues safely offline if your connection drops.'
              )
            : t(
                'پیشرفت فعلاً روی این مرورگر ذخیره می‌شود. هر زمان وارد حساب کاربری شوی، می‌توانی با تأیید خودت آن را منتقل و روی دستگاه‌های دیگر ادامه دهی.',
                'Progress stays on this browser for now. Sign in anytime to migrate it with your confirmation and continue on other devices.'
              )}
        </small>
      </div>
    </div>
  );
}

function Roadmap({
  timedExam,
  focus,
  onAccount,
  placement,
  resumeLesson,
  p,
  commit,
  langMode,
  configure,
  start,
  move,
  examTab,
  setExamTab,
  masteryStore,
  onUpdateMasteryStore,
  motivationStore,
  onUpdateMotivationStore,
  cityStore,
  onUpdateCityStore,
  onApplyPlacement,
  openPlacementOnMount,
  onClearOpenPlacement,
  selectedInteractiveId,
  onOpenInteractiveLab,
  onClearInteractiveLab,
  selectedArshadYear,
  selectedArshadSubject,
  bankPosition,
  profileSync,
  profileBackup,
  openArshadYear,
  selectedCustomSubject,
  onDrillCustomSubject,
  onClearCustomSubject,
  onCustomExamComplete,
  onMockExamComplete,
  selectedPracticeSubject,
  onOpenQuickPractice,
  onClearPracticeSubject,
  onOpenExamSubject,
  onOpenReverseTarget,
  owner,
  activeStageIndex,
  onSelectStage,
  focusedNodeId,
  returnHighlightNodeId,
  onFocusNode,
  onOpenInFrame2D,
}: {
  p: Progress;
  timedExam: ExamController;
  focus: FocusController;
  onAccount: () => void;
  placement: () => void;
  resumeLesson?: { run: Run; index: number; launch: () => void };
  commit: (progress: Progress, attempt?: JourneyAttemptEvent) => void;
  langMode: LangMode;
  configure: (chooseStart?: boolean) => void;
  move: (id: string) => void;
  start: (run: Run) => void;
  examTab: JourneyExamTab;
  setExamTab: NavigateJourney;
  masteryStore: MasteryNotebookStore;
  onUpdateMasteryStore: (store: MasteryNotebookStore) => void;
  motivationStore: MotivationStore;
  onUpdateMotivationStore: (store: MotivationStore) => void;
  cityStore: CityStore;
  onUpdateCityStore: (store: CityStore) => void;
  onApplyPlacement: (report: AdaptivePlacementReport, nextStore: MasteryNotebookStore) => void;
  openPlacementOnMount: boolean;
  onClearOpenPlacement: () => void;
  selectedInteractiveId: string | null;
  onOpenInteractiveLab: (exerciseId?: string) => void;
  onClearInteractiveLab: () => void;
  bankPosition?: BankPosition;
  profileSync?: React.ReactNode;
  profileBackup?: React.ReactNode;
  selectedArshadYear: ArshadExamYear['year'];
  selectedArshadSubject: ArshadSubjectId | 'all';
  openArshadYear: (year: ArshadExamYear['year'], subject?: ArshadSubjectId | 'all') => void;
  selectedCustomSubject: ArshadSubjectId | null;
  onDrillCustomSubject: (subjectId: ArshadSubjectId) => void;
  onClearCustomSubject: () => void;
  onCustomExamComplete: (payload: CustomExamCompletionPayload) => void;
  onMockExamComplete: (payload: MockExamCompletionPayload) => void;
  selectedPracticeSubject: ArshadSubjectId | 'all' | null;
  onOpenQuickPractice: (subjectId?: ArshadSubjectId | 'all') => void;
  onClearPracticeSubject: () => void;
  onOpenExamSubject: (subjectId: ArshadSubjectId, phase?: ExamRoadmapPhase) => void;
  onOpenReverseTarget: (target: ReverseDeepLink) => void;
  owner: string | null | undefined;
  activeStageIndex: number;
  onSelectStage: (stageIndex: number) => void;
  focusedNodeId: string | null;
  returnHighlightNodeId: string | null;
  onFocusNode: (nodeId: string) => void;
  onOpenInFrame2D?: (model: import('../../lib/structural/frame2d_engine').FrameModel) => void;
}) {
  const [now, update] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => update(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const summary = useMemo(() => plan(p, now), [p, now]);
  const { finished, total, mistakes, due } = summary;
  const stages = useMemo(() => stagesFor(p.goal, p.specialty), [p.goal, p.specialty]);
  const stagesMeta = useMemo(() => buildStageMetadataList(p, now), [p, now]);
  const rec = useMemo(() => buildDailyRecommendation(p, now), [p, now]);
  const built = stagesMeta.filter((s) => s.built).length;

  const fa = langMode !== 'en';
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en');
  const Forward = fa ? ChevronLeft : ChevronRight;

  const startMission = (missionId: string, stageIndex: number) =>
    start({
      mode: 'lesson',
      items: missionItems(missionId),
      originNodeId: missionId,
      originStageIndex: stageIndex,
    });

  const startReview = (items: Item[], originNodeId?: string, originStageIndex?: number) =>
    start({
      mode: 'review',
      items: items.slice(0, 5),
      originNodeId,
      originStageIndex,
    });

  const launchNode = (node: NodeMetadata) => {
    if (!node.clickable) return;
    onFocusNode(node.id);
    if (node.status === 'review') {
      const items = [...mistakes, ...due].filter(item => item.id === node.id);
      if (items.length) return startReview(items, node.id, node.stageIndex);
    }
    startMission(node.id, node.stageIndex);
  };

  const sprint = () =>
    start({
      mode: 'sprint',
      items: sprintItems(p.goal, p.specialty),
      originStageIndex: activeStageIndex,
    });

  const handlePrimaryRecommendation = () => {
    start({
      mode: rec.mode,
      items: rec.items,
      originNodeId: rec.missionId,
      originStageIndex: rec.stageIndex,
    });
  };

  const launchRemedialMission = (missionId: string) => {
    const stIdx = Math.max(0, stages.findIndex((s) => s.ids.includes(missionId)));
    startMission(missionId, stIdx);
  };

  const handleLaunchSessionMode = (modeId: StudySessionModeId) => {
    switch (modeId) {
      case 'daily':
        handlePrimaryRecommendation();
        return;
      case 'deep': {
        const targetStage = stages[activeStageIndex] ?? stages[0];
        const deepItems = targetStage
          ? targetStage.ids.flatMap((id) => missionItems(id)).slice(0, 4)
          : rec.items;
        start({
          mode: 'lesson',
          items: deepItems.length > 0 ? deepItems : rec.items,
          originNodeId: targetStage?.ids[0] ?? rec.missionId,
          originStageIndex: activeStageIndex,
        });
        return;
      }
      case 'quick_review':
        if (due.length > 0) {
          startReview(due, rec.missionId, activeStageIndex);
        } else if (mistakes.length > 0) {
          startReview(mistakes, rec.missionId, activeStageIndex);
        } else {
          setExamTab('quick_practice');
        }
        return;
      case 'mistake_repair': {
        const notebookItems = repairItems(masteryStore.mistakes);
        if (notebookItems.length > 0) {
          startReview(notebookItems, notebookItems[0].id, activeStageIndex);
        } else if (mistakes.length > 0) {
          startReview(mistakes, rec.missionId, activeStageIndex);
        } else {
          handlePrimaryRecommendation();
        }
        return;
      }
      case 'speed':
        sprint();
        return;
      case 'free':
        setExamTab('roadmap');
        return;
      case 'execution':
        onOpenInteractiveLab();
        return;
      case 'arshad':
        if (p.goal === 'exam') {
          openArshadYear(1405);
        } else {
          setExamTab('reverse_engineering');
        }
        return;
    }
  };

  const isExamGoal = p.goal === 'exam';
  const streak = computeStreakWithRestDays(p, motivationStore, now).effectiveStreak;

  // Live cross-module pulse: refreshes when switching tabs or updating progress
  const [savedArcadeXp, setSavedArcadeXp] = useState(0);
  const reverseProgress = useMemo(() => loadReverseProgress(owner), [owner, examTab, savedArcadeXp, now]);
  const localXp = reverseProgress.memoryArcade?.xp ?? 0;
  useEffect(() => {
    if (!owner || !localXp) return;
    const source = arcadeXpSource(owner);
    if (!source || (p.study?.arcadeXp?.[source] ?? 0) >= localXp) return;
    commit({ ...p, study: mergeStudy(p.study, { arcadeXp: { [source]: localXp } }) });
  }, [owner, localXp, p, commit]);

  const crossPulse: JourneyCrossPulse = useMemo(() => {
    const practiceState = readPracticeState(defaultSourceForGoal(p.goal), owner);
    const practiceOverview = computePracticeOverview(
      practiceState,
      practiceState.lastSourceFilter,
      now
    );
    const plannerCfg = p.study?.planner ?? readPlannerConfig(owner, p.specialty);
    const smartPlan = buildSmartKonkoorPlan(plannerCfg, p, masteryStore, now, due.length);
    const topBlock = smartPlan.todayBlocks.find(
      (b) => b.kind === 'study' && b.subjectId !== 'review'
    );
    const topPlannedSubject = topBlock
      ? {
          subjectId: topBlock.subjectId as ArshadSubjectId,
          titleFa: topBlock.titleFa,
          titleEn: topBlock.titleEn,
          minutes: topBlock.minutes,
        }
      : null;

    return buildJourneyCrossPulse({
      journey: p,
      masteryStore,
      reverseProgress,
      practice: {
        dueCount: practiceOverview.due,
        mistakesCount: practiceOverview.mistakes + practiceOverview.slow,
        masteredCount: practiceOverview.mastered,
        totalCards: practiceOverview.total,
      },
      topPlannedSubject,
    });
  }, [owner, reverseProgress, p, masteryStore, due.length, now]);

  return (
    <>
      <div className="jy-navigation">
        <JourneyDock page={examTab} go={setExamTab} lang={langMode}/>
        {examTab !== 'focus' && examTab !== 'reverse_engineering' && <JourneyLinks page={examTab} go={setExamTab} lang={langMode}/>}
      </div>
      <Suspense fallback={<p role="status" className="jy-loading">{t('در حال بارگیری…', 'Loading…')}</p>}>
        <div key={examTab} className="jy-screen" data-page={examTab}>
        {examTab === 'today' ? (
          <TodayPlan p={p} now={now} lang={langMode} rec={rec} summary={summary}
            streak={streak} greet={motivationStore.messagesEnabled} save={commit}
            configure={() => configure()} resume={resumeLesson} onContinue={resumeLesson?.launch ?? handlePrimaryRecommendation}
            onReview={() => startReview(due, due[0]?.id, activeStageIndex)}
            onMistakes={() => mistakes.length ? startReview(mistakes, mistakes[0].id, activeStageIndex) : setExamTab('mastery_mistakes')}
            onPlacement={placement} chapter={stagesMeta[summary.chapter]} onLaunchNode={launchNode}
            onCourse={() => setExamTab('roadmap', 'exam')}
            onPath={() => {
              onSelectStage(summary.chapter);
              if (summary.next) onFocusNode(summary.next);
              setExamTab('roadmap', 'bridge');
            }}
            onPractice={() => setExamTab('custom_exam')}
            onExam={() => openArshadYear(selectedArshadYear, 'all')}
            onPlanner={() => setExamTab('smart_planner')}
            crossPulse={crossPulse}
            onReverse={onOpenReverseTarget}
            onQuickPractice={() => onOpenQuickPractice('all')}
            onOpenSubjectRoadmap={onOpenExamSubject}/>
        ) : examTab === 'focus' ? (
          <FocusRoom lang={langMode} timer={focus} records={p.study?.focus}
            study={resumeLesson?.launch ?? handlePrimaryRecommendation}
            practice={() => onOpenQuickPractice('all')}
            plannedHint={crossPulse.topPlannedSubject}
            onOpenReverseGames={() => onOpenReverseTarget(crossPulse.recommendedReverseLink)}
            onOpenPlanner={() => setExamTab('smart_planner')}>
            <FocusChoices lang={langMode} launch={handleLaunchSessionMode}/>
          </FocusRoom>
        ) : examTab === 'profile' ? (
          <div className="jy-profile">
            <ProfileAnalytics
              p={p}
              langMode={langMode}
              masteryStore={masteryStore}
              streak={streak}
              now={now}
              crossPulse={crossPulse}
              onOpenMastery={() => setExamTab('mastery_mistakes')}
              onOpenSubjectRoadmap={(subId) => onOpenExamSubject(subId, 'learn')}
              onDrillSubject={onDrillCustomSubject}
              onOpenReverse={onOpenReverseTarget}
              onOpenPlanner={() => setExamTab('smart_planner')}
              onOpenQuickPractice={() => onOpenQuickPractice('all')}
              onAction={(action) => {
                if (action === 'review') startReview(due, due[0]?.id, activeStageIndex);
                else if (action === 'mistakes') mistakes.length ? startReview(mistakes, mistakes[0].id, activeStageIndex) : setExamTab('mastery_mistakes');
                else if (action === 'placement') placement();
                else if (action === 'focus') setExamTab('focus');
                else if (action === 'exam') setExamTab('arshad_archive');
                else setExamTab('roadmap');
              }}
            />
            <section className="jy-panel">
              <div className="jy-profile-head">
                <h2>{t('تنظیمات مسیر و حساب', 'Path & account settings')}</h2>
              </div>
              <button className="jy-row" onClick={() => configure()}><Target/><strong>{t('تنظیم هدف روزانه', 'Edit daily goal')}</strong><Forward/></button>
              <button className="jy-row" onClick={() => configure(true)}><Map/><strong>{t('انتخاب مسیر و فصل', 'Choose path and chapter')}</strong><Forward/></button>
              <button className="jy-row" onClick={placement}><PencilLine/><strong>{t('تعیین سطح تطبیقی', 'Adaptive placement')}</strong><Forward/></button>
              <button className="jy-row" onClick={onAccount}><GraduationCap/><strong>{t('حساب و میز مطالعه', 'Account & study desk')}</strong><Forward/></button>
            </section>
            {profileSync}
            {profileBackup}
            <SavedQuestions p={p} commit={commit} fa={fa} open={items => startReview(items)}/>
            <OmranCCompanionBanner p={p} langMode={langMode} motivationStore={motivationStore}
              onUpdateMotivationStore={onUpdateMotivationStore}
              onOpenMotivationHub={() => setExamTab('omran_motivation')} now={now}/>
          </div>
        ) : examTab === 'mastery_mistakes' ? (
          <MasteryAndMistakesHub
            p={p}
            langMode={langMode}
            store={masteryStore}
            onUpdateStore={onUpdateMasteryStore}
            onApplyPlacement={onApplyPlacement}
            onLaunchSessionMode={handleLaunchSessionMode}
            onLaunchRemedialMission={launchRemedialMission}
            onRepairMistake={(entry) => {
              const items = repairItems([{ ...entry, resolved: false }]);
              if (items.length) startReview(items, items[0].id, activeStageIndex);
              else if (entry.remedialExerciseId) onOpenInteractiveLab(entry.remedialExerciseId);
            }}
            onLaunchInteractiveLab={(exerciseId) => onOpenInteractiveLab(exerciseId)}
            onOpenReverse={onOpenReverseTarget}
            onOpenSubjectRoadmap={(subId) => onOpenExamSubject(subId, 'learn')}
            onDrillSubject={onDrillCustomSubject}
            initialOpenPlacement={openPlacementOnMount}
            onClearInitialPlacement={onClearOpenPlacement}
          />
        ) : examTab === 'smart_planner' ? (
          <SmartPlannerPanel
            p={p}
            langMode={langMode}
            masteryStore={masteryStore}
            dueReviewCount={due.length}
            now={now}
            onSaveExamDate={(examDate) => commit({ ...p, examDate })}
            onSavePlannerConfig={(planner) => commit({ ...p, study: mergeStudy(p.study, { planner }) })}
            onOpenFocus={() => setExamTab('focus')}
            onOpenExam={() => setExamTab('arshad_archive')}
            onDrillSubject={onDrillCustomSubject}
            onOpenSubjectRoadmap={(subId) => onOpenExamSubject(subId, 'learn')}
            onOpenReverse={onOpenReverseTarget}
            onOpenProfile={() => setExamTab('profile')}
            onOpenMistakes={() =>
              mistakes.length
                ? startReview(mistakes, mistakes[0].id, activeStageIndex)
                : setExamTab('mastery_mistakes')
            }
            onOpenReview={() => startReview(due, due[0]?.id, activeStageIndex)}
          />
        ) : examTab === 'custom_exam' ? (
          <CustomExamBuilder
            langMode={langMode}
            initialSubject={selectedCustomSubject}
            onClearInitialSubject={onClearCustomSubject}
            onOpenArchive={() => setExamTab('arshad_archive')}
            onOpenMistakes={() => setExamTab('mastery_mistakes')}
            onOpenSubjectRoadmap={(subId) => onOpenExamSubject(subId, 'learn')}
            onOpenReverse={onOpenReverseTarget}
            onComplete={onCustomExamComplete}
          />
        ) : examTab === 'omran_motivation' ? (
          <OmranCMotivationHub
            p={p}
            langMode={langMode}
            masteryStore={masteryStore}
            motivationStore={motivationStore}
            onUpdateMotivationStore={onUpdateMotivationStore}
            onNavigate={(page) => setExamTab(page)}
          />
        ) : examTab === 'capstone_city' ? (
          <CapstoneAndCityHub
            p={p}
            langMode={langMode}
            masteryStore={masteryStore}
            cityStore={cityStore}
            onUpdateCityStore={onUpdateCityStore}
            onOpenInteractiveLab={(exerciseId) => onOpenInteractiveLab(exerciseId)}
            onStartMission={launchRemedialMission}
            onOpenInFrame2D={onOpenInFrame2D}
            onNavigate={(page) => setExamTab(page)}
          />
        ) : examTab === 'interactive_labs' ? (
          <InteractiveExerciseHub
            start={start}
            openYear={openArshadYear}
            p={p}
            commit={commit}
            langMode={langMode}
            initialExerciseId={selectedInteractiveId}
            onClearInitialExercise={onClearInteractiveLab}
            onNavigate={(page) => setExamTab(page)}
          />
        ) : examTab === 'quick_practice' ? (
          <QuickPracticeStudio
            langMode={langMode}
            goal={p.goal}
            initialSubject={selectedPracticeSubject}
            onClearInitialSubject={onClearPracticeSubject}
            onOpenSubjectRoadmap={(subId) => onOpenExamSubject(subId, 'learn')}
            onOpenCustomExam={(subId) => subId ? onDrillCustomSubject(subId) : setExamTab('custom_exam')}
            onOpenReverse={onOpenReverseTarget}
            onOpenMistakes={() => setExamTab('mastery_mistakes')}
          />
        ) : examTab === 'reverse_engineering' ? (
          <ErrorBoundary>
            <Suspense
              fallback={
                <div className="rounded-2xl border border-[#D5E3EE] bg-white p-8 text-center text-sm font-medium text-[#516B7E] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#9AC0DC]">
                  {t('در حال بارگذاری مهندسی معکوس…', 'Loading Reverse Engineering Hub...')}
                </div>
              }
            >
              <KonkoorReverseHub
                onArcadeXp={setSavedArcadeXp}
                langMode={langMode}
                examDate={p.examDate ?? undefined}
                onUpdateExamDate={(date) => commit({ ...p, examDate: date || null })}
                onOpenArchive={() => setExamTab('arshad_archive')}
                onPractice={item => start({ mode: 'review', items: [item] })}
              />
            </Suspense>
          </ErrorBoundary>
        ) : examTab === 'arshad_archive' ? (
          <Arshad1264ExamCenter
            langMode={langMode}
            history={p.study?.history ?? []}
            mockHistory={p.study?.mockHistory}
            mockSeenIds={p.study?.mockSeenIds}
            onMockComplete={onMockExamComplete}
            practice={{ p, commit, fa, returnTo: bankPosition, open: (item, position) => {
              start({ mode: 'review', items: [item], bankPosition: position });
            } }}
            controller={timedExam}
            initialYear={selectedArshadYear}
            initialSubject={selectedArshadSubject}
            onBackToRoadmap={() => setExamTab('roadmap', {
              view: 'exam',
              ...(selectedArshadSubject !== 'all' ? { examSubject: selectedArshadSubject } : {}),
            })}
            onOpenSubjectRoadmap={(subId) => onOpenExamSubject(subId, 'learn')}
            onOpenReverse={onOpenReverseTarget}
            onOpenMistakes={() => setExamTab('mastery_mistakes')}
            onOpenCustomExam={(subId) => subId ? onDrillCustomSubject(subId) : setExamTab('custom_exam')}
            onStartMission={(missionId) => {
              const stIdx = Math.max(0, stages.findIndex((s) => s.ids.includes(missionId)));
              startMission(missionId, stIdx);
            }}
          />
        ) : (
          <ExamRoadmap
            p={p}
            now={now}
            lang={langMode}
            start={start}
            openYear={openArshadYear}
            drill={onDrillCustomSubject}
            planner={() => setExamTab('smart_planner')}
            placement={placement}
            mistakesHub={() => setExamTab('mastery_mistakes')}
            reverseEngineering={() => setExamTab('reverse_engineering')}
            openReverse={onOpenReverseTarget}
            openQuickPractice={(subId) => onOpenQuickPractice(subId)}
            resume={resumeLesson?.launch}
          >
            <BridgeChapterMap
              p={p}
              now={now}
              langMode={langMode}
              stagesMeta={stagesMeta}
              activeStageIndex={activeStageIndex}
              onSelectStage={onSelectStage}
              focusedNodeId={focusedNodeId}
              returnHighlightNodeId={returnHighlightNodeId}
              onFocusNode={onFocusNode}
              onStartRun={start}
              onMoveStartAt={(missionId) => {
                move(missionId);
                const idx = stages.findIndex((s) => s.ids.includes(missionId));
                if (idx >= 0) onSelectStage(idx);
              }}
              mistakes={mistakes}
              due={due}
              finishedCount={finished.length}
              totalCount={total}
              builtPanels={built}
              onSprint={sprint}
              isExamGoal={isExamGoal}
              onOpenArshadYear={openArshadYear}
              onOpenInteractiveLab={onOpenInteractiveLab}
              onLaunchNode={launchNode}
            />
          </ExamRoadmap>
        )}
        </div>
      </Suspense>
    </>
  );
}

export function JourneyView(chrome: JourneyChrome) {
  const { langMode } = chrome;
  const session = useOptionalAccountSession();
  if (session?.status === 'loading') return <p role="status">{langMode === 'en' ? 'Loading…' : 'در حال بارگیری…'}</p>;
  const owner = session?.status === 'signed_in' ? session.user?.id : null;
  return <StudentJourney key={owner ?? 'guest'} {...chrome} />;
}

function StudentJourney(chrome: JourneyChrome) {
  const { langMode } = chrome;
  const {
    progress: stored,
    isSignedIn,
    authEnabled,
    accountEmail,
    syncPhase,
    pendingCount,
    lastSyncedAt,
    syncError,
    conflictMergedNotice,
    storageWarning: unsaved,
    guestMigration,
    commitProgress: commit,
    restoreBackupProgress,
    retrySync,
    dismissConflictNotice,
  } = useJourneySync();

  // The initial recommendation is a preview until the first student action.
  const [preview] = useState(() => initialProgress('exam', 4));
  const p = stored ?? preview;
  const waiting = !stored && isSignedIn && syncPhase === 'loading';
  const [config, configure] = useState(false);
  const [chooseStart, setChooseStart] = useState(false);
  const owner = useJourneyOwner();
  const [resume, setResume] = useState(() => readSession(owner));
  const [run, setRun] = useState<Run | null>(() => {
    // Back leaves a resumable draft. Reload should preserve the screen the student returned to.
    const state = typeof window !== 'undefined' ? window.history.state : null;
    if (!state?.lesson && (state?.journeyPage === 'reverse_engineering' || state?.journeyPage === 'roadmap')) return null;
    return resume?.run ?? null;
  });
  const [resumePlacement] = useState(() => !!readPlacement(owner));
  const [resumeCustomExam] = useState(() => !!readCustomExamDraft(owner));
  const timedExam = useTimedExam(waiting ? null : p, commit);
  const focus = useFocusTimer(owner, waiting ? null : p, commit);
  const [examTab, setExamTab] = useJourneyPage(
    timedExam.draft && !timedExam.draft.finishedAt ? 'arshad_archive' : resumeCustomExam ? 'custom_exam'
      : resumePlacement ? 'mastery_mistakes'
      : focus.draft && focus.draft.state !== 'done' ? 'focus' : 'today'
  );
  const masteryStore = p?.study?.notebook ?? emptyMasteryStore();
  const setMasteryStore = (notebook: MasteryNotebookStore) => {
    commit({ ...p, study: { ...p.study, notebook } });
  };
  const [localMotivationFallback, setLocalMotivationFallback] = useState<MotivationStore>(() =>
    readMotivationStore(owner)
  );
  const [localCityFallback, setLocalCityFallback] = useState<CityStore>(() => readCityStore(owner));
  const motivationStore: MotivationStore = p?.study?.motivation ?? localMotivationFallback;
  const cityStore: CityStore = p?.study?.city ?? localCityFallback;

  const updateMotivationStore = (next: MotivationStore) => {
    saveMotivationStore(next, owner);
    setLocalMotivationFallback(next);
    commit({ ...p, study: mergeStudy(p.study, { motivation: next }) });
  };
  const updateCityStore = (next: CityStore) => {
    saveCityStore(next, owner);
    setLocalCityFallback(next);
    commit({ ...p, study: mergeStudy(p.study, { city: next }) });
  };

  // Auto-hydrate any pre-existing local motivation/city progress into synced p.study once loaded.
  useEffect(() => {
    if (waiting || !p) return;
    const patch: NonNullable<Progress['study']> = {};
    if (!p.study?.motivation) {
      const localMot = readMotivationStore(owner);
      const defMot = emptyMotivationStore();
      if (JSON.stringify(localMot) !== JSON.stringify(defMot)) {
        patch.motivation = localMot;
      }
    }
    if (!p.study?.city) {
      const localCity = readCityStore(owner);
      const defCity = emptyCityStore();
      if (JSON.stringify(localCity) !== JSON.stringify(defCity)) {
        patch.city = localCity;
      }
    }
    if (patch.motivation || patch.city) {
      commit({ ...p, study: mergeStudy(p.study, patch) });
    }
  }, [waiting, owner, p, commit]);
  const [openPlacementOnMount, setOpenPlacementOnMount] = useState(resumePlacement);
  const [selectedInteractiveId, setSelectedInteractiveId] = useState<string | null>(null);
  const [bankPosition, setBankPosition] = useState<BankPosition | undefined>(resume?.run.bankPosition);
  const [selectedArshadYear, setSelectedArshadYear] = useState<ArshadExamYear['year']>(1405);
  const [selectedArshadSubject, setSelectedArshadSubject] = useState<ArshadSubjectId | 'all'>('all');
  const [selectedCustomSubject, setSelectedCustomSubject] = useState<ArshadSubjectId | null>(null);
  const [selectedPracticeSubject, setSelectedPracticeSubject] = useState<ArshadSubjectId | 'all' | null>(null);

  const initialChapter = useMemo(() => (p ? plan(p, new Date()).chapter : 0), [p]);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(initialChapter);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const [returnHighlightNodeId, setReturnHighlightNodeId] = useState<string | null>(null);

  const fa = langMode !== 'en';

  const openArshadYear = (
    year: ArshadExamYear['year'],
    subject: ArshadSubjectId | 'all' = 'all'
  ) => {
    setBankPosition(undefined);
    setSelectedArshadYear(year);
    setSelectedArshadSubject(subject);
    setExamTab('arshad_archive');
  };

  const openInteractiveLab = (exerciseId?: string) => {
    setSelectedInteractiveId(exerciseId ?? null);
    setExamTab('interactive_labs');
  };

  const handleDrillCustomSubject = (subjectId: ArshadSubjectId) => {
    setSelectedCustomSubject(subjectId);
    setExamTab('custom_exam');
  };

  const openExamSubject = (subjectId: ArshadSubjectId, phase: ExamRoadmapPhase = 'learn') => {
    setExamTab('roadmap', { view: 'exam', examSubject: subjectId, examPhase: phase });
  };

  const openReverseTarget = (target: ReverseDeepLink) => {
    setExamTab('reverse_engineering', {
      reverseTab: target.tab,
      reverseSubject: target.subject,
      reverseGameDomain: target.gameDomain,
    });
  };

  const openQuickPracticeSubject = (subjectId: ArshadSubjectId | 'all' = 'all') => {
    setSelectedPracticeSubject(subjectId);
    setExamTab('quick_practice');
  };

  const handleCustomExamComplete = ({
    questions,
    selections,
    report: customReport,
    elapsedSeconds,
  }: CustomExamCompletionPayload) => {
    if (!p || questions.length === 0) return;
    const completedAt = new Date().toISOString();
    const subjectsInExam = [...new Set(questions.map((q) => q.subjectId))];
    const scopeSubjectId = subjectsInExam.length === 1 ? subjectsInExam[0] : 'all';
    const subjectPercents: Partial<Record<ArshadSubjectId, number>> = {};
    for (const sid of subjectsInExam) {
      const subQs = questions.filter((q) => q.subjectId === sid);
      let c = 0;
      let w = 0;
      for (const q of subQs) {
        const picked = selections[q.id];
        if (picked === undefined) continue;
        if (picked === q.correctChoice) c += 1;
        else w += 1;
      }
      subjectPercents[sid] = customReport.negativeMarking
        ? computeSanjeshPercent(c, w, subQs.length)
        : Math.round((c / Math.max(1, subQs.length)) * 1000) / 10;
    }

    const attemptRecord = {
      id: `ce_${Date.now().toString(36)}`,
      year: questions[0].year,
      scopeSubjectId,
      completedAt,
      elapsedSeconds: Math.min(86400, Math.max(1, elapsedSeconds)),
      total: customReport.total,
      correct: customReport.correct,
      wrong: customReport.wrong,
      blank: customReport.blank,
      overallPercent: customReport.netPercent,
      subjectPercents,
    } as const;

    const nextNotebook = addExamMistakes(masteryStore, attemptRecord, customReport.wrongQuestionIds);
    const nextHistory = [attemptRecord, ...(p.study?.history ?? [])].slice(0, 60);
    commit({
      ...p,
      study: {
        ...p.study,
        history: nextHistory,
        notebook: nextNotebook,
      },
    });
  };

  const handleMockExamComplete = ({
    record,
    seenIds,
    wrongOfficialIds,
  }: MockExamCompletionPayload) => {
    if (!p) return;
    let nextNotebook = masteryStore;
    if (wrongOfficialIds.length > 0) {
      const syntheticAttempt = {
        id: record.id,
        year: 1405 as const,
        scopeSubjectId: record.focusSubjectId,
        completedAt: record.completedAt,
        elapsedSeconds: Math.min(86400, Math.max(1, record.elapsedSeconds)),
        total: record.total,
        correct: record.correct,
        wrong: record.wrong,
        blank: record.blank,
        overallPercent: record.overallPercent,
        subjectPercents: record.subjectPercents,
      };
      nextNotebook = addExamMistakes(masteryStore, syntheticAttempt, wrongOfficialIds);
    }
    commit({
      ...p,
      study: mergeStudy(p.study, {
        mockHistory: [record],
        mockSeenIds: seenIds,
        ...(wrongOfficialIds.length > 0 ? { notebook: nextNotebook } : {}),
      }),
    });
  };

  const handleApplyPlacement = (
    report: AdaptivePlacementReport,
    nextStore: MasteryNotebookStore
  ) => {
    if (!p) return;
    const answeredAt = new Date().toISOString();
    const attempts: JourneyAttemptEvent[] = report.placedMissionIds.map(itemId => ({
      attemptId: createJourneyAttemptId(), itemId, slot: 1, mode: 'placement', ok: true, answeredAt,
    }));
    const updated = applyAttemptEvents(p, attempts);
    commit({ ...updated, study: { ...p.study, notebook: nextStore } }, attempts);
  };

  // Clamp activeStageIndex if track changes
  useEffect(() => {
    if (!p) return;
    const stages = stagesFor(p.goal, p.specialty);
    if (activeStageIndex >= stages.length) {
      setActiveStageIndex(plan(p, new Date()).chapter);
    }
  }, [p, activeStageIndex]);

  useEffect(() => {
    const back = () => {
      if (location.pathname !== '/journey' || history.state?.lesson) return;
      configure(false);
      if (run) {
        setResume(readSession(owner));
        setRun(null);
      }
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, [run, owner]);

  // Only jump to top when opening setup, opening a session, or switching tabs —
  // NOT when returning from a session to a specific node on the bridge map!
  useEffect(() => {
    if (
      config ||
      run ||
      examTab === 'arshad_archive' ||
      examTab === 'mastery_mistakes' ||
      examTab === 'omran_motivation' ||
      examTab === 'capstone_city' ||
      examTab === 'interactive_labs' ||
      examTab === 'quick_practice' ||
      examTab === 'reverse_engineering' ||
      examTab === 'smart_planner' ||
      examTab === 'custom_exam'
    ) {
      window.scrollTo(0, 0);
    }
  }, [config, run, examTab]);

  const handleCloseSession = () => {
    // Resumed drafts can predate an expansion of the track. Prefer the stable mission ID.
    const origin = run?.originNodeId;
    const originStage = origin ? stagesFor(p.goal, p.specialty).findIndex(stage => stage.ids.includes(origin)) : -1;
    if (originStage >= 0) setActiveStageIndex(originStage);
    else if (run?.originStageIndex !== undefined) setActiveStageIndex(run.originStageIndex);
    if (run?.originNodeId) {
      setFocusedNodeId(run.originNodeId);
      setReturnHighlightNodeId(run.originNodeId);
    }
    setLocalMotivationFallback(p.study?.motivation ?? readMotivationStore(owner));
    if (history.state?.lesson) history.back();
    removeSafe(sessionKey(owner));
    setResume(null);
    setRun(null);
  };

  const closeSetup = () => {
    configure(false);
    if (history.state?.config) history.back();
  };

  const handleSelectStage = (idx: number) => {
    setActiveStageIndex(idx);
    setReturnHighlightNodeId(null);
  };

  const urgentSync = guestMigration || conflictMergedNotice ||
    (isSignedIn && syncPhase !== 'synced' && syncPhase !== 'syncing');
  const syncBar = <JourneySyncBar
        langMode={langMode}
        isSignedIn={isSignedIn}
        authEnabled={authEnabled}
        accountEmail={accountEmail}
        syncPhase={syncPhase}
        pendingCount={pendingCount}
        lastSyncedAt={lastSyncedAt}
        syncError={syncError}
        conflictMergedNotice={conflictMergedNotice}
        guestMigration={guestMigration}
        onRetrySync={() => void retrySync()}
        onDismissConflict={dismissConflictNotice}
        compact={Boolean(run)}
      />;

  const isWide =
    !config &&
    !!p &&
    !run &&
    (examTab === 'arshad_archive' || examTab === 'reverse_engineering');

  return (
    <div className={`trip${isWide ? ' trip-wide' : ''}`} dir={fa ? 'rtl' : 'ltr'}>
      {!run && <JourneyHeader chrome={chrome}/>}
      {urgentSync && syncBar}

      {!config && !waiting && (run || examTab !== 'focus') && <FocusMini timer={focus} fa={fa} open={() => {
        if (run) {
          setResume(readSession(owner));
          setRun(null);
        }
        setExamTab('focus');
      }}/>}
      {(unsaved || focus.failed) && (
        <p role="alert" className="trip-sync-notice error">
          {fa ? 'ذخیرهٔ محلی انجام نشد. فضای مرورگر را بررسی کن.' : 'Local progress could not be saved. Check browser storage.'}
        </p>
      )}
      {waiting ? (
        <p role="status">{fa ? 'در حال دریافت مسیر…' : 'Loading progress…'}</p>
      ) : config ? (
        <>
        {chooseStart && <button className="jy-cancel" onClick={closeSetup}>{fa ? 'بازگشت' : 'Back'}</button>}
        <Setup
          langMode={langMode}
          previous={chooseStart ? null : p}
          currentGoal={p.goal}
          isSignedIn={isSignedIn}
          cancel={closeSetup}
          onSave={(goal, target, specialty, startMode, chosenStartAt, chosenStageIndex) => {
            const nextProgress: Progress = p
              ? {
                  ...p,
                  goal,
                  target,
                  specialty,
                  startAt:
                    chosenStartAt ??
                    (goal === p.goal && specialty === p.specialty ? p.startAt : undefined),
                }
              : {
                  ...initialProgress(goal, target, specialty),
                  ...(chosenStartAt ? { startAt: chosenStartAt } : {}),
                };
            commit(nextProgress);
            if (chooseStart) {
              configure(false);
              history.replaceState({ journeyPage: examTab }, '');
            } else closeSetup();

            if (chosenStageIndex !== undefined) {
              setActiveStageIndex(chosenStageIndex);
              if (chosenStartAt) setFocusedNodeId(chosenStartAt);
            } else {
              setActiveStageIndex(plan(nextProgress, new Date()).chapter);
            }
            if (startMode === 'free') setExamTab('roadmap', 'bridge');
            if (chooseStart && startMode === 'zero') setExamTab('roadmap', goal === 'exam' ? 'exam' : 'bridge');
            if (startMode === 'placement') {
              setExamTab('mastery_mistakes');
              setOpenPlacementOnMount(true);
            }
          }}
        />
        </>
      ) : run ? (
        <Session
          key={`${run.mode}:${run.items.map((it) => `${it.id}.${it.slot}`).join(',')}`}
          run={run}
          resume={resume}
          p={p}
          commit={commit}
          langMode={langMode}
          close={handleCloseSession}
          onMasteryStoreChange={setMasteryStore}
          motivationStore={motivationStore}
          onMotivationStoreChange={updateMotivationStore}
          onOpenMistakes={() => {
            removeSafe(sessionKey(owner));
            setResume(null);
            setRun(null);
            setExamTab('mastery_mistakes');
          }}
          onOpenReverse={(target) => {
            removeSafe(sessionKey(owner));
            setResume(null);
            setRun(null);
            openReverseTarget(target);
          }}
        />
      ) : (
        <Roadmap
          timedExam={timedExam}
          focus={focus}
          resumeLesson={resume ? { run: resume.run, index: resume.index, launch: () => {
            const preserved = window.history.state?.examRoadmap
              ? { examRoadmap: window.history.state.examRoadmap }
              : {};
            window.history.pushState({ journeyPage: examTab, ...preserved, lesson: true }, '');
            setRun(resume.run);
          } } : undefined}
          onAccount={chrome.onAccount}
          placement={() => { setOpenPlacementOnMount(true); setExamTab('mastery_mistakes'); }}
          p={p}
          commit={commit}
          langMode={langMode}
          configure={(fresh = false) => {
            const preserved = window.history.state?.examRoadmap
              ? { examRoadmap: window.history.state.examRoadmap }
              : {};
            window.history.pushState({ journeyPage: examTab, ...preserved, config: true }, '');
            setChooseStart(fresh);
            configure(true);
          }}
          move={(id) => commit({ ...p, startAt: id })}
          start={(nextRun) => {
            const preserved = window.history.state?.examRoadmap
              ? { examRoadmap: window.history.state.examRoadmap }
              : {};
            window.history.pushState({ journeyPage: examTab, ...preserved, lesson: true }, '');
            setResume(null);
            setReturnHighlightNodeId(null);
            if (nextRun.bankPosition) setBankPosition(nextRun.bankPosition);
            setRun(nextRun);
          }}
          examTab={examTab}
          setExamTab={setExamTab}
          masteryStore={masteryStore}
          onUpdateMasteryStore={setMasteryStore}
          motivationStore={motivationStore}
          onUpdateMotivationStore={updateMotivationStore}
          cityStore={cityStore}
          onUpdateCityStore={updateCityStore}
          onApplyPlacement={handleApplyPlacement}
          openPlacementOnMount={openPlacementOnMount}
          onClearOpenPlacement={() => setOpenPlacementOnMount(false)}
          selectedInteractiveId={selectedInteractiveId}
          onOpenInteractiveLab={openInteractiveLab}
          onClearInteractiveLab={() => setSelectedInteractiveId(null)}
          bankPosition={bankPosition}
          profileSync={urgentSync ? null : syncBar}
          profileBackup={
            <JourneyBackupVaultCard
              p={p}
              langMode={langMode}
              owner={owner}
              isSignedIn={isSignedIn}
              onRestoreProgress={restoreBackupProgress}
              onOpenAccount={chrome.onAccount}
            />
          }
          selectedArshadYear={selectedArshadYear}
          selectedArshadSubject={selectedArshadSubject}
          openArshadYear={openArshadYear}
          selectedCustomSubject={selectedCustomSubject}
          onDrillCustomSubject={handleDrillCustomSubject}
          onClearCustomSubject={() => setSelectedCustomSubject(null)}
          onCustomExamComplete={handleCustomExamComplete}
          onMockExamComplete={handleMockExamComplete}
          selectedPracticeSubject={selectedPracticeSubject}
          onOpenQuickPractice={openQuickPracticeSubject}
          onClearPracticeSubject={() => setSelectedPracticeSubject(null)}
          onOpenExamSubject={openExamSubject}
          onOpenReverseTarget={openReverseTarget}
          owner={owner}
          activeStageIndex={activeStageIndex}
          onSelectStage={handleSelectStage}
          focusedNodeId={focusedNodeId}
          returnHighlightNodeId={returnHighlightNodeId}
          onFocusNode={(id) => setFocusedNodeId(id)}
          onOpenInFrame2D={chrome.onOpenInFrame2D}
        />
      )}
    </div>
  );
}
