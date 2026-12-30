import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Filter,
  FlaskConical,
  Gamepad2,
  HelpCircle,
  Layers,
  Map,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
  Zap,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import {
  MASTERY_LEVELS,
  MASTERY_LEVEL_MAP,
  MISTAKE_CATEGORIES,
  MISTAKE_CATEGORY_MAP,
  PLACEMENT_SKILL_DOMAINS,
  SESSION_MODES_CATALOG,
  type MistakeCategoryId,
  type MistakeCategoryOrUnknown,
  type StudySessionModeId,
} from '../../data/journey/journey_mastery_catalog';
import {
  mapMistakeCategoryToReverse,
  mapSkillIdToArshadSubject,
  type ReverseDeepLink,
} from '../../lib/journey/journey_links';
import {
  computeSkillMastery,
  type MistakeNotebookEntry,
  setMistakeEntryCategory,
  type AdaptivePlacementReport,
  type MasteryNotebookStore,
} from '../../lib/journey/mastery_engine';
import type { Progress } from '../../lib/journey/progress';
import { RichMathText } from '../lesson/TextbookMath';
import { AdaptivePlacementRunner } from './AdaptivePlacementRunner';

export interface MasteryAndMistakesHubProps {
  p: Progress;
  langMode: LangMode;
  store: MasteryNotebookStore;
  onUpdateStore: (next: MasteryNotebookStore) => void;
  onApplyPlacement: (report: AdaptivePlacementReport, nextStore: MasteryNotebookStore) => void;
  onLaunchSessionMode: (modeId: StudySessionModeId) => void;
  onLaunchRemedialMission: (missionId: string) => void;
  onRepairMistake: (entry: MistakeNotebookEntry) => void;
  onLaunchInteractiveLab: (exerciseId: string) => void;
  onOpenReverse?: (target: ReverseDeepLink) => void;
  onOpenSubjectRoadmap?: (subjectId: ArshadSubjectId) => void;
  onDrillSubject?: (subjectId: ArshadSubjectId) => void;
  initialOpenPlacement?: boolean;
  onClearInitialPlacement?: () => void;
}

type NotebookFilter = 'all' | MistakeCategoryOrUnknown;

