import { BridgeProgress } from './BridgeProgress';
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
  Clock,
  Compass,
  FileText,
  Flame,
  FlaskConical,
  GitBranch,
  Layers,
  LockKeyhole,
  Navigation,
  PencilLine,
  Play,
  RotateCcw,
  Ruler,
  Search,
  Star,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { ARSHAD_1264_EXAMS, type ArshadExamYear } from '../../data/arshad/arshad_1264_exams';
import {
  buildChapterNodes,
  DISCIPLINE_BRANCHES,
  getAvailableBranchesForTrack,
  type DisciplineBranchId,
  type JourneyNodeKind,
  type NodeMetadata,
  type StageMetadata,
} from '../../lib/journey/journey_plan';
import {
  BRANCH_THEMES,
  buildWindingCableGeometry,
  computeChapterMapSummary,
  filterChapterStages,
  findJumpTargetStageIndex,
  nodeMasteryRatio,
  stageCompanionCue,
  windingOffsetFactor,
  type ChapterStatusFilter,
} from '../../lib/journey/chapter_map';
import { type Item } from '../../lib/journey/missions';
import { type Progress } from '../../lib/journey/progress';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import type { Run } from './Session';
import './chapter-map.css';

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

const NODE_KIND_ICON: Record<
  JourneyNodeKind,
  React.ComponentType<{ size?: number; strokeWidth?: number }>
> = {
  lesson: BookOpen,
  practice: PencilLine,
  lab: FlaskConical,
  review: RotateCcw,
  challenge: Trophy,
};

const STATUS_FILTERS: readonly { id: ChapterStatusFilter; fa: string; en: string }[] = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'active', fa: 'در حال یادگیری', en: 'In progress' },
  { id: 'review', fa: 'نیاز به مرور', en: 'Needs review' },
  { id: 'done', fa: 'ساخته‌شده', en: 'Built' },
];

