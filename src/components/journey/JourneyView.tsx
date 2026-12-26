import { useJourneyOwner } from './useJourneyOwner';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  Clock,
  Compass,
  FileText,
  Flame,
  FlaskConical,
  GitBranch,
  GraduationCap,
  HardHat,
  Map,
  PencilLine,
  Play,
  RotateCcw,
  Ruler,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { ARSHAD_1264_EXAMS, type ArshadExamYear } from '../../data/arshad_1264_exams';
import { goals, specialties, stagesFor, type Goal, type Specialty } from '../../data/journey';
import type { StudySessionModeId } from '../../data/journey_phase4_catalog';
import { getBestAttemptByYear, toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import {
  readCityStore,
  type CityStore,
} from '../../lib/journey/capstone_city_engine';
import {
  emptyMasteryStore,
  type AdaptivePlacementReport,
  type MasteryNotebookStore,
} from '../../lib/journey/mastery_engine';
import {
  readMotivationStore,
  type MotivationStore,
} from '../../lib/journey/motivation_engine';
import {
  buildDailyRecommendation,
  buildStageMetadataList,
  classifyStageBranch,
  DISCIPLINE_BRANCHES,
  type DisciplineBranchId,
} from '../../lib/journey/phase1_plan';
import { repairItems } from '../../lib/journey/mistake_repair';
import { readSession, sessionKey, readPlacement } from '../../lib/journey/session_draft';
import { removeSafe } from '../../platform/safe_storage';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import { type Item } from '../../lib/journey/missions';
import {
  type Progress,
  type Target as GoalTarget,
  initialProgress,
  plan,
  missionItems,
  sprintItems,
} from '../../lib/journey/progress';
import { createJourneyAttemptId, applyAttemptEvents, type JourneyAttemptEvent } from '../../lib/journey/sync_merge';
import { lazyWithRetry } from '../../platform/lazy_import';
import { BilingualSubtitle } from '../BilingualSubtitle';
import { ErrorBoundary } from '../ErrorBoundary';
import { Arshad1264ExamCenter } from './Arshad1264ExamCenter';
import { BridgeChapterMap } from './BridgeChapterMap';
import { CapstoneAndCityHub } from './CapstoneAndCityHub';
import { Crossing } from './Crossing';
import { InteractiveExerciseHub } from './InteractiveExerciseHub';
import { JourneySyncBar } from './JourneySyncBar';
import { MasteryAndMistakesHub } from './MasteryAndMistakesHub';
import { OmranCCompanionBanner } from './OmranCCompanionBanner';
import { OmranCMotivationHub } from './OmranCMotivationHub';
import { QuickPracticeStudio } from './QuickPracticeStudio';
import { Session, type Run } from './Session';
import { useTimedExam, type ExamController } from './useTimedExam';
import { useJourneySync } from './useJourneySync';
import './journey.css';

const KonkoorReverseHub = lazyWithRetry(
  () => import('../konkoor-reverse/KonkoorReverseHub')
);

const icons = { exam: Target, engineer: HardHat, graduate: GraduationCap };

export type StartMode = 'zero' | 'placement' | 'free';

function Setup({
  langMode,
  previous,
  isSignedIn,
  onSave,
  cancel,
}: {
  langMode: LangMode;
  previous: Progress | null;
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
  const [goal, choose] = useState<Goal>(previous?.goal ?? 'exam');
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
          {(Object.keys(goals) as Goal[]).map((id) => {
            const Icon = icons[id];
            return (
              <button key={id} type="button" aria-pressed={goal === id} onClick={() => choose(id)}>
                <span className={'trip-mark ' + id}>
                  <Icon />
                </span>
                <span>
                  <strong>{goals[id].title[i]}</strong>
                  <small>{goals[id].description[i]}</small>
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

type JourneyExamTab =
  | 'roadmap'
  | 'mastery_mistakes'
  | 'omran_motivation'
  | 'capstone_city'
  | 'interactive_labs'
  | 'quick_practice'
  | 'reverse_engineering'
  | 'arshad_archive';

function Roadmap({
  timedExam,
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
  openArshadYear,
  activeStageIndex,
  onSelectStage,
  focusedNodeId,
  returnHighlightNodeId,
  onFocusNode,
}: {
  p: Progress;
  timedExam: ExamController;
  commit: (progress: Progress, attempt?: JourneyAttemptEvent) => void;
  langMode: LangMode;
  configure: () => void;
  move: (id: string) => void;
  start: (run: Run) => void;
  examTab: JourneyExamTab;
  setExamTab: (tab: JourneyExamTab) => void;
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
  selectedArshadYear: ArshadExamYear['year'];
  openArshadYear: (year: ArshadExamYear['year']) => void;
  activeStageIndex: number;
  onSelectStage: (stageIndex: number) => void;
  focusedNodeId: string | null;
  returnHighlightNodeId: string | null;
  onFocusNode: (nodeId: string) => void;
}) {
  const [now, update] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => update(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const summary = useMemo(() => plan(p, now), [p, now]);
  const { finished, total, daily, streak, mistakes, due } = summary;
  const stages = useMemo(() => stagesFor(p.goal, p.specialty), [p.goal, p.specialty]);
  const stagesMeta = useMemo(() => buildStageMetadataList(p, now), [p, now]);
  const rec = useMemo(() => buildDailyRecommendation(p, now), [p, now]);
  const built = stagesMeta.filter((s) => s.built).length;

  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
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
  const bestByYear = useMemo(
    () => (isExamGoal ? getBestAttemptByYear(p.study?.history ?? []) : {}),
    [isExamGoal, p.study?.history]
  );

  const openMistakesCount = useMemo(
    () => masteryStore.mistakes.filter((m) => !m.resolved).length,
    [masteryStore.mistakes]
  );
  const dueTotal = mistakes.length + due.length;
  const dailyDone = daily >= p.target;
  const dailyRemaining = Math.max(0, p.target - daily);

  return (
    <>
      <header className="trip-heading">
        <button
          type="button"
          onClick={configure}
          aria-label={t('تغییر مسیر و هدف روزانه', 'Edit path and daily goal')}
        >
          <Map size={20} />
          <span>{p.goal === 'graduate' ? specialties[p.specialty][i] : goals[p.goal].title[i]}</span>
          <PencilLine size={16} />
        </button>
        <div className="trip-counts">
          <span className="tabular-nums">
            <Flame size={17} aria-hidden="true" />
            {n(streak)} {t('روز', 'days')}
          </span>
          <span className="tabular-nums">
            <Zap size={17} aria-hidden="true" />
            {n(p.xp)} {t('امتیاز', 'XP')}
          </span>
        </div>
      </header>

      <nav
        className="trip-subtabs"
        role="tablist"
        aria-label={t('بخش‌های مسیر یادگیری', 'Learning journey views')}
      >
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'roadmap'}
          data-testid="journey-tab-roadmap"
          onClick={() => setExamTab('roadmap')}
        >
          <Map size={17} />
          <span>{t('نقشهٔ مسیر و تمرین روزانه', 'Roadmap & daily missions')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'mastery_mistakes'}
          data-testid="journey-tab-mastery-mistakes"
          onClick={() => setExamTab('mastery_mistakes')}
        >
          <Award size={17} />
          <span>
            {openMistakesCount > 0
              ? t(`تسلط و اشتباهات (${n(openMistakesCount)})`, `Mastery & Mistakes (${openMistakesCount})`)
              : t('تسلط و اشتباهات', 'Mastery & Mistakes')}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'omran_motivation'}
          data-testid="journey-tab-omran-motivation"
          onClick={() => setExamTab('omran_motivation')}
        >
          <Sparkles size={17} />
          <span>{t('عمران‌سی و انگیزه', 'Omran-C & Motivation')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'capstone_city'}
          data-testid="journey-tab-capstone-city"
          onClick={() => setExamTab('capstone_city')}
        >
          <Building2 size={17} />
          <span>{t('چالش پل و شهر من', 'Capstone & My City')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'interactive_labs'}
          data-testid="journey-tab-interactive-labs"
          onClick={() => setExamTab('interactive_labs')}
        >
          <Ruler size={17} />
          <span>{t('آزمایشگاه تعاملی (۱۰ الگو)', 'Interactive Labs (10)')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'quick_practice'}
          data-testid="journey-tab-quick-practice"
          onClick={() => setExamTab('quick_practice')}
        >
          <Zap size={17} />
          <span>{t('تمرین سریع', 'Quick Practice')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={examTab === 'reverse_engineering'}
          data-testid="journey-tab-reverse-engineering"
          onClick={() => setExamTab('reverse_engineering')}
        >
          <FlaskConical size={17} />
          <span>{t('مهندس معکوس کنکور', 'Reverse Engineering')}</span>
        </button>
        {isExamGoal && (
          <button
            type="button"
            role="tab"
            aria-selected={examTab === 'arshad_archive'}
            data-testid="journey-tab-arshad-archive"
            onClick={() => setExamTab('arshad_archive')}
          >
            <FileText size={17} />
            <span>{t('بانک سؤالات تشریحی و آزمون ۱۳۹۴–۱۴۰۵', 'Descriptive Bank & 1394–1405 Exams')}</span>
          </button>
        )}
      </nav>

      {examTab === 'mastery_mistakes' ? (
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
          initialOpenPlacement={openPlacementOnMount}
          onClearInitialPlacement={onClearOpenPlacement}
        />
      ) : examTab === 'omran_motivation' ? (
        <OmranCMotivationHub
          p={p}
          langMode={langMode}
          masteryStore={masteryStore}
          motivationStore={motivationStore}
          onUpdateMotivationStore={onUpdateMotivationStore}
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
        />
      ) : examTab === 'interactive_labs' ? (
        <InteractiveExerciseHub
          p={p}
          commit={commit}
          langMode={langMode}
          initialExerciseId={selectedInteractiveId}
          onClearInitialExercise={onClearInteractiveLab}
        />
      ) : examTab === 'quick_practice' ? (
        <QuickPracticeStudio langMode={langMode} goal={p.goal} />
      ) : examTab === 'reverse_engineering' ? (
        <ErrorBoundary>
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#D5E3EE] bg-white p-8 text-center text-sm font-medium text-[#516B7E] dark:border-[#244766] dark:bg-[#102B42] dark:text-[#9AC0DC]">
                {t('در حال بارگذاری ابزار مهندس معکوس...', 'Loading Reverse Engineering Hub...')}
              </div>
            }
          >
            <KonkoorReverseHub
              langMode={langMode}
              onOpenArchive={isExamGoal ? () => setExamTab('arshad_archive') : undefined}
              onBackToRoadmap={() => setExamTab('roadmap')}
            />
          </Suspense>
        </ErrorBoundary>
      ) : isExamGoal && examTab === 'arshad_archive' ? (
        <Arshad1264ExamCenter
          langMode={langMode}
          history={p.study?.history ?? []}
          controller={timedExam}
          initialYear={selectedArshadYear}
          onBackToRoadmap={() => setExamTab('roadmap')}
          onStartMission={(missionId) => {
            const stIdx = Math.max(0, stages.findIndex((s) => s.ids.includes(missionId)));
            startMission(missionId, stIdx);
          }}
        />
      ) : (
        <>
          {/* Phase 1 Primary Recommendation Hero */}
          <section
            className="trip-sky trip-today"
            aria-label={t('پیشنهاد اول امروز', 'Today’s primary recommendation')}
            data-testid="journey-primary-hero"
          >
            <div className="trip-mission">
              <div className="trip-hero-meta">
                <span className="trip-kicker">
                  <Target size={16} aria-hidden="true" />
                  <span>{t('پیشنهاد بعدی برای تو', 'Next recommended step')}</span>
                </span>
                <span className="trip-hero-time tabular-nums" data-testid="journey-hero-time">
                  <Clock size={15} aria-hidden="true" />
                  <span>{t(`~${n(rec.estimatedMinutes)} دقیقه`, `~${rec.estimatedMinutes} min`)}</span>
                </span>
              </div>

              <h1 data-testid="journey-hero-skill">{rec.skillTitle[i]}</h1>
              <BilingualSubtitle
                langMode={langMode}
                fa={rec.skillTitle[0]}
                en={rec.skillTitle[1]}
                className="trip-hero-bi"
              />
              <p className="trip-hero-reason" data-testid="journey-hero-reason">
                {rec.reason[i]}
              </p>

              <div className="trip-hero-actions">
                <button
                  type="button"
                  className="trip-gold"
                  data-testid="journey-primary-continue"
                  onClick={handlePrimaryRecommendation}
                >
                  <Play size={16} fill="currentColor" />
                  <span>{rec.ctaLabel[i]}</span>
                </button>
                <span className="trip-hero-qcount tabular-nums">
                  {t(
                    `${n(rec.questionCount)} پرسش فعال · پل ${n(built)} از ${n(stages.length)}`,
                    `${rec.questionCount} active items · Span ${built}/${stages.length}`
                  )}
                </span>
              </div>
            </div>

            <Crossing built={built} total={stages.length} />
            <img
              src="/images/omran-c/hero.webp"
              width="486"
              height="648"
              className="trip-guide"
              alt=""
            />
          </section>

          {/* Phase 1 Secondary Priority Strip: Daily Goal, Due Reviews, Streak */}
          <section
            className="trip-daily-strip"
            aria-label={t('خلاصهٔ همراه روزانه', 'Daily companion status')}
            data-testid="journey-daily-strip"
          >
            <div className={`trip-strip-card${dailyDone ? ' done' : ''}`} data-testid="journey-strip-goal">
              <div className="trip-strip-head">
                <span className="trip-strip-icon" aria-hidden="true">
                  {dailyDone ? <CircleCheckBig size={19} /> : <Target size={19} />}
                </span>
                <div>
                  <span className="trip-strip-label">{t('هدف روزانه', 'Daily goal')}</span>
                  <strong className="tabular-nums">
                    {n(daily)} {t('از', 'of')} {n(p.target)} {t('پاسخ درست', 'correct')}
                  </strong>
                </div>
              </div>
              <progress
                value={Math.min(daily, p.target)}
                max={Math.max(1, p.target)}
                aria-label={t('پیشرفت هدف روزانه', 'Daily goal progress')}
              />
              <span className="trip-strip-foot">
                {dailyDone
                  ? t('تکمیل شد — عالی پیش رفتی', 'Completed — well done')
                  : t(`${n(dailyRemaining)} پاسخ تا تکمیل امروز`, `${dailyRemaining} left for today`)}
              </span>
            </div>

            <button
              type="button"
              className={`trip-strip-card trip-strip-btn${dueTotal > 0 ? ' alert' : ''}`}
              disabled={dueTotal === 0}
              data-testid="journey-strip-reviews"
              onClick={() =>
                startReview(mistakes.length ? mistakes : due, rec.missionId, activeStageIndex)
              }
            >
              <div className="trip-strip-head">
                <span className="trip-strip-icon" aria-hidden="true">
                  {dueTotal > 0 ? <RotateCcw size={19} /> : <BookOpen size={19} />}
                </span>
                <div>
                  <span className="trip-strip-label">{t('مرورهای موعددار', 'Due reviews')}</span>
                  <strong className="tabular-nums">
                    {dueTotal > 0
                      ? t(`${n(dueTotal)} مورد آماده`, `${dueTotal} ready`)
                      : t('همه به‌روز', 'All caught up')}
                  </strong>
                </div>
              </div>
              <span className="trip-strip-foot">
                {mistakes.length > 0
                  ? t(
                      `${n(mistakes.length)} رفع اشتباه · ${n(due.length)} مرور FSRS`,
                      `${mistakes.length} repair · ${due.length} FSRS due`
                    )
                  : due.length > 0
                    ? t('برای شروع مرور سریع کلیک کن', 'Tap to launch quick review')
                    : t('مرور عقب‌افتاده‌ای نداری', 'No overdue items')}
              </span>
            </button>

            <div className="trip-strip-card" data-testid="journey-strip-streak">
              <div className="trip-strip-head">
                <span className="trip-strip-icon streak" aria-hidden="true">
                  <Flame size={19} />
                </span>
                <div>
                  <span className="trip-strip-label">{t('تداوم یادگیری', 'Study streak')}</span>
                  <strong className="tabular-nums">
                    {n(streak)} {t('روز پیاپی', streak === 1 ? 'day' : 'days')}
                  </strong>
                </div>
              </div>
              <span className="trip-strip-foot tabular-nums">
                {t(
                  `رکورد: ${n(p.bestStreak)} روز · ${n(p.xp)} امتیاز`,
                  `Best: ${p.bestStreak}d · ${p.xp} XP`
                )}
              </span>
            </div>
          </section>

          {/* Phase 5 Omran-C Contextual Companion Banner (muteable, zero paid API) */}
          <OmranCCompanionBanner
            p={p}
            langMode={langMode}
            motivationStore={motivationStore}
            onUpdateMotivationStore={onUpdateMotivationStore}
            onOpenMotivationHub={() => setExamTab('omran_motivation')}
            now={now}
          />

          {isExamGoal && (
            <section
              className="trip-panel trip-arshad-strip"
              aria-label={t('آزمون‌های رسمی کنکور ارشد عمران ۱۳۹۴ تا ۱۴۰۵', 'Official 1394-1405 Civil M.Sc. Exams')}
            >
              <div className="trip-arshad-head">
                <div>
                  <h2>
                    {t(
                      'آرشیو جامع کنکور ارشد عمران (۱۳۹۴ تا ۱۴۰۵ · ۱۲ دفترچه رسمی)',
                      'Complete Civil M.Sc. Konkoor Archive (1394–1405 · 12 Official Booklets)'
                    )}
                  </h2>
                  <small>
                    {t(
                      '۱۵۶۰ سؤال کاملاً تشریحی (۱۳۹۴ تا ۱۴۰۵ · ۱۲ دورهٔ کامل) با شکل رسمی دفترچه، آزمون زمان‌دار ۳:۱ و اتصال مستقیم به دروس دانشکده‌ها و ۷۲ گام مسیر یادگیری',
                      '1,560 full step-by-step solved questions (1394–1405 · all 12 exams) with official booklet figures, 3:1 timed simulator, University Faculty links & 72 Learning Journey missions'
                    )}
                  </small>
                </div>
                <button
                  type="button"
                  className="trip-arshad-cta"
                  onClick={() => openArshadYear(1405)}
                >
                  <span>{t('ورود به بانک سؤالات', 'Open Question Bank')}</span>
                  <Forward size={16} />
                </button>
              </div>
              <div className="trip-arshad-grid">
                {ARSHAD_1264_EXAMS.map((examItem) => {
                  const best = bestByYear[examItem.year];
                  return (
                    <button
                      key={examItem.year}
                      type="button"
                      className="trip-arshad-card"
                      data-testid={`roadmap-arshad-card-${examItem.year}`}
                      onClick={() => openArshadYear(examItem.year)}
                    >
                      <strong>
                        {t(`کنکور ${toLocaleDigits(examItem.year, fa)}`, `Exam ${examItem.year}`)}
                      </strong>
                      <span>
                        {t(
                          `کد ${examItem.bookletCode} · ${toLocaleDigits(examItem.totalQuestions, fa)} سؤال کامل + آزمون ۳:۱`,
                          `Code ${examItem.bookletCode} · ${examItem.totalQuestions} full Qs + 3:1 exam`
                        )}
                      </span>
                      <em>
                        {best
                          ? t(
                              `بهترین درصد شما: ${toLocaleDigits(best.overallPercent.toFixed(1), fa)}٪`,
                              `Best: ${best.overallPercent.toFixed(1)}%`
                            )
                          : t('حل تشریحی، گام یادگیری و درس دانشگاه ←', 'Study solutions & university links →')}
                      </em>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Phase 1 Bridge-Inspired Execution Map & Desktop Detail Sidebar */}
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
            onStartMission={startMission}
          />
        </>
      )}
    </>
  );
}

export function JourneyView({ langMode }: { langMode: LangMode }) {
  const session = useOptionalAccountSession();
  if (session?.status === 'loading') return <p role="status">{langMode === 'en' ? 'Loading…' : 'در حال بارگیری…'}</p>;
  const owner = session?.status === 'signed_in' ? session.user?.id : null;
  return <StudentJourney key={owner ?? 'guest'} langMode={langMode} />;
}

function StudentJourney({ langMode }: { langMode: LangMode }) {
  const {
    progress: p,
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
    retrySync,
    dismissConflictNotice,
  } = useJourneySync();

  const [config, configure] = useState(false);
  const owner = useJourneyOwner();
  const [resume, setResume] = useState(() => readSession(owner));
  const [run, setRun] = useState<Run | null>(() => resume?.run ?? null);
  const [resumePlacement] = useState(() => !!readPlacement(owner));
  const timedExam = useTimedExam(p, commit);
  const [examTab, setExamTab] = useState<JourneyExamTab>(() =>
    timedExam.draft && !timedExam.draft.finishedAt ? 'arshad_archive' : resumePlacement ? 'mastery_mistakes' : 'roadmap'
  );
  const masteryStore = p?.study?.notebook ?? emptyMasteryStore();
  const setMasteryStore = (notebook: MasteryNotebookStore) => {
    if (p) commit({ ...p, study: { ...p.study, notebook } });
  };
  const [motivationStore, setMotivationStore] = useState<MotivationStore>(() => readMotivationStore(owner));
  const [cityStore, setCityStore] = useState<CityStore>(() => readCityStore(owner));
  const [openPlacementOnMount, setOpenPlacementOnMount] = useState(resumePlacement);
  const [selectedInteractiveId, setSelectedInteractiveId] = useState<string | null>(null);
  const [selectedArshadYear, setSelectedArshadYear] = useState<ArshadExamYear['year']>(1405);

  const initialChapter = useMemo(() => (p ? plan(p, new Date()).chapter : 0), [p]);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(initialChapter);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const [returnHighlightNodeId, setReturnHighlightNodeId] = useState<string | null>(null);

  const fa = langMode !== 'en';

  const openArshadYear = (year: ArshadExamYear['year']) => {
    setSelectedArshadYear(year);
    setExamTab('arshad_archive');
  };

  const openInteractiveLab = (exerciseId?: string) => {
    setSelectedInteractiveId(exerciseId ?? null);
    setExamTab('interactive_labs');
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
      examTab === 'reverse_engineering'
    ) {
      window.scrollTo(0, 0);
    }
  }, [config, run, examTab]);

  const handleCloseSession = () => {
    if (run?.originStageIndex !== undefined) {
      setActiveStageIndex(run.originStageIndex);
    }
    if (run?.originNodeId) {
      setFocusedNodeId(run.originNodeId);
      setReturnHighlightNodeId(run.originNodeId);
    }
    setMotivationStore(readMotivationStore(owner));
    removeSafe(sessionKey(owner));
    setResume(null);
    setRun(null);
  };

  const handleSelectStage = (idx: number) => {
    setActiveStageIndex(idx);
    setReturnHighlightNodeId(null);
  };

  const isWide =
    !config &&
    !!p &&
    !run &&
    ((p.goal === 'exam' && examTab === 'arshad_archive') || examTab === 'reverse_engineering');

  return (
    <div className={`trip${isWide ? ' trip-wide' : ''}`} dir={fa ? 'rtl' : 'ltr'}>
      <JourneySyncBar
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
      />

      {unsaved && (
        <p role="alert" className="trip-sync-notice error">
          {fa ? 'ذخیرهٔ محلی انجام نشد. فضای مرورگر را بررسی کن.' : 'Local progress could not be saved. Check browser storage.'}
        </p>
      )}
      {!p && isSignedIn && syncPhase === 'loading' ? (
        <p role="status">{fa ? 'در حال دریافت مسیر…' : 'Loading progress…'}</p>
      ) : config || !p ? (
        <Setup
          langMode={langMode}
          previous={p}
          isSignedIn={isSignedIn}
          cancel={() => configure(false)}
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
            configure(false);
            if (goal !== 'exam' && examTab === 'arshad_archive') setExamTab('roadmap');
            if (chosenStageIndex !== undefined) {
              setActiveStageIndex(chosenStageIndex);
              if (chosenStartAt) setFocusedNodeId(chosenStartAt);
            } else {
              setActiveStageIndex(plan(nextProgress, new Date()).chapter);
            }
            if (startMode === 'placement') {
              setExamTab('mastery_mistakes');
              setOpenPlacementOnMount(true);
            }
          }}
        />
      ) : run ? (
        <Session
          run={run}
          resume={resume}
          p={p}
          commit={commit}
          langMode={langMode}
          close={handleCloseSession}
          onMasteryStoreChange={setMasteryStore}
          motivationStore={motivationStore}
          onMotivationStoreChange={setMotivationStore}
        />
      ) : (
        <Roadmap
          timedExam={timedExam}
          p={p}
          commit={commit}
          langMode={langMode}
          configure={() => configure(true)}
          move={(id) => commit({ ...p, startAt: id })}
          start={(nextRun) => {
            setReturnHighlightNodeId(null);
            setRun(nextRun);
          }}
          examTab={examTab}
          setExamTab={setExamTab}
          masteryStore={masteryStore}
          onUpdateMasteryStore={setMasteryStore}
          motivationStore={motivationStore}
          onUpdateMotivationStore={setMotivationStore}
          cityStore={cityStore}
          onUpdateCityStore={setCityStore}
          onApplyPlacement={handleApplyPlacement}
          openPlacementOnMount={openPlacementOnMount}
          onClearOpenPlacement={() => setOpenPlacementOnMount(false)}
          selectedInteractiveId={selectedInteractiveId}
          onOpenInteractiveLab={openInteractiveLab}
          onClearInteractiveLab={() => setSelectedInteractiveId(null)}
          selectedArshadYear={selectedArshadYear}
          openArshadYear={openArshadYear}
          activeStageIndex={activeStageIndex}
          onSelectStage={handleSelectStage}
          focusedNodeId={focusedNodeId}
          returnHighlightNodeId={returnHighlightNodeId}
          onFocusNode={(id) => setFocusedNodeId(id)}
        />
      )}
    </div>
  );
}
