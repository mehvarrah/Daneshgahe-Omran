import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Compass,
  FileText,
  Flame,
  FlaskConical,
  GitBranch,
  LockKeyhole,
  PencilLine,
  Play,
  RotateCcw,
  Ruler,
  Star,
  Timer,
  Trophy,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { ARSHAD_1264_EXAMS, type ArshadExamYear } from '../../data/arshad_1264_exams';
import {
  buildChapterNodes,
  DISCIPLINE_BRANCHES,
  getAvailableBranchesForTrack,
  type DisciplineBranchId,
  type JourneyNodeKind,
  type NodeMetadata,
  type StageMetadata,
} from '../../lib/journey/phase1_plan';
import { type Item } from '../../lib/journey/missions';
import { type Progress } from '../../lib/journey/progress';
import { prefersReducedMotion } from '../../platform/motion_preferences';
import { BilingualSubtitle } from '../BilingualSubtitle';
import type { Run } from './Session';

interface BridgeChapterMapProps {
  p: Progress;
  now: Date;
  langMode: LangMode;
  stagesMeta: StageMetadata[];
  activeStageIndex: number;
  onSelectStage: (index: number) => void;
  focusedNodeId: string | null;
  returnHighlightNodeId: string | null;
  onFocusNode: (nodeId: string) => void;
  onStartRun: (run: Run) => void;
  onMoveStartAt: (missionId: string) => void;
  mistakes: Item[];
  due: Item[];
  finishedCount: number;
  totalCount: number;
  builtPanels: number;
  onSprint: () => void;
  isExamGoal: boolean;
  onOpenArshadYear: (year: ArshadExamYear['year']) => void;
  onOpenInteractiveLab?: (exerciseId?: string) => void;
  onStartMission: (missionId: string, stageIndex: number) => void;
}

const NODE_KIND_ICON: Record<JourneyNodeKind, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  lesson: BookOpen,
  practice: PencilLine,
  lab: FlaskConical,
  review: RotateCcw,
  challenge: Trophy,
};