export const MasteryAndMistakesHub: React.FC<MasteryAndMistakesHubProps> = ({
  p,
  langMode,
  store,
  onUpdateStore,
  onApplyPlacement,
  onLaunchSessionMode,
  onLaunchRemedialMission,
  onRepairMistake,
  onLaunchInteractiveLab,
  onOpenReverse,
  onOpenSubjectRoadmap,
  initialOpenPlacement,
  onClearInitialPlacement,
}) => {
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');

  const [placementOpen, setPlacementOpen] = useState(Boolean(initialOpenPlacement));
  const [categoryFilter, setCategoryFilter] = useState<NotebookFilter>('all');
  const [showResolved, setShowResolved] = useState(false);
  const [reclassifyId, setReclassifyId] = useState<string | null>(null);

  useEffect(() => {
    if (initialOpenPlacement) {
      setPlacementOpen(true);
      onClearInitialPlacement?.();
    }
  }, [initialOpenPlacement, onClearInitialPlacement]);

  const now = useMemo(() => new Date(), [store, p]);

  const skillSummaries = useMemo(
    () =>
      PLACEMENT_SKILL_DOMAINS.map((domain) => ({
        domain,
        summary: computeSkillMastery(domain, p, store, now),
      })),
    [p, store, now]
  );

  const openMistakes = useMemo(
    () => store.mistakes.filter((m) => !m.resolved),
    [store.mistakes]
  );
  const unknownOpenCount = useMemo(
    () => openMistakes.filter((m) => m.category === 'unknown').length,
    [openMistakes]
  );
  const durableCount = useMemo(
    () => skillSummaries.filter((s) => s.summary.level === 'durable_mastery').length,
    [skillSummaries]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<MistakeCategoryOrUnknown, number> = {
      conceptual: 0,
      calculation: 0,
      unit: 0,
      sign: 0,
      formula_selection: 0,
      prerequisite: 0,
      time: 0,
      unknown: 0,
    };
    for (const m of openMistakes) {
      counts[m.category] = (counts[m.category] ?? 0) + 1;
    }
    return counts;
  }, [openMistakes]);

  const filteredMistakes = useMemo(() => {
    const base = showResolved ? store.mistakes : openMistakes;
    if (categoryFilter === 'all') return base;
    return base.filter((m) => m.category === categoryFilter);
  }, [store.mistakes, openMistakes, showResolved, categoryFilter]);

  const handleClassifyMistake = (mistakeId: string, cat: MistakeCategoryId) => {
    const updated = setMistakeEntryCategory(store, mistakeId, cat);
    onUpdateStore(updated);
    setReclassifyId(null);
  };

  if (placementOpen) {
    return (
      <AdaptivePlacementRunner
        langMode={langMode}
        store={store}
        onComplete={(report, nextStore) => {
          onApplyPlacement(report, nextStore);
        }}
        onCancel={() => setPlacementOpen(false)}
        onLaunchRemedialMission={(missionId) => {
          setPlacementOpen(false);
          onLaunchRemedialMission(missionId);
        }}
        onLaunchInteractiveLab={(exerciseId) => {
          setPlacementOpen(false);
          onLaunchInteractiveLab(exerciseId);
        }}
      />
    );
  }

  return (
    <div className="trip-m4-hub" data-testid="mastery-mistakes-hub">
      {/* Phase 4 Top Banner */}
      <section className="trip-sky trip-m4-hero">
        <div className="trip-m4-hero-copy">
          <span className="trip-kicker">
            <Award size={16} aria-hidden="true" />
            <span>
              {t(
                'سنجش علمی تسلط، پیش‌نیازها و دفترچهٔ اشتباهات',
                'Scientific Mastery Levels, Prerequisites & Mistake Notebook'
              )}
            </span>
          </span>
          <h1>
            {t(
              'تسلط واقعی با شواهد مستقل — نه صرفاً امتیاز XP',
              'Real Mastery Built on Independent Evidence — Never XP Alone'
            )}
          </h1>
          <p>
            {t(
              'تعیین سطح تطبیقی با چند پرسش مستقل، پیش‌نیازهای ضعیف را کشف می‌کند و هر خطا را در یکی از ۷ دستهٔ مهندسی همراه با تمرین جبرانی و لینک درس دانشگاه نگه می‌دارد.',
              'Multi-question adaptive placement uncovers weak prerequisites, keeps FSRS retention intact, and organizes mistakes into 7 engineering error types with remedial drills and lesson links.'
            )}
          </p>
          <div className="trip-m4-hero-actions">
            <button
              type="button"
              className="trip-gold"
              data-testid="launch-adaptive-placement"
              onClick={() => setPlacementOpen(true)}
            >
              <Compass size={17} aria-hidden="true" />
              <span>{t('شروع تعیین سطح تطبیقی چندپرسشی', 'Start Adaptive Multi-Question Placement')}</span>
            </button>
            {openMistakes.length > 0 && (
              <button
                type="button"
                className="trip-m4-hero-ghost"
                data-testid="hero-launch-mistake-repair"
                onClick={() => onLaunchSessionMode('mistake_repair')}
              >
                <Wrench size={16} aria-hidden="true" />
                <span>
                  {t(
                    `رفع اشکال فوری (${n(openMistakes.length)} مورد)`,
                    `Repair Mistakes (${openMistakes.length})`
                  )}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="trip-m4-hero-stats">
          <div>
            <span className="tabular-nums">{n(durableCount)} / {n(PLACEMENT_SKILL_DOMAINS.length)}</span>
            <small>{t('تسلط پایدار (سطح ۵)', 'Durable Mastery (L5)')}</small>
          </div>
          <div>
            <span className="tabular-nums">{n(openMistakes.length)}</span>
            <small>{t('اشتباه باز در دفترچه', 'Open Mistakes')}</small>
          </div>
          <div>
            <span className="tabular-nums">{n(unknownOpenCount)}</span>
            <small>{t('منتظر علت‌یابی تو', 'Awaiting Your Tag')}</small>
          </div>
          <div>
            <span className="tabular-nums">{n(store.evidence.length)}</span>
            <small>{t('شاهد مستقل ثبت‌شده', 'Logged Attempts')}</small>
          </div>
        </div>
      </section>

      {/* Section 1: 5-Level Mastery Board (+ Needs More Assessment) */}
      <section className="trip-panel trip-m4-section" data-testid="mastery-levels-board">
        <div className="trip-m4-section-head">
          <div>
            <h2>
              <Layers size={20} aria-hidden="true" />
              <span>{t('نقشهٔ ۵ سطح تسلط مهندسی', '5-Level Engineering Mastery Map')}</span>
            </h2>
            <p className="trip-map-sub">
              {t(
                'پاسخ حدسی سریع یا حل با راهنما تسلط نمی‌دهد؛ تکرار هم‌روز بدون فاصلهٔ ۲۴ ساعته به «تسلط پایدار» نمی‌رسد؛ فراموشی اخیر سطح را پایین می‌آورد.',
                'Rushed guesses and hints never grant mastery; same-day repetition never reaches Durable Mastery; recent lapses demote until independent recovery.'
              )}
            </p>
          </div>
        </div>

        {/* 5-Level + Needs Assessment Legend */}
        <div className="trip-m4-legend" aria-label={t('راهنمای سطوح تسلط', 'Mastery levels legend')}>
          {MASTERY_LEVELS.map((lvl) => (
            <div key={lvl.id} className={`trip-m4-legend-item rank-${lvl.rank}`}>
              <strong>{lvl.label[i]}</strong>
              <span>{lvl.criteria[i]}</span>
            </div>
          ))}
        </div>

        <div className="trip-m4-skills-grid">
          {skillSummaries.map(({ domain, summary }) => {
            const lvl = MASTERY_LEVEL_MAP[summary.level];
            const dueFormatted = summary.fsrsDueDate
              ? new Date(summary.fsrsDueDate).toLocaleDateString(fa ? 'fa-IR' : 'en-US', {
                  month: 'short',
                  day: 'numeric',
                })
              : null;

            return (
              <article
                key={domain.skillId}
                className={`trip-m4-skill-card rank-${summary.rank}`}
                data-testid={`mastery-skill-card-${domain.skillId}`}
              >
                <div className="trip-m4-skill-top">
                  <h3>{domain.title[i]}</h3>
                  <span
                    className={`trip-m4-level-badge rank-${summary.rank}`}
                    data-testid={`mastery-badge-${domain.skillId}`}
                  >
                    {lvl.label[i]}
                  </span>
                </div>

                {/* 5-Step Progress Segments */}
                <div
                  className="trip-m4-meter"
                  role="img"
                  aria-label={t(
                    `سطح ${n(summary.rank)} از ۵: ${lvl.label[0]}`,
                    `Level ${summary.rank} of 5: ${lvl.label[1]}`
                  )}
                >
                  {[1, 2, 3, 4, 5].map((step) => (
                    <span
                      key={step}
                      className={`trip-m4-meter-seg${summary.rank >= step ? ' filled' : ''}`}
                    />
                  ))}
                </div>

                <p className="trip-m4-skill-reason">
                  {fa ? summary.reasonFa : summary.reasonEn}
                </p>

                <div className="trip-m4-meta-chips tabular-nums">
                  <span>
                    {t(
                      `${n(summary.distinctIndependentItems)} مسئلهٔ مستقل`,
                      `${summary.distinctIndependentItems} distinct solves`
                    )}
                  </span>
                  {summary.assistedCount > 0 && (
                    <span className="warn">
                      {t(`${n(summary.assistedCount)} با راهنما`, `${summary.assistedCount} assisted`)}
                    </span>
                  )}
                  {summary.guessedCount > 0 && (
                    <span className="warn">
                      {t(`${n(summary.guessedCount)} حدسی`, `${summary.guessedCount} guessed`)}
                    </span>
                  )}
                  {summary.openMistakesCount > 0 && (
                    <span className="err">
                      {t(
                        `${n(summary.openMistakesCount)} خطای باز`,
                        `${summary.openMistakesCount} open errors`
                      )}
                    </span>
                  )}
                  {dueFormatted && (
                    <span>
                      {t(`مرور FSRS: ${dueFormatted}`, `FSRS due: ${dueFormatted}`)}
                    </span>
                  )}
                </div>

                <div className="trip-m4-next-step">
                  <Target size={14} aria-hidden="true" />
                  <span>{fa ? summary.nextStepFa : summary.nextStepEn}</span>
                </div>

                <div className="trip-m4-card-actions">
                  <button
                    type="button"
                    className="trip-m4-btn primary"
                    onClick={() => onLaunchRemedialMission(domain.missionId)}
                  >
                    <Play size={14} aria-hidden="true" />
                    <span>{t('تمرین این مهارت', 'Practice Skill')}</span>
                  </button>
                  {onOpenSubjectRoadmap && (
                    <button
                      type="button"
                      className="trip-m4-btn"
                      data-testid={`mastery-roadmap-${domain.skillId}`}
                      onClick={() => onOpenSubjectRoadmap(mapSkillIdToArshadSubject(domain.skillId))}
                    >
                      <Map size={14} aria-hidden="true" />
                      <span>{t('مسیر کنکور', 'Exam Path')}</span>
                    </button>
                  )}
                  {domain.interactiveExerciseId && (
                    <button
                      type="button"
                      className="trip-m4-btn"
                      onClick={() => onLaunchInteractiveLab(domain.interactiveExerciseId!)}
                    >
                      <FlaskConical size={14} aria-hidden="true" />
                      <span>{t('آزمایشگاه', 'Lab')}</span>
                    </button>
                  )}
                  <a className="trip-m4-btn link" href={domain.lessonUrl}>
                    <span>{t('درس', 'Lesson')}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: 7-Category Mistake Notebook */}
      <section className="trip-panel trip-m4-section" data-testid="mistake-notebook-panel">
        <div className="trip-m4-section-head">
          <div>
            <h2>
              <BookOpen size={20} aria-hidden="true" />
              <span>{t('دفترچهٔ اشتباهات ۷دسته (همراه با تمرین جبرانی)', '7-Category Mistake Notebook')}</span>
            </h2>
            <p className="trip-map-sub">
              {t(
                'خطاهای مفهومی، محاسباتی، واحد SI، علامت، انتخاب فرمول، پیش‌نیاز و زمان جدا ثبت می‌شوند. اگر علت نامشخص باشد، از خودت می‌پرسیم.',
                'Conceptual, calculation, SI unit, sign, formula selection, prerequisite, and time errors are tracked separately — and whenever unclear, we ask you directly.'
              )}
            </p>
          </div>
          <label className="trip-m4-toggle">
            <input
              type="checkbox"
              checked={showResolved}
              onChange={(e) => setShowResolved(e.target.checked)}
            />
            <span>{t('نمایش موارد رفع‌شده', 'Show resolved')}</span>
          </label>
        </div>

        {/* 7-Category + Unknown Filter Chips */}
        <div
          className="trip-m4-filter-bar"
          role="group"
          aria-label={t('فیلتر دستهٔ خطا', 'Filter mistake category')}
          data-testid="mistake-category-filters"
        >
          <button
            type="button"
            className={`trip-m4-chip${categoryFilter === 'all' ? ' active' : ''}`}
            aria-pressed={categoryFilter === 'all'}
            data-testid="mistake-filter-all"
            onClick={() => setCategoryFilter('all')}
          >
            <Filter size={13} aria-hidden="true" />
            <span>{t('همه', 'All')}</span>
            <em className="tabular-nums">{n(openMistakes.length)}</em>
          </button>

          <button
            type="button"
            className={`trip-m4-chip warn-chip${categoryFilter === 'unknown' ? ' active' : ''}`}
            aria-pressed={categoryFilter === 'unknown'}
            data-testid="mistake-filter-unknown"
            onClick={() => setCategoryFilter('unknown')}
          >
            <HelpCircle size={13} aria-hidden="true" />
            <span>{t('علت نامشخص (از من بپرس)', 'Unclear (Ask Me)')}</span>
            <em className="tabular-nums">{n(categoryCounts.unknown)}</em>
          </button>

          {MISTAKE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`trip-m4-chip${categoryFilter === cat.id ? ' active' : ''}`}
              aria-pressed={categoryFilter === cat.id}
              data-testid={`mistake-filter-${cat.id}`}
              onClick={() => setCategoryFilter(cat.id)}
            >
              <span>{cat.label[i]}</span>
              <em className="tabular-nums">{n(categoryCounts[cat.id] ?? 0)}</em>
            </button>
          ))}
        </div>

        {filteredMistakes.length === 0 ? (
          <div className="trip-m4-empty" data-testid="mistake-notebook-empty">
            <ShieldCheck size={28} aria-hidden="true" />
            <div>
              <strong>
                {openMistakes.length === 0
                  ? t(
                      'فعلاً اشتباه بازی در دفترچه نداری!',
                      'You have no open mistakes in your notebook right now!'
                    )
                  : t(
                      'در این دسته اشتباه بازی ثبت نشده است.',
                      'No open mistakes recorded in this category.'
                    )}
              </strong>
              <p>
                {t(
                  'هر خطایی که در مأموریت‌ها، تعیین سطح تطبیقی یا آزمایشگاه‌های تعاملی رخ دهد به‌صورت خودکار اینجا با «تمرین جبرانی» و «لینک درس دانشگاه» ذخیره می‌شود.',
                  'Any error during Missions, Adaptive Placement, or Interactive Labs automatically appears here with Remedial Practice and a University Lesson link.'
                )}
              </p>
            </div>
            {openMistakes.length === 0 && (
              <button
                type="button"
                className="trip-m4-btn primary"
                onClick={() => setPlacementOpen(true)}
              >
                <Compass size={15} aria-hidden="true" />
                <span>{t('تعیین سطح تطبیقی را شروع کن', 'Run Adaptive Placement')}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="trip-m4-mistakes-list" data-testid="mistake-entries-list">
            {filteredMistakes.map((entry) => {
              const catSpec =
                entry.category === 'unknown' ? null : MISTAKE_CATEGORY_MAP[entry.category];
              const needsStudentAsk =
                entry.category === 'unknown' || reclassifyId === entry.id;

              return (
                <article
                  key={entry.id}
                  className={`trip-m4-mistake-card${entry.resolved ? ' resolved' : ''}${
                    entry.category === 'unknown' ? ' unknown' : ''
                  }`}
                  data-testid={`mistake-card-${entry.id}`}
                >
                  <div className="trip-m4-mistake-top">
                    <div className="trip-m4-mistake-badges">
                      {entry.resolved ? (
                        <span className="trip-m4-cat-badge resolved">
                          <CheckCircle2 size={13} aria-hidden="true" />
                          <span>{t('رفع‌شده', 'Resolved')}</span>
                        </span>
                      ) : entry.category === 'unknown' ? (
                        <span className="trip-m4-cat-badge unknown">
                          <AlertCircle size={13} aria-hidden="true" />
                          <span>{t('علت نامشخص — نیاز به انتخاب تو', 'Unclear — Ask Student')}</span>
                        </span>
                      ) : (
                        <span className="trip-m4-cat-badge">
                          <span>{catSpec?.label[i]}</span>
                        </span>
                      )}
                      {entry.studentClassified && entry.category !== 'unknown' && (
                        <span className="trip-m4-cat-sub">
                          {t('ثبت‌شده توسط تو', 'Tagged by you')}
                        </span>
                      )}
                    </div>

                    {!entry.resolved && entry.category !== 'unknown' && (
                      <button
                        type="button"
                        className="trip-m4-text-link"
                        onClick={() =>
                          setReclassifyId(reclassifyId === entry.id ? null : entry.id)
                        }
                      >
                        {reclassifyId === entry.id
                          ? t('بستن', 'Close')
                          : t('تغییر علت خطا', 'Change reason')}
                      </button>
                    )}
                  </div>

                  <p className="trip-m4-mistake-prompt">
                    <RichMathText text={entry.prompt} disableInteractive />
                  </p>

                  {catSpec && (
                    <p className="trip-m4-mistake-tip">
                      <strong>{t('نسخهٔ جبرانی:', 'Remedial tip:')}</strong>{' '}
                      {catSpec.remedialTip[i]}
                    </p>
                  )}

                  {/* Explicit Ask-Student Classifier when cause is unknown (or when reclassifying) */}
                  {needsStudentAsk && !entry.resolved && (
                    <div
                      className="trip-m4-ask-box"
                      data-testid={`mistake-ask-student-${entry.id}`}
                    >
                      <span className="trip-m4-ask-title">
                        <HelpCircle size={15} aria-hidden="true" />
                        <span>
                          {t(
                            'علت این اشتباه از دید تو چه بود؟ یکی را انتخاب کن تا تمرین جبرانی دقیق‌تر شود:',
                            'What caused this mistake? Pick one so your remedial practice targets the real root cause:'
                          )}
                        </span>
                      </span>
                      <div className="trip-m4-ask-chips">
                        {MISTAKE_CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            className={`trip-m4-chip${entry.category === cat.id ? ' active' : ''}`}
                            aria-pressed={entry.category === cat.id}
                            data-testid={`classify-mistake-${entry.id}-${cat.id}`}
                            onClick={() => handleClassifyMistake(entry.id, cat.id)}
                          >
                            <span>{cat.label[i]}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Remedial Practice + Root-Cause Reverse Remedy + University Lesson Link */}
                  <div className="trip-m4-card-actions">
                    <button
                      type="button"
                      className="trip-m4-btn primary"
                      data-testid={`mistake-remedial-btn-${entry.id}`}
                      onClick={() => onRepairMistake(entry)}
                    >
                      <Wrench size={15} aria-hidden="true" />
                      <span>{t('تمرین جبرانی', 'Remedial Practice')}</span>
                    </button>

                    {onOpenReverse && (() => {
                      const remedy = mapMistakeCategoryToReverse(entry.category);
                      return (
                        <button
                          type="button"
                          className="trip-m4-btn"
                          data-testid={`mistake-reverse-remedy-${entry.id}`}
                          onClick={() => onOpenReverse(remedy.target)}
                        >
                          <Gamepad2 size={14} aria-hidden="true" />
                          <span>{t(remedy.labelFa, remedy.labelEn)}</span>
                        </button>
                      );
                    })()}

                    {entry.remedialExerciseId && (
                      <button
                        type="button"
                        className="trip-m4-btn"
                        data-testid={`mistake-remedial-lab-${entry.id}`}
                        onClick={() => onLaunchInteractiveLab(entry.remedialExerciseId!)}
                      >
                        <FlaskConical size={14} aria-hidden="true" />
                        <span>{t('آزمایشگاه جبرانی', 'Remedial Lab')}</span>
                      </button>
                    )}

                    <a
                      className="trip-m4-btn link"
                      href={entry.lessonUrl}
                      data-testid={`mistake-lesson-link-${entry.id}`}
                    >
                      <span>{t('لینک درس دانشگاه', 'University Lesson')}</span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: 8 Study Session Modes */}
      <section className="trip-panel trip-m4-section" data-testid="session-modes-grid">
        <div className="trip-m4-section-head">
          <div>
            <h2>
              <Sparkles size={20} aria-hidden="true" />
              <span>{t('۸ حالت جلسهٔ مطالعه (متناسب با وقت و هدف تو)', '8 Study Session Modes')}</span>
            </h2>
            <p className="trip-map-sub">
              {t(
                'از جلسهٔ ۵ دقیقه‌ای روزانه و مرور سریع FSRS تا رفع اشکال، تمرین سرعتی، آزمایشگاه اجرایی و کنکور ارشد.',
                'Choose from Daily, Deep Focus, Quick FSRS Review, Mistake Repair, Speed Round, Free Exploration, Interactive Lab, or M.Sc. Konkoor.'
              )}
            </p>
          </div>
        </div>

        <div className="trip-m4-modes-grid">
          {SESSION_MODES_CATALOG.map((mode) => {
            const Icon = {
              daily: Play,
              deep: Layers,
              quick_review: RotateCcw,
              mistake_repair: Wrench,
              speed: Zap,
              free: Compass,
              execution: FlaskConical,
              arshad: Award,
            }[mode.id];

            return (
              <button
                key={mode.id}
                type="button"
                className="trip-m4-mode-card"
                data-testid={`session-mode-${mode.id}`}
                onClick={() => onLaunchSessionMode(mode.id)}
              >
                <div className="trip-m4-mode-top">
                  <span className="trip-m4-mode-icon" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <span className="trip-m4-mode-badge">{mode.badge[i]}</span>
                  <span className="trip-m4-mode-time tabular-nums">
                    <Clock size={13} aria-hidden="true" />
                    <span>{t(`${n(mode.estimatedMinutes)} دق`, `${mode.estimatedMinutes}m`)}</span>
                  </span>
                </div>
                <h3>{mode.title[i]}</h3>
                <p>{mode.subtitle[i]}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
