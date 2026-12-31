import { RoadmapVista } from './RoadmapVista';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FileText,
  Flame,
  FlaskConical,
  Layers,
  LockKeyhole,
  Navigation,
  List,
  Info,
  PencilLine,
  Play,
  RotateCcw,
  Ruler,
  Search,
  Star,
  Timer,
  Trophy,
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
  computeChapterMapSummary,
  filterChapterStages,
  findJumpTargetStageIndex,
  nodeMasteryRatio,
  stageCompanionCue,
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
  onLaunchNode: (node: NodeMetadata) => void;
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
  onLaunchNode,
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

  const jumpTargetStageIndex = useMemo(
    () => findJumpTargetStageIndex(stagesMeta),
    [stagesMeta]
  );

  const mapSummary = useMemo(() => computeChapterMapSummary(stagesMeta), [stagesMeta]);

  const companionCue = useMemo(
    () => (activeStageMeta ? stageCompanionCue(activeStageMeta, activeNodes) : null),
    [activeStageMeta, activeNodes]
  );

  const [compact, setCompact] = useState(false);
  const [collapsedId, setCollapsedId] = useState<string | null>(null);
  const directory = useRef<HTMLDetailsElement>(null);
  const chapter = useRef<HTMLElement>(null);
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    const row = rail.current;
    const active = row?.querySelector('[aria-current]');
    if (!row || !active) return;
    const {left, width} = active.getBoundingClientRect();
    row.scrollLeft += left + width / 2 - row.getBoundingClientRect().left - row.clientWidth / 2;
  }, [effectiveStageIndex, visibleStages]);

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
    if (directory.current) directory.current.open = false;
    onSelectStage(jumpTargetStageIndex);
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
    '--bcm-accent': branchTheme.accent,
  } as React.CSSProperties;

  const detailId = activeNodes.find(node => node.id === focusedNodeId)?.id ?? primaryChapterNode?.id;
  const stage = activeStageMeta;
  const hasFilters = branchFilter !== 'all' || statusFilter !== 'all' || !!searchQuery;
  const selectChapter = (index: number) => {
    if (directory.current) directory.current.open = false;
    onSelectStage(index);
    chapter.current?.focus({preventScroll:true});
    chapter.current?.scrollIntoView({block:'start', behavior:prefersReducedMotion() ? 'auto' : 'smooth'});
  };

  return (
    <div className="bcm-layout" style={themeStyle} data-testid="journey-bridge-map">
      <div className="rm-stack bcm-intro">
        <RoadmapVista title={t('پل یادگیری','Learning bridge')}
          label={t(`${n(finishedCount)} از ${n(totalCount)} مهارت · ${n(overallPercent)}٪`,
            `${n(finishedCount)} of ${n(totalCount)} skills · ${n(overallPercent)}%`)}
          value={finishedCount} total={totalCount}>
          <span><Layers/><bdi dir="ltr">{n(mapSummary.builtChapters)} / {n(mapSummary.totalChapters)}</bdi> {t('فصل','chapters')}</span>
          <span><Flame/>{n(p.streak)} {t('روز','days')}</span>
        </RoadmapVista>
        <div className="rm-panel bcm-browser">
          <details className="bcm-directory" ref={directory} data-testid="journey-chapter-accordion">
            <summary><Search/>{t('جست‌وجو و فهرست فصل‌ها','Find a chapter')}
              <small>{n(visibleStages.length)} {t('فصل','chapters')}</small><ChevronDown/></summary>
            <div className="rm-stack">
              <label className="rm-query"><Search/>
                <input type="search" value={searchQuery} onChange={event => setSearchQuery(event.target.value)}
                  aria-label={t('جست‌وجوی فصل یا مهارت','Search chapters or skills')}
                  placeholder={t('نام فصل یا مهارت…','Chapter or skill…')}/>
              </label>
              <div className="bcm-filters">
                {isParallelTrack && <label className="rm-field">{t('شاخه','Branch')}
                  <select value={branchFilter} data-testid="journey-branch-filter"
                    onChange={event => handleBranchSelect(event.target.value as DisciplineBranchId)}>
                    {availableBranches.map(id => <option key={id} value={id}>
                      {id === 'all' ? t('همه','All') : DISCIPLINE_BRANCHES[id].shortLabel[i]}
                    </option>)}
                  </select>
                </label>}
                <label className="rm-field">{t('وضعیت','Status')}
                  <select value={statusFilter} onChange={event => setStatusFilter(event.target.value as ChapterStatusFilter)}>
                    {STATUS_FILTERS.map(sf => <option key={sf.id} value={sf.id}>{t(sf.fa,sf.en)}</option>)}
                  </select>
                </label>
              </div>
              <div className="rm-scroll">
                {visibleStages.map(meta => (
                  <div key={meta.stageIndex} data-testid={`journey-bay-${meta.stageIndex}`}>
                    <button className="er-topic" type="button" aria-pressed={meta.stageIndex === effectiveStageIndex}
                      onClick={() => selectChapter(meta.stageIndex)}>
                      <span className="er-index">{meta.built ? <Check/> : n(meta.stageIndex + 1)}</span>
                      <span>{meta.stage.title[i]}<small>{meta.branchLabel[i]} · {n(meta.estimatedMinutes)} {t('دقیقه','min')}</small></span>
                      <bdi dir="ltr">{n(meta.completedCount)}/{n(meta.totalCount)}</bdi>
                    </button>
                  </div>
                ))}
                {!visibleStages.length && <p role="status">{t('فصلی پیدا نشد.','No chapters found.')}</p>}
              </div>
              <small>{t('زمان تقریبی باقی‌مانده','Estimated time left')} · {n(mapSummary.remainingMinutes)} {t('دقیقه','min')}</small>
            </div>
          </details>
          {!!visibleStages.length && <nav ref={rail} className="bcm-rail" aria-label={t('انتخاب سریع فصل','Jump to chapter')}>
            {visibleStages.map(meta => <button key={meta.stageIndex} type="button"
              title={meta.stage.title[i]} aria-label={`${n(meta.stageIndex + 1)} · ${meta.stage.title[i]}`}
              aria-current={meta.stageIndex === effectiveStageIndex ? 'step' : undefined}
              onClick={() => onSelectStage(meta.stageIndex)}>
              {meta.built ? <Check/> : n(meta.stageIndex + 1)}
              {meta.mistakesCount + meta.dueCount > 0 && <i/>}
            </button>)}
          </nav>}
          {(hasFilters || effectiveStageIndex !== jumpTargetStageIndex) &&
            <button type="button" className="rm-secondary" onClick={handleJumpToCurrent}>
              <Navigation/>{hasFilters ? t('پاک‌کردن فیلترها و بازگشت','Reset filters and return') : t('برگشت به گام فعلی','Back to current step')}
            </button>}
        </div>
      </div>

      {visibleStages.length && stage ? (
        <article className="bcm-main rm-stack" ref={chapter} tabIndex={-1} aria-label={stage.stage.title[i]}>
          <header className="rm-panel bcm-unit">
            <div className="er-line">
              <strong>{t('فصل','Chapter')} {n(stage.stageIndex + 1)} · {stage.branchLabel[i]}</strong>
              <span><Clock/>{n(stage.estimatedMinutes)} {t('دقیقه','min')}</span>
            </div>
            <h2>{stage.stage.title[i]}</h2>
            <BilingualSubtitle langMode={langMode} fa={stage.stage.title[0]} en={stage.stage.title[1]} as="span"/>
            <div className="er-line">
              <span>{t(`${n(stage.completedCount)} از ${n(stage.totalCount)} مهارت`,`${n(stage.completedCount)} of ${n(stage.totalCount)} skills`)}</span>
              <b>{n(chapterPercent)}{t('٪','%')}</b>
            </div>
            <progress value={chapterPercent} max={100} aria-label={stage.stage.title[i]}/>
            <div className="bcm-actions">
              {primaryChapterNode?.clickable && <button type="button" className="rm-primary"
                onClick={() => onLaunchNode(primaryChapterNode)}>
                <Play fill="currentColor"/>{primaryChapterNode.status === 'review' ? t('مرور فصل','Review chapter')
                  : stage.built ? t('تمرین دوباره','Practice again') : t('شروع گام بعدی','Start next step')}
              </button>}
              {!stage.hasActiveMission && !stage.built &&
                <button type="button" className="rm-secondary" onClick={() => onMoveStartAt(stage.stage.ids[0])}>
                  <Compass/>{t('فصل اصلی من','Set as focus')}
                </button>}
            </div>
            {isExamGoal && stage.stage.ids.includes('volume') ?
              <small>{t('مرور یکاها، گشتاور و تنش پیش از کنکور. اگر مسلطی از فصل دوم شروع کن.',
                'Review SI units, moments and stress. Already confident? Start with chapter 2.')}</small>
              : !!stage.prerequisiteLabels.length && <small>{t('پیش‌نیاز پیشنهادی','Suggested prerequisites')} · {stage.prerequisiteLabels.map(lbl => lbl[i]).join(fa ? '، ' : ', ')}</small>}
          </header>
          <div className="er-line">
            <h2>{t('گام‌های فصل','Chapter steps')}</h2>
            <button type="button" className="rm-secondary" aria-pressed={compact} onClick={() => setCompact(!compact)}>
              <List/>{t('نمای فشرده','Compact')}
            </button>
          </div>
          <ol className="bcm-trail" data-compact={compact}>
            {activeNodes.map(node => {
              const Icon = node.status === 'done' ? Check : !node.clickable ? LockKeyhole
                : node.status === 'review' ? RotateCcw : NODE_KIND_ICON[node.kind];
              const selected = detailId === node.id && collapsedId !== node.id;
              const review = node.missedCount + node.dueCount;
              return <li key={node.id} data-status={node.status} data-selected={selected}
                data-returned={returnHighlightNodeId === node.id}>
                <button type="button" className="bcm-launch" data-node-id={node.id}
                  ref={el => {nodeRefs.current[node.id] = el;}}
                  data-testid={`journey-node-${node.id}`} disabled={!node.clickable}
                  aria-current={node.status === 'current' ? 'step' : undefined}
                  onClick={() => onLaunchNode(node)}>
                  <span className="bcm-medal" style={{'--mastery':nodeMasteryRatio(node)+'turn'} as React.CSSProperties}>
                    <Icon size={22} strokeWidth={2.5}/>
                  </span>
                  <span className="bcm-copy">
                    <small>{node.kindLabel[i]} · {node.statusLabel[i]} · {n(node.estimatedMinutes)} {t('دقیقه','min')}</small>
                    <strong>{node.title[i]}</strong>
                    <BilingualSubtitle langMode={langMode} fa={node.title[0]} en={node.title[1]} as="span"/>
                  </span>
                  <Forward/>
                </button>
                {!compact && <div className="bcm-foot">
                  <button type="button" aria-expanded={selected} onClick={() => {
                    setCollapsedId(selected ? node.id : null);
                    if (!selected) onFocusNode(node.id);
                  }}>
                    <Info/>{t('جزئیات','Details')}
                  </button>
                  <a href={node.lessonUrl}>{t('درسنامه','Lesson')}<ArrowUpRight/></a>
                </div>}
                {selected && !compact && <div className="bcm-detail" data-testid="journey-chapter-detail">
                  <span>{t(`${n(node.answeredPassedCount)} از ${n(node.questionCount)} تمرین`,`${n(node.answeredPassedCount)} of ${n(node.questionCount)} drills`)}
                    {!!review && <> · {n(review)} {t('مرور','due')}</>}</span>
                  <button className="rm-secondary" type="button" data-testid="journey-detail-start"
                    disabled={!node.clickable} onClick={() => onLaunchNode(node)}>
                    <Play/>{review ? t('مرور','Review') : t('شروع','Start')}
                  </button>
                </div>}
              </li>;
            })}
          </ol>
          <div className="rm-panel bcm-cap">
            <Trophy/>
            <strong>{stage.built ? t('این قطعهٔ پل ساخته شد!','Bridge span complete!')
              : t(`${n(stage.totalCount-stage.completedCount)} مهارت تا ساخت این قطعهٔ پل`,
                `${n(stage.totalCount-stage.completedCount)} skills left to build this span`)}</strong>
          </div>
          <footer className="er-line">
            <button type="button" className="rm-secondary" disabled={!prevVisibleStage}
              onClick={() => prevVisibleStage && selectChapter(prevVisibleStage.stageIndex)}>
              <Backward/>{t('قبلی','Previous')}
            </button>
            <bdi dir="ltr">{n(visiblePosition+1)} / {n(visibleStages.length)}</bdi>
            <button type="button" className="rm-secondary" disabled={!nextVisibleStage}
              onClick={() => nextVisibleStage && selectChapter(nextVisibleStage.stageIndex)}>
              {t('بعدی','Next')}<Forward/>
            </button>
          </footer>
        </article>
      ) : <p className="rm-panel" role="status">{t('فیلتر یا عبارت جست‌وجو را تغییر بده.','Try another search or filter.')}</p>}
      <aside className="rm-stack bcm-aside" aria-label={t('ابزار تمرین','Practice tools')}>
        {!!visibleStages.length && companionCue && <div className="rm-panel bcm-guide">
          <img alt="" src={companionCue.image} width={78} height={92}/>
          <p>{t(companionCue.captionFa, companionCue.captionEn)}</p>
        </div>}
        <section className="rm-panel bcm-tools">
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
              <span>{t('آرشیو ۱۳۹۴ تا ۱۴۰۵', 'Archive 1394–1405')}</span>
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

        <section className="rm-panel bcm-tools">
          <div className="er-line">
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