export const BridgeChapterMap: React.FC<BridgeChapterMapProps> = ({
  p,
  now,
  langMode,
  stagesMeta,
  activeStageIndex,
  onSelectStage,
  focusedNodeId,
  returnHighlightNodeId,
  onFocusNode,
  onStartRun,
  onMoveStartAt,
  mistakes,
  due,
  finishedCount,
  totalCount,
  builtPanels,
  onSprint,
  isExamGoal,
  onOpenArshadYear,
  onOpenInteractiveLab,
  onStartMission,
}) => {
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en');
  const Forward = fa ? ChevronLeft : ChevronRight;

  const [branchFilter, setBranchFilter] = useState<DisciplineBranchId>('all');
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const availableBranches = useMemo(
    () => getAvailableBranchesForTrack(stagesMeta),
    [stagesMeta]
  );

  useEffect(() => {
    if (!availableBranches.includes(branchFilter)) {
      setBranchFilter('all');
    }
  }, [availableBranches, branchFilter]);

  const visibleStages = useMemo(
    () =>
      branchFilter === 'all'
        ? stagesMeta
        : stagesMeta.filter((meta) => meta.branchId === branchFilter),
    [stagesMeta, branchFilter]
  );

  // Ensure the active expanded stage stays visible if the user switches branch filter
  const effectiveStageIndex = useMemo(() => {
    if (visibleStages.some((s) => s.stageIndex === activeStageIndex)) {
      return activeStageIndex;
    }
    return visibleStages[0]?.stageIndex ?? activeStageIndex;
  }, [visibleStages, activeStageIndex]);

  const activeStageMeta = stagesMeta[effectiveStageIndex] ?? stagesMeta[0];

  const activeNodes = useMemo(
    () => buildChapterNodes(p, effectiveStageIndex, now),
    [p, effectiveStageIndex, now]
  );

  const selectedNode: NodeMetadata | undefined = useMemo(() => {
    if (focusedNodeId) {
      const found = activeNodes.find((node) => node.id === focusedNodeId);
      if (found) return found;
    }
    return (
      activeNodes.find((node) => node.status === 'review') ??
      activeNodes.find((node) => node.status === 'current') ??
      activeNodes.find((node) => node.status === 'available') ??
      activeNodes[0]
    );
  }, [activeNodes, focusedNodeId]);

  // Smoothly return focus and scroll position back to the exact node the student came from
  useEffect(() => {
    if (!returnHighlightNodeId) return;
    const el = nodeRefs.current[returnHighlightNodeId];
    if (!el) return;
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    el.scrollIntoView({ behavior, block: 'center' });
    el.focus({ preventScroll: true });
  }, [returnHighlightNodeId, effectiveStageIndex]);

  const handleBranchSelect = (branch: DisciplineBranchId) => {
    setBranchFilter(branch);
    if (branch !== 'all') {
      const firstInBranch = stagesMeta.find((s) => s.branchId === branch);
      if (firstInBranch) {
        onSelectStage(firstInBranch.stageIndex);
      }
    }
  };

  const handleLaunchNode = (node: NodeMetadata) => {
    if (!node.clickable) return;
    onFocusNode(node.id);
    if (node.status === 'review') {
      const nodeReviewItems = [...mistakes, ...due].filter((it) => it.id === node.id);
      if (nodeReviewItems.length > 0) {
        onStartRun({
          mode: 'review',
          items: nodeReviewItems.slice(0, 5),
          originNodeId: node.id,
          originStageIndex: node.stageIndex,
        });
        return;
      }
    }
    onStartMission(node.id, node.stageIndex);
  };

  const badges = [
    { icon: Star, label: t('اولین قدم', 'First step'), won: finishedCount > 0 },
    { icon: Flame, label: t('سه روز پیاپی', '3 day streak'), won: p.bestStreak >= 3 },
    { icon: Award, label: t('پل‌ساز', 'Bridge builder'), won: builtPanels > 0 },
    { icon: Trophy, label: t('پنج از پنج', 'Perfect five'), won: p.best[p.goal] === 5 },
  ];

  const currentStageMeta = activeStageMeta;
  const isParallelTrack = availableBranches.filter((b) => b !== 'all' && b !== 'foundation').length > 1;

  return (
    <div className="trip-layout trip-p1-layout">
      {/* Main Bridge Execution Map Column */}
      <section
        className="trip-panel trip-map"
        aria-label={t('نقشهٔ اجرایی پل یادگیری', 'Bridge execution learning map')}
        data-testid="journey-bridge-map"
      >
        <div className="trip-row">
          <div>
            <h2>{t('نقشهٔ اجرایی پل', 'Bridge execution map')}</h2>
            <p className="trip-map-sub">
              {t(
                'فقط فصل فعال باز است؛ شاخه‌های خاک، آب، راه و سازه به‌صورت موازی در دسترس‌اند.',
                'Only the active chapter expands; Soil, Water, Roads & Structures stay open in parallel.'
              )}
            </p>
          </div>
          <span className="trip-progress-meta tabular-nums">
            {n(finishedCount)} {t('از', 'of')} {n(totalCount)} {t('مأموریت', 'missions')}
          </span>
        </div>

        <progress
          value={finishedCount}
          max={Math.max(1, totalCount)}
          aria-label={t('پیشرفت کل مسیر', 'Overall journey progress')}
        />

        {/* Parallel Civil Engineering Branch Filter */}
        {isParallelTrack && (
          <div
            className="trip-branch-bar"
            role="group"
            aria-label={t('انتخاب شاخهٔ تخصصی', 'Filter by engineering branch')}
            data-testid="journey-branch-filter"
          >
            {availableBranches.map((branchId) => {
              const active = branchFilter === branchId;
              const label =
                branchId === 'all'
                  ? t('همهٔ فصل‌ها', 'All chapters')
                  : DISCIPLINE_BRANCHES[branchId].shortLabel[i];
              return (
                <button
                  key={branchId}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleBranchSelect(branchId)}
                  className={active ? 'active' : ''}
                >
                  {branchId !== 'all' && DISCIPLINE_BRANCHES[branchId].parallel && (
                    <GitBranch size={14} aria-hidden="true" />
                  )}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Accordion of Bridge Bays — ONLY the active chapter is expanded */}
        <div className="trip-bays" data-testid="journey-chapter-accordion">
          {visibleStages.map((meta) => {
            const isExpanded = meta.stageIndex === effectiveStageIndex;
            const bayStateLabel = meta.built
              ? t('ساخته‌شده', 'Built')
              : meta.mistakesCount + meta.dueCount > 0
                ? t(`${n(meta.mistakesCount + meta.dueCount)} مرور`, `${meta.mistakesCount + meta.dueCount} due`)
                : meta.hasActiveMission
                  ? t('فصل فعال', 'Active')
                  : meta.parallel
                    ? t('شاخهٔ موازی باز', 'Parallel · Open')
                    : t('آماده', 'Ready');

            return (
              <div
                key={`${meta.stageIndex}-${meta.stage.title[1]}`}
                className={`trip-bay${isExpanded ? ' expanded' : ''}${meta.built ? ' built' : ''}`}
                data-testid={`journey-bay-${meta.stageIndex}`}
              >
                <button
                  type="button"
                  className="trip-bay-head"
                  aria-expanded={isExpanded}
                  onClick={() => onSelectStage(meta.stageIndex)}
                >
                  <span className="trip-bay-index tabular-nums" aria-hidden="true">
                    {meta.built ? <Check size={16} strokeWidth={3} /> : n(meta.stageIndex + 1)}
                  </span>
                  <span className="trip-bay-copy">
                    <span className="trip-bay-kicker">
                      <span>{t(`قطعه ${n(meta.stageIndex + 1)}`, `Span ${meta.stageIndex + 1}`)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{meta.branchLabel[i]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{bayStateLabel}</span>
                    </span>
                    <strong>{meta.stage.title[i]}</strong>
                    <BilingualSubtitle
                      langMode={langMode}
                      fa={meta.stage.title[0]}
                      en={meta.stage.title[1]}
                      as="span"
                    />
                  </span>
                  <span className="trip-bay-right">
                    <span className="trip-bay-ratio tabular-nums">
                      {n(meta.completedCount)}/{n(meta.totalCount)}
                    </span>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </button>

                {isExpanded && (
                  <div className="trip-bay-body">
                    {/* Real Prerequisite Metadata & Focus Switch */}
                    <div className="trip-bay-prereq">
                      {meta.prerequisiteLabels.length > 0 ? (
                        <span className="trip-prereq-text">
                          <Compass size={15} aria-hidden="true" />
                          <span>
                            {t('پیش‌نیاز پیشنهادی: ', 'Suggested prereqs: ')}
                            {meta.prerequisiteLabels.map((lbl) => lbl[i]).join(fa ? '، ' : ', ')}
                          </span>
                        </span>
                      ) : (
                        <span className="trip-prereq-text">
                          <Compass size={15} aria-hidden="true" />
                          <span>
                            {t('بدون پیش‌نیاز اجباری — مناسب شروع مستقیم', 'No prerequisite lock — open directly')}
                          </span>
                        </span>
                      )}

                      {!meta.hasActiveMission && !meta.built && (
                        <button
                          type="button"
                          className="trip-bay-pin-btn"
                          onClick={() => onMoveStartAt(meta.stage.ids[0])}
                        >
                          <Play size={14} />
                          <span>{t('قرار دادن به‌عنوان فصل اصلی', 'Set as focus chapter')}</span>
                        </button>
                      )}
                    </div>

                    {/* Bridge Truss Vertical Node Track */}
                    <ol className="trip-truss-list" aria-label={meta.stage.title[i]}>
                      {activeNodes.map((node) => {
                        const KindIcon = NODE_KIND_ICON[node.kind];
                        const isSelected = selectedNode?.id === node.id;
                        const isReturnTarget = returnHighlightNodeId === node.id;
                        const StatusIcon =
                          node.status === 'done'
                            ? CheckCircle2
                            : node.status === 'review'
                              ? RotateCcw
                              : node.status === 'current'
                                ? Play
                                : node.status === 'available'
                                  ? KindIcon
                                  : LockKeyhole;

                        return (
                          <li key={node.id} className="trip-truss-item">
                            <button
                              ref={(el) => {
                                nodeRefs.current[node.id] = el;
                              }}
                              type="button"
                              disabled={!node.clickable}
                              data-node-id={node.id}
                              data-testid={`journey-node-${node.id}`}
                              aria-current={node.status === 'current' ? 'step' : undefined}
                              className={`trip-bnode ${node.status}${isSelected ? ' selected' : ''}${isReturnTarget ? ' returned' : ''}`}
                              onMouseEnter={() => onFocusNode(node.id)}
                              onFocus={() => onFocusNode(node.id)}
                              onClick={() => handleLaunchNode(node)}
                            >
                              <span className="trip-bnode-pin" aria-hidden="true">
                                <StatusIcon
                                  size={20}
                                  strokeWidth={2.5}
                                  fill={node.status === 'current' ? 'currentColor' : 'none'}
                                />
                              </span>
                              <span className="trip-bnode-body">
                                <span className="trip-bnode-meta">
                                  <span className="trip-bnode-kind">
                                    <KindIcon size={13} />
                                    <span>{node.kindLabel[i]}</span>
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className={`trip-bnode-status ${node.status}`}>
                                    {node.statusLabel[i]}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    {t(`~${n(node.estimatedMinutes)} دقیقه`, `~${node.estimatedMinutes} min`)}
                                  </span>
                                </span>
                                <strong>{node.title[i]}</strong>
                                <BilingualSubtitle
                                  langMode={langMode}
                                  fa={node.title[0]}
                                  en={node.title[1]}
                                  as="span"
                                />
                              </span>
                              <span className="trip-bnode-go" aria-hidden="true">
                                {node.clickable ? <Forward size={18} /> : <LockKeyhole size={16} />}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Desktop Chapter & Node Detail Sidebar + Practice Tools */}
      <aside className="trip-tools trip-p1-aside" aria-label={t('جزئیات فصل و ابزار تمرین', 'Chapter details and practice tools')}>
        {currentStageMeta && selectedNode && (
          <section className="trip-panel trip-detail-card" data-testid="journey-chapter-detail">
            <div className="trip-detail-kicker">
              <span>{t(`جزئیات قطعه ${n(currentStageMeta.stageIndex + 1)}`, `Span ${currentStageMeta.stageIndex + 1} Details`)}</span>
              <span aria-hidden="true">·</span>
              <span>{currentStageMeta.branchLabel[i]}</span>
            </div>
            <h2>{currentStageMeta.stage.title[i]}</h2>
            <div className="trip-detail-stats tabular-nums">
              <span>
                <CheckCircle2 size={15} aria-hidden="true" />
                {t(
                  `${n(currentStageMeta.completedCount)} از ${n(currentStageMeta.totalCount)} مأموریت کامل`,
                  `${currentStageMeta.completedCount}/${currentStageMeta.totalCount} completed`
                )}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <Clock size={15} aria-hidden="true" />
                {t(`~${n(currentStageMeta.estimatedMinutes)} دقیقه کل فصل`, `~${currentStageMeta.estimatedMinutes} min total`)}
              </span>
            </div>

            <div className="trip-detail-node">
              <div className="trip-detail-node-meta">
                <span>{selectedNode.kindLabel[i]}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedNode.statusLabel[i]}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {t(`~${n(selectedNode.estimatedMinutes)} دقیقه`, `~${selectedNode.estimatedMinutes} min`)}
                </span>
              </div>
              <h3>{selectedNode.title[i]}</h3>
              <BilingualSubtitle
                langMode={langMode}
                fa={selectedNode.title[0]}
                en={selectedNode.title[1]}
              />
              <p className="trip-detail-desc">
                {selectedNode.status === 'review'
                  ? t(
                      `${n(selectedNode.missedCount + selectedNode.dueCount)} سؤال از این مهارت آمادهٔ مرور و تثبیت است.`,
                      `${selectedNode.missedCount + selectedNode.dueCount} item(s) in this skill are ready for review.`
                    )
                  : selectedNode.status === 'done'
                    ? t(
                        'این مأموریت تکمیل شده است. هر زمان خواستی می‌توانی دوباره تمرین کنی یا درس دانشگاه را بخوانی.',
                        'Completed! Practice again anytime or jump into the full university lesson.'
                      )
                    : t(
                        `شامل ${n(selectedNode.questionCount)} پرسش فعال با بازخورد فوری و فرمول‌های تعاملی.`,
                        `Includes ${selectedNode.questionCount} active problems with instant feedback & interactive formulas.`
                      )}
              </p>

              <div className="trip-detail-actions">
                <button
                  type="button"
                  className="trip-primary"
                  disabled={!selectedNode.clickable}
                  data-testid="journey-detail-start"
                  onClick={() => handleLaunchNode(selectedNode)}
                >
                  <Play size={16} fill="currentColor" />
                  <span>
                    {selectedNode.status === 'done'
                      ? t('تمرین دوباره', 'Practice again')
                      : selectedNode.status === 'review'
                        ? t('شروع مرور این مهارت', 'Review this skill')
                        : t('شروع این گره', 'Start this node')}
                  </span>
                </button>
                <a className="trip-reading" href={selectedNode.lessonUrl}>
                  <span>{t('مطالعهٔ درس کامل در دانشگاه', 'Open full university lesson')}</span>
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </div>
          </section>
        )}

        <section className="trip-panel">
          <h2>{t('زمین تمرین', 'Practice field')}</h2>
          {onOpenInteractiveLab && (
            <button
              type="button"
              data-testid="practice-open-statics-lab"
              onClick={() => onOpenInteractiveLab('ex_statics_beam_6m')}
            >
              <Ruler size={19} />
              <span>{t('آزمایشگاه استاتیک تیر ۶ متری', '6 m Beam Statics Lab')}</span>
              <Forward size={18} />
            </button>
          )}
          {isExamGoal && (
            <button type="button" onClick={() => onOpenArshadYear(1405)}>
              <FileText size={19} />
              <span>{t('آزمون‌های رسمی ۱۴۰۰–۱۴۰۵', 'Official 1400–1405 exams')}</span>
              <b className="tabular-nums">{n(ARSHAD_1264_EXAMS.length)}</b>
            </button>
          )}
          <button
            type="button"
            disabled={!mistakes.length}
            onClick={() => onStartRun({ mode: 'review', items: mistakes.slice(0, 5) })}
          >
            <RotateCcw size={19} />
            <span>{t('رفع اشتباه‌ها', 'Fix mistakes')}</span>
            <b className="tabular-nums">{n(mistakes.length)}</b>
          </button>
          <button
            type="button"
            disabled={!due.length}
            onClick={() => onStartRun({ mode: 'review', items: due.slice(0, 5) })}
          >
            <BookOpen size={19} />
            <span>{t('مرور امروز', 'Due today')}</span>
            <b className="tabular-nums">{n(due.length)}</b>
          </button>
          <button type="button" onClick={onSprint}>
            <Timer size={19} />
            <span>{t('چالش زمان‌دار', 'Timed challenge')}</span>
            <Forward size={18} />
          </button>
          <small>
            {t(
              '۵ سؤال تمرینی از ۵ فصل مختلف در ۵ دقیقه',
              '5 practice questions across 5 chapters in 5 minutes'
            )}
          </small>
          {p.best[p.goal] !== undefined && (
            <small className="tabular-nums">
              {t('بهترین نتیجه از ۵ سؤال: ', 'Best score out of 5 · ') + n(p.best[p.goal]!)}
            </small>
          )}
        </section>

        <section className="trip-panel">
          <div className="trip-row">
            <h2>{t('نشان‌ها', 'Badges')}</h2>
            <small className="tabular-nums">
              {t('قطعات پل', 'Bridge panels')} {n(builtPanels)} / {n(stagesMeta.length)}
            </small>
          </div>
          <div className="trip-badges">
            {badges.map(({ icon: Icon, label, won }) => (
              <div key={label} className={won ? 'won' : ''}>
                <Icon size={26} />
                <span>{label}</span>
                <span className="sr-only">{won ? t('گرفته شد', 'earned') : t('قفل', 'locked')}</span>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
};