const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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
  const Backward = fa ? ChevronRight : ChevronLeft;

  const [branchFilter, setBranchFilter] = useState<DisciplineBranchId>('all');
  const [statusFilter, setStatusFilter] = useState<ChapterStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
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
    () => filterChapterStages(stagesMeta, branchFilter, statusFilter, searchQuery),
    [stagesMeta, branchFilter, statusFilter, searchQuery]
  );

  const effectiveStageIndex = useMemo(() => {
    if (visibleStages.some((s) => s.stageIndex === activeStageIndex)) {
      return activeStageIndex;
    }
    return visibleStages[0]?.stageIndex ?? activeStageIndex;
  }, [visibleStages, activeStageIndex]);

  const activeStageMeta = stagesMeta[effectiveStageIndex] ?? stagesMeta[0];
  const visiblePosition = visibleStages.findIndex((s) => s.stageIndex === effectiveStageIndex);
  const prevVisibleStage = visiblePosition > 0 ? visibleStages[visiblePosition - 1] : null;
  const nextVisibleStage =
    visiblePosition >= 0 && visiblePosition < visibleStages.length - 1
      ? visibleStages[visiblePosition + 1]
      : null;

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

  const jumpTargetStageIndex = useMemo(
    () => findJumpTargetStageIndex(stagesMeta),
    [stagesMeta]
  );

  const mapSummary = useMemo(() => computeChapterMapSummary(stagesMeta), [stagesMeta]);

  const companionCue = useMemo(
    () => (activeStageMeta ? stageCompanionCue(activeStageMeta, activeNodes) : null),
    [activeStageMeta, activeNodes]
  );

  const cableGeom = useMemo(
    () => buildWindingCableGeometry(activeNodes.length, 132, 43, 48, 56),
    [activeNodes.length]
  );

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
    const nextVisible = filterChapterStages(stagesMeta, branch, statusFilter, searchQuery);
    if (nextVisible.length > 0 && !nextVisible.some((s) => s.stageIndex === activeStageIndex)) {
      onSelectStage(nextVisible[0].stageIndex);
    }
  };

  const handleJumpToCurrent = () => {
    setBranchFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
    onSelectStage(jumpTargetStageIndex);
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

  const isParallelTrack =
    availableBranches.filter((b) => b !== 'all' && b !== 'foundation').length > 1;
  const overallPercent = totalCount > 0 ? Math.round((finishedCount / totalCount) * 100) : 0;
  const branchTheme = activeStageMeta
    ? BRANCH_THEMES[activeStageMeta.branchId]
    : BRANCH_THEMES.foundation;

  const primaryChapterNode =
    activeNodes.find((node) => node.status === 'review') ??
    activeNodes.find((node) => node.status === 'current') ??
    activeNodes.find((node) => node.status === 'available') ??
    activeNodes[0];

  const chapterPercent =
    activeStageMeta && activeStageMeta.totalCount > 0
      ? Math.round((activeStageMeta.completedCount / activeStageMeta.totalCount) * 100)
      : 0;

  const themeStyle = {
    '--bcm-banner-start': branchTheme.bannerStart,
    '--bcm-banner-end': branchTheme.bannerEnd,
    '--bcm-accent': branchTheme.accent,
    '--bcm-accent-deep': branchTheme.accentDeep,
  } as React.CSSProperties;

  return (
    <div className="trip-layout trip-p1-layout bcm-layout" style={themeStyle}>
      {/* Main Winding Engineering Map Column */}
      <section
        className="trip-panel trip-map bcm-map-panel"
        aria-label={t('نقشهٔ اجرایی پل یادگیری', 'Bridge execution learning map')}
        data-testid="journey-bridge-map"
      >
        {/* Bridge Hero & Live Study Pulse */}
        <header className="bcm-hero">
          <div className="bcm-hero-top">
            <div>
              <h2>{t('نقشهٔ فصل‌های مهندسی عمران', 'Civil engineering chapter map')}</h2>
              <p className="bcm-hero-sub">
                {t(
                  'مسیر پلکانی ساخت پل یادگیری؛ هر گره یک مهارت کاربردی با تمرین فوری و درسنامهٔ دانشگاهی است.',
                  'Step-by-step engineering trail—every node pairs active drills with its full university lesson.'
                )}
              </p>
            </div>
            <span className="bcm-hero-count tabular-nums">
              {n(finishedCount)} {t('از', 'of')} {n(totalCount)} {t('مأموریت', 'missions')} ·{' '}
              {fa ? `${n(overallPercent)}٪` : `${overallPercent}%`}
            </span>
          </div>

          <BridgeProgress
            finished={finishedCount}
            total={totalCount}
            label={t('پیشرفت کل مسیر', 'Overall journey progress')}
          />

          <div className="bcm-pulse-bar">
            <div className="bcm-pulse-stats tabular-nums">
              <span className="bcm-pulse-item warm">
                <Flame size={16} aria-hidden="true" />
                <span>
                  {t('زنجیره:', 'Streak:')} <strong>{n(p.streak)}</strong> {t('روز', 'd')}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="bcm-pulse-item">
                <Layers size={16} aria-hidden="true" />
                <span>
                  {t('قطعات ساخته‌شده:', 'Built spans:')}{' '}
                  <strong>
                    {n(mapSummary.builtChapters)}/{n(mapSummary.totalChapters)}
                  </strong>
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="bcm-pulse-item">
                <Clock size={16} aria-hidden="true" />
                <span>
                  {t('باقی‌مانده:', 'Remaining:')} <strong>~{n(mapSummary.remainingMinutes)}</strong>{' '}
                  {t('دقیقه', 'min')}
                </span>
              </span>
            </div>

            {effectiveStageIndex !== jumpTargetStageIndex && (
              <button
                type="button"
                className="bcm-jump-btn"
                onClick={handleJumpToCurrent}
              >
                <Navigation size={15} aria-hidden="true" />
                <span>{t('پرش به گام فعلی', 'Jump to current step')}</span>
              </button>
            )}
          </div>
        </header>

        {/* Branch Filter + Status Filter + Bilingual Search */}
        <div className="bcm-controls">
          {isParallelTrack && (
            <div
              className="bcm-branch-bar"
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

          <div className="bcm-filter-row">
            <div
              className="bcm-status-tabs"
              role="group"
              aria-label={t('فیلتر وضعیت فصل‌ها', 'Filter chapters by status')}
            >
              {STATUS_FILTERS.map((sf) => (
                <button
                  key={sf.id}
                  type="button"
                  aria-pressed={statusFilter === sf.id}
                  onClick={() => setStatusFilter(sf.id)}
                >
                  {t(sf.fa, sf.en)}
                </button>
              ))}
            </div>

            <div className="bcm-search-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                className="bcm-search-input"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t('جست‌وجوی فصل یا مهارت…', 'Search chapter or skill…')}
                aria-label={t('جست‌وجوی فصل یا مهارت', 'Search chapter or skill')}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="bcm-search-clear"
                  aria-label={t('پاک کردن جست‌وجو', 'Clear search')}
                  onClick={() => setSearchQuery('')}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Numbered Chapter Minimap Rail */}
        {visibleStages.length > 0 && (
          <div className="bcm-rail-wrap">
            <div className="bcm-rail-head">
              <span>{t('انتخاب سریع فصل', 'Quick chapter jump')}</span>
              <span className="tabular-nums">
                {t(`${n(visibleStages.length)} فصل`, `${visibleStages.length} chapters`)}
              </span>
            </div>
            <nav
              className="bcm-rail"
              aria-label={t('نوار انتخاب سریع فصل‌ها', 'Chapter quick navigation rail')}
            >
              {visibleStages.map((meta) => {
                const isCurrent = meta.stageIndex === effectiveStageIndex;
                const hasReview = meta.mistakesCount + meta.dueCount > 0;
                const tileClass = [
                  'bcm-rail-tile',
                  meta.built ? 'built' : '',
                  hasReview ? 'review' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={meta.stageIndex}
                    type="button"
                    className={tileClass}
                    aria-current={isCurrent ? 'true' : undefined}
                    title={`${t(`قطعه ${n(meta.stageIndex + 1)}`, `Span ${meta.stageIndex + 1}`)}: ${meta.stage.title[i]}`}
                    onClick={() => onSelectStage(meta.stageIndex)}
                  >
                    {meta.built ? <Check size={15} strokeWidth={3} /> : <span className="tabular-nums">{n(meta.stageIndex + 1)}</span>}
                    {hasReview && <span className="bcm-rail-dot" aria-hidden="true" />}
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* Active Chapter: Discipline Banner + Sinuous Winding Trail */}
        {visibleStages.length === 0 ? (
          <div className="bcm-empty">
            <p>
              {t(
                'فصلی با این فیلتر پیدا نشد. فیلترها را بازنشانی کن تا همهٔ مسیر نمایش داده شود.',
                'No chapters match these filters. Reset filters to view the full trail.'
              )}
            </p>
            <button type="button" className="bcm-jump-btn" onClick={handleJumpToCurrent}>
              {t('نمایش همهٔ فصل‌ها', 'Show all chapters')}
            </button>
          </div>
        ) : (
          activeStageMeta && (
            <article className="bcm-unit-stage" aria-label={activeStageMeta.stage.title[i]}>
              <header className="bcm-unit-banner">
                <div className="bcm-unit-kicker">
                  <span>
                    {t(
                      `قطعه ${n(activeStageMeta.stageIndex + 1)}`,
                      `Unit ${activeStageMeta.stageIndex + 1}`
                    )}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeStageMeta.branchLabel[i]}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeStageMeta.built
                      ? t('قطعهٔ ساخته‌شده', 'Built span')
                      : activeStageMeta.mistakesCount + activeStageMeta.dueCount > 0
                        ? t(
                            `${n(activeStageMeta.mistakesCount + activeStageMeta.dueCount)} مرور باز`,
                            `${activeStageMeta.mistakesCount + activeStageMeta.dueCount} due`
                          )
                        : activeStageMeta.hasActiveMission
                          ? t('فصل فعال تو', 'Your active unit')
                          : activeStageMeta.parallel
                            ? t('شاخهٔ موازی باز', 'Parallel · Open')
                            : t('آمادهٔ شروع', 'Ready')}
                  </span>
                </div>

                <div className="bcm-unit-head">
                  <div className="bcm-unit-title-group">
                    <h3>{activeStageMeta.stage.title[i]}</h3>
                    <BilingualSubtitle
                      langMode={langMode}
                      fa={activeStageMeta.stage.title[0]}
                      en={activeStageMeta.stage.title[1]}
                      as="span"
                    />
                  </div>

                  <div className="bcm-unit-actions">
                    {primaryChapterNode && primaryChapterNode.clickable && (
                      <button
                        type="button"
                        className="bcm-banner-cta"
                        onClick={() => handleLaunchNode(primaryChapterNode)}
                      >
                        <Play size={16} fill="currentColor" aria-hidden="true" />
                        <span>
                          {primaryChapterNode.status === 'review'
                            ? t('شروع مرور فصل', 'Review unit')
                            : activeStageMeta.built
                              ? t('مرور دوبارهٔ فصل', 'Replay unit')
                              : t('شروع گام بعدی فصل', 'Start next step')}
                        </span>
                      </button>
                    )}

                    {!activeStageMeta.hasActiveMission && !activeStageMeta.built && (
                      <button
                        type="button"
                        className="bcm-banner-pin"
                        onClick={() => onMoveStartAt(activeStageMeta.stage.ids[0])}
                      >
                        <Compass size={15} aria-hidden="true" />
                        <span>{t('فصل اصلی من', 'Set as focus')}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="bcm-unit-progress">
                  <div className="bcm-unit-progress-row tabular-nums">
                    <span>
                      {t(
                        `${n(activeStageMeta.completedCount)} از ${n(activeStageMeta.totalCount)} مهارت کامل شد`,
                        `${activeStageMeta.completedCount} of ${activeStageMeta.totalCount} skills completed`
                      )}
                    </span>
                    <span>
                      {t(
                        `~${n(activeStageMeta.estimatedMinutes)} دقیقه · ${n(chapterPercent)}٪`,
                        `~${activeStageMeta.estimatedMinutes} min · ${chapterPercent}%`
                      )}
                    </span>
                  </div>
                  <div className="bcm-unit-bar" aria-hidden="true">
                    <span style={{ width: `${chapterPercent}%` }} />
                  </div>
                </div>

                <div className="bcm-unit-prereq">
                  <Compass size={15} aria-hidden="true" />
                  <span>
                    {isExamGoal && activeStageMeta.stage.ids.includes('volume')
                      ? t(
                          'پیش‌گرمایش سریع تبدیل واحدهای SI، گشتاور و تنش (MPa) پیش از ورود به دروس ۶گانه کنکور ارشد — اگر مسلطی، مستقیم به قطعه ۲ برو.',
                          'Quick SI-unit, moment & MPa warmup before the 6 Master’s exam subjects—skip straight to Unit 2 if already fluent.'
                        )
                      : activeStageMeta.prerequisiteLabels.length > 0
                        ? `${t('پیش‌نیاز پیشنهادی: ', 'Suggested prereqs: ')}${activeStageMeta.prerequisiteLabels.map((lbl) => lbl[i]).join(fa ? '، ' : ', ')}`
                        : t(
                            'بدون پیش‌نیاز اجباری — مناسب شروع مستقیم',
                            'No prerequisite lock — start right away'
                          )}
                  </span>
                </div>
              </header>

              {/* Sinuous Winding Stepping-Stone Trail */}
              <div className="bcm-trail-canvas">
                <div className="bcm-trail-inner">
                  <div className="bcm-nodes-stage">
                    {cableGeom.segments.length > 0 && (
                      <svg
                        className={fa ? 'bcm-cable-svg is-rtl' : 'bcm-cable-svg'}
                        width={cableGeom.viewBoxWidth}
                        viewBox={`0 0 ${cableGeom.viewBoxWidth} ${cableGeom.viewBoxHeight}`}
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        {cableGeom.segments.map((seg) => {
                          const fromNode = activeNodes[seg.fromIndex];
                          const isBuiltSegment = fromNode?.status === 'done';
                          return (
                            <path
                              key={`${seg.fromIndex}-${seg.toIndex}`}
                              d={seg.d}
                              className={isBuiltSegment ? 'bcm-cable-done' : 'bcm-cable-upcoming'}
                            />
                          );
                        })}
                      </svg>
                    )}

                    <ol className="bcm-node-list" aria-label={activeStageMeta.stage.title[i]}>
                      {activeNodes.map((node, idx) => {
                        const KindIcon = NODE_KIND_ICON[node.kind];
                        const isSelected = selectedNode?.id === node.id;
                        const isReturnTarget = returnHighlightNodeId === node.id;
                        const ratio = nodeMasteryRatio(node);
                        const dashOffset = RING_CIRCUMFERENCE * (1 - ratio);
                        const indentPx = Math.round(windingOffsetFactor(idx) * 48);

                        const StatusIcon =
                          node.status === 'done'
                            ? Check
                            : node.status === 'review'
                              ? RotateCcw
                              : node.status === 'current'
                                ? Play
                                : node.status === 'available'
                                  ? KindIcon
                                  : LockKeyhole;

                        const calloutText =
                          node.status === 'current'
                            ? t('شروع کن!', 'START')
                            : node.status === 'review'
                              ? t('مرور کن!', 'REVIEW')
                              : null;

                        return (
                          <li
                            key={node.id}
                            className="bcm-node-row"
                            style={{ '--bcm-offset': `${indentPx}px` } as React.CSSProperties}
                          >
                          <div className="bcm-medallion-wrap">
                            {calloutText && (
                              <span
                                className={`bcm-callout${node.status === 'review' ? ' review' : ''}`}
                                aria-hidden="true"
                              >
                                {calloutText}
                              </span>
                            )}

                            <svg className="bcm-ring-svg" viewBox="0 0 86 86" aria-hidden="true">
                              <circle className="bcm-ring-bg" cx="43" cy="43" r={RING_RADIUS} />
                              {ratio > 0 && (
                                <circle
                                  className={`bcm-ring-fill ${node.status}`}
                                  cx="43"
                                  cy="43"
                                  r={RING_RADIUS}
                                  strokeDasharray={RING_CIRCUMFERENCE}
                                  strokeDashoffset={dashOffset}
                                />
                              )}
                            </svg>

                            <button
                              ref={(el) => {
                                nodeRefs.current[node.id] = el;
                              }}
                              type="button"
                              disabled={!node.clickable}
                              data-node-id={node.id}
                              data-testid={`journey-node-${node.id}`}
                              aria-current={node.status === 'current' ? 'step' : undefined}
                              aria-label={`${node.title[i]} — ${node.statusLabel[i]}`}
                              className={`trip-bnode bcm-stone ${node.status}${isSelected ? ' selected' : ''}${isReturnTarget ? ' returned' : ''}`}
                              onMouseEnter={() => onFocusNode(node.id)}
                              onFocus={() => onFocusNode(node.id)}
                              onClick={() => handleLaunchNode(node)}
                            >
                              <StatusIcon
                                size={24}
                                strokeWidth={node.status === 'done' ? 3 : 2.3}
                                fill={node.status === 'current' ? 'currentColor' : 'none'}
                              />
                            </button>
                          </div>

                          <div
                            className={`bcm-node-card${isSelected ? ' selected' : ''}${!node.clickable ? ' locked' : ''}`}
                            onMouseEnter={() => onFocusNode(node.id)}
                            onClick={() => {
                              if (node.clickable) handleLaunchNode(node);
                            }}
                          >
                            <div className="bcm-node-meta">
                              <span>{node.kindLabel[i]}</span>
                              <span aria-hidden="true">·</span>
                              <span className={`bcm-node-status ${node.status}`}>
                                {node.statusLabel[i]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {t(`~${n(node.estimatedMinutes)} دقیقه`, `~${node.estimatedMinutes} min`)}
                              </span>
                            </div>

                            <h4 className="bcm-node-title">{node.title[i]}</h4>
                            <BilingualSubtitle
                              langMode={langMode}
                              fa={node.title[0]}
                              en={node.title[1]}
                              as="span"
                            />

                            <div className="bcm-node-foot tabular-nums">
                              <span>
                                {t(
                                  `${n(node.answeredPassedCount)} از ${n(node.questionCount)} تمرین`,
                                  `${node.answeredPassedCount}/${node.questionCount} drills`
                                )}
                              </span>
                              <a
                                className="bcm-node-lesson-link"
                                href={node.lessonUrl}
                                onClick={(event) => event.stopPropagation()}
                              >
                                <span>{t('درسنامه', 'Lesson')}</span>
                                <ArrowUpRight size={14} aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                    </ol>
                  </div>

                  {/* Contextual Omran-C Trail Companion */}
                  {companionCue && (
                    <div className="bcm-companion">
                      <img
                        src={companionCue.image}
                        alt={t('همراه عمران\u200cسی', 'Omran-C companion')}
                        width={56}
                        height={56}
                        referrerPolicy="no-referrer"
                      />
                      <div className="bcm-companion-text">
                        <strong>{t('همراه عمران\u200cسی', 'Omran-C guide')}</strong>
                        <p>{t(companionCue.captionFa, companionCue.captionEn)}</p>
                      </div>
                    </div>
                  )}

                  {/* Unit Capstone Bridge Span Trophy */}
                  <div className={`bcm-capstone${activeStageMeta.built ? ' built' : ''}`}>
                    <span className="bcm-capstone-icon" aria-hidden="true">
                      <Trophy size={24} />
                    </span>
                    <div className="bcm-capstone-copy">
                      <strong>
                        {activeStageMeta.built
                          ? t(
                              `قطعهٔ ${n(activeStageMeta.stageIndex + 1)} پل با موفقیت نصب شد!`,
                              `Bridge Span ${activeStageMeta.stageIndex + 1} installed!`
                            )
                          : t(
                              `نشان تکمیل قطعهٔ ${n(activeStageMeta.stageIndex + 1)} پل`,
                              `Bridge Span ${activeStageMeta.stageIndex + 1} capstone`
                            )}
                      </strong>
                      <span>
                        {activeStageMeta.built
                          ? t(
                              'همهٔ مهارت‌های این فصل کامل شده‌اند؛ به قطعهٔ بعدی برو یا هر گره را دوباره مرور کن.',
                              'Every skill in this unit is complete—advance to the next span or replay any node.'
                            )
                          : t(
                              `${n(activeStageMeta.totalCount - activeStageMeta.completedCount)} مهارت دیگر تا ساخت کامل این قطعه از پل باقی مانده است.`,
                              `${activeStageMeta.totalCount - activeStageMeta.completedCount} skill(s) remaining to finish this bridge span.`
                            )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Previous / Next Chapter Navigation Bar */}
              <footer className="bcm-unit-nav">
                <button
                  type="button"
                  disabled={!prevVisibleStage}
                  onClick={() => prevVisibleStage && onSelectStage(prevVisibleStage.stageIndex)}
                >
                  <Backward size={16} aria-hidden="true" />
                  <span>
                    {prevVisibleStage
                      ? t(`قطعه ${n(prevVisibleStage.stageIndex + 1)}`, `Unit ${prevVisibleStage.stageIndex + 1}`)
                      : t('فصل قبلی', 'Previous')}
                  </span>
                </button>
                <span className="tabular-nums" style={{ fontSize: '0.86rem', color: 'var(--sub)', fontWeight: 700 }}>
                  {n(activeStageMeta.stageIndex + 1)} / {n(stagesMeta.length)}
                </span>
                <button
                  type="button"
                  disabled={!nextVisibleStage}
                  onClick={() => nextVisibleStage && onSelectStage(nextVisibleStage.stageIndex)}
                >
                  <span>
                    {nextVisibleStage
                      ? t(`قطعه ${n(nextVisibleStage.stageIndex + 1)}`, `Unit ${nextVisibleStage.stageIndex + 1}`)
                      : t('فصل بعدی', 'Next')}
                  </span>
                  <Forward size={16} aria-hidden="true" />
                </button>
              </footer>
            </article>
          )
        )}

        {/* Collapsible Directory of All Chapters (keeps every bay reachable without cluttering the viewport) */}
        <details className="bcm-directory" data-testid="journey-chapter-accordion">
          <summary>
            <Layers size={18} aria-hidden="true" />
            <span>{t('فهرست کامل فصل‌های این مسیر', 'Full chapter directory')}</span>
            <small className="tabular-nums">
              {n(visibleStages.length)} {t('فصل', 'chapters')}
            </small>
            <ChevronDown size={18} className="bcm-chev" aria-hidden="true" />
          </summary>
          <div className="bcm-dir-grid">
            {visibleStages.map((meta) => {
              const isExpanded = meta.stageIndex === effectiveStageIndex;
              return (
                <div
                  key={`${meta.stageIndex}-${meta.stage.title[1]}`}
                  className={`bcm-dir-item${isExpanded ? ' expanded' : ''}${meta.built ? ' built' : ''}`}
                  data-testid={`journey-bay-${meta.stageIndex}`}
                >
                  <button
                    type="button"
                    className="bcm-dir-btn"
                    aria-expanded={isExpanded}
                    onClick={() => onSelectStage(meta.stageIndex)}
                  >
                    <span className="bcm-dir-num tabular-nums" aria-hidden="true">
                      {meta.built ? <Check size={15} strokeWidth={3} /> : n(meta.stageIndex + 1)}
                    </span>
                    <span className="bcm-dir-copy">
                      <strong>{meta.stage.title[i]}</strong>
                      <span>
                        {meta.branchLabel[i]} · ~{n(meta.estimatedMinutes)} {t('دقیقه', 'min')}
                      </span>
                    </span>
                    <span className="bcm-dir-ratio tabular-nums">
                      {n(meta.completedCount)}/{n(meta.totalCount)}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </details>
      </section>

      {/* Desktop Sticky Chapter & Node Detail Inspector + Practice Tools + Badges */}
      <aside
        className="trip-tools trip-p1-aside"
        aria-label={t('جزئیات فصل و ابزار تمرین', 'Chapter details and practice tools')}
      >
        {activeStageMeta && selectedNode && (
          <section className="trip-panel trip-detail-card" data-testid="journey-chapter-detail">
            <div className="trip-detail-kicker">
              <span>
                {t(
                  `جزئیات قطعه ${n(activeStageMeta.stageIndex + 1)}`,
                  `Span ${activeStageMeta.stageIndex + 1} Details`
                )}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeStageMeta.branchLabel[i]}</span>
            </div>
            <h2>{activeStageMeta.stage.title[i]}</h2>
            <div className="trip-detail-stats tabular-nums">
              <span>
                <CheckCircle2 size={15} aria-hidden="true" />
                {t(
                  `${n(activeStageMeta.completedCount)} از ${n(activeStageMeta.totalCount)} مأموریت کامل`,
                  `${activeStageMeta.completedCount}/${activeStageMeta.totalCount} completed`
                )}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <Clock size={15} aria-hidden="true" />
                {t(
                  `~${n(activeStageMeta.estimatedMinutes)} دقیقه کل فصل`,
                  `~${activeStageMeta.estimatedMinutes} min total`
                )}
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
              <span>{t('آزمون‌های رسمی ۱۳۹۴–۱۴۰۵', 'Official 1394–1405 exams')}</span>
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
