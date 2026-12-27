import { FACULTY_CURRICULUM_GRAPH } from '../../data/curriculum_graph';
import { stagesFor, type Goal, type Pair, type Specialty, type Stage } from '../../data/journey';
import { drills, vocabulary } from '../../data/journey/journey_drills';
import { UNIVERSITY_FACULTIES, type FacultyId } from '../../data/university_faculties';
import {
  getMissionFacultyId,
  getMissionLessonUrl,
  missionSlotCount,
  missionTitle,
  type Item,
} from './missions';
import { completed, missionItems, plan, sprintItems, type Mode, type Progress } from './progress';

export type JourneyNodeKind = 'lesson' | 'practice' | 'lab' | 'review' | 'challenge';

export type JourneyNodeStatus = 'done' | 'review' | 'current' | 'available' | 'locked';

export type DisciplineBranchId =
  | 'all'
  | 'foundation'
  | 'structures'
  | 'geotech'
  | 'water'
  | 'roads'
  | 'construction'
  | 'konkoor';

export interface DisciplineBranchMeta {
  id: Exclude<DisciplineBranchId, 'all'>;
  label: Pair;
  shortLabel: Pair;
  parallel: boolean;
}

export interface StageMetadata {
  stageIndex: number;
  stage: Stage;
  branchId: Exclude<DisciplineBranchId, 'all'>;
  branchLabel: Pair;
  parallel: boolean;
  primaryFacultyId?: FacultyId;
  prerequisiteFaculties: readonly FacultyId[];
  prerequisiteLabels: Pair[];
  completedCount: number;
  totalCount: number;
  dueCount: number;
  mistakesCount: number;
  estimatedMinutes: number;
  built: boolean;
  hasActiveMission: boolean;
}

export interface NodeMetadata {
  id: string;
  stageIndex: number;
  indexInStage: number;
  title: Pair;
  kind: JourneyNodeKind;
  kindLabel: Pair;
  status: JourneyNodeStatus;
  statusLabel: Pair;
  estimatedMinutes: number;
  questionCount: number;
  answeredPassedCount: number;
  missedCount: number;
  dueCount: number;
  facultyId?: FacultyId;
  lessonUrl: string;
  clickable: boolean;
}

export interface DailyRecommendation {
  kind: 'mistakes' | 'due_review' | 'next_mission' | 'sprint_mastery';
  skillTitle: Pair;
  reason: Pair;
  estimatedMinutes: number;
  ctaLabel: Pair;
  mode: Mode;
  items: Item[];
  missionId?: string;
  stageIndex: number;
  questionCount: number;
}

const FACULTY_TITLE_MAP = new Map<FacultyId, Pair>(
  UNIVERSITY_FACULTIES.map((f) => [f.id, [f.titleFa, f.titleEn]])
);

export const DISCIPLINE_BRANCHES: Record<Exclude<DisciplineBranchId, 'all'>, DisciplineBranchMeta> = {
  foundation: {
    id: 'foundation',
    label: ['پایه و مکانیک', 'Foundations & Mechanics'],
    shortLabel: ['پایه', 'Basics'],
    parallel: false,
  },
  structures: {
    id: 'structures',
    label: ['سازه، بتن، فولاد و زلزله', 'Structures, Concrete, Steel & Seismic'],
    shortLabel: ['سازه', 'Structures'],
    parallel: true,
  },
  geotech: {
    id: 'geotech',
    label: ['مکانیک خاک و پی', 'Soil & Foundations'],
    shortLabel: ['خاک و پی', 'Geotech'],
    parallel: true,
  },
  water: {
    id: 'water',
    label: ['آب، سیالات و هیدرولیک', 'Water & Hydraulics'],
    shortLabel: ['آب', 'Water'],
    parallel: true,
  },
  roads: {
    id: 'roads',
    label: ['راه، روسازی و حمل‌ونقل', 'Roads & Transport'],
    shortLabel: ['راه', 'Roads'],
    parallel: true,
  },
  construction: {
    id: 'construction',
    label: ['نقشه‌برداری، کارگاه و اجرا', 'Surveying, Site & Project'],
    shortLabel: ['اجرا و پروژه', 'Site & Project'],
    parallel: true,
  },
  konkoor: {
    id: 'konkoor',
    label: ['آزمون‌های رسمی کنکور ارشد', 'Official M.Sc. Konkoor Exams'],
    shortLabel: ['کنکور ۱۳۹۴–۱۴۰۵', 'Konkoor 1394–1405'],
    parallel: true,
  },
};

function isKonkoorMissionId(missionId: string): boolean {
  return missionId.startsWith('k14') || missionId.startsWith('k13');
}

const LAB_MISSION_IDS = new Set<string>([
  'volume',
  'moment',
  'stress',
  'strain',
  'axial',
  'torsion',
  'bending',
  'f2_det_beams_nvm',
  'f2_truss_analysis',
  'f2_frame_analysis',
  'f3_phase',
  'f3_classification',
  'f3_permeability',
  'f3_consolidation',
  'f3_shear_strength',
  'f3_bearing',
  'f5_mix_design',
  'f5_beam_design',
  'f6_bolted',
  'f6_welded',
  'f7_dynamics',
  'f7_spectrum',
  'f8_hydraulics',
  'f8_open_channel',
  'f9_leveling',
  'f9_traversing',
]);

const PRACTICE_MISSION_IDS = new Set<string>([
  'f1_vectors',
  'f1_moments',
  'f1_equilibrium',
  'f1_trusses',
  'f1_inertia',
  'f2_force_method',
  'f2_disp_method',
  'f2_moment_dist',
  'f2_influence_lines',
  'f3_effective_stress',
  'f3_lateral_pressure',
  'f3_slope_stability',
  'f4_curves',
  'f4_sight',
  'f4_flex_pave',
  'f4_rigid_pave',
  'f5_shear_torsion',
  'f5_col_design',
  'f6_tension',
  'f6_compression',
  'f6_beams',
  'f12_a2',
  'f12_a4',
  'f12_b2',
  'f12_e1',
  'f12_e2',
]);

export const NODE_KIND_LABELS: Record<JourneyNodeKind, Pair> = {
  lesson: ['درس کوتاه', 'Lesson'],
  practice: ['تمرین فعال', 'Practice'],
  lab: ['آزمایش و محاسبه', 'Lab & Drill'],
  review: ['مرور موعددار', 'Review'],
  challenge: ['چالش فصل', 'Chapter challenge'],
};

export const NODE_STATUS_LABELS: Record<JourneyNodeStatus, Pair> = {
  done: ['تکمیل‌شده', 'Completed'],
  review: ['نیاز به مرور', 'Needs review'],
  current: ['پیشنهاد الان', 'Up next'],
  available: ['باز و در دسترس', 'Open'],
  locked: ['پس از گام قبل', 'After previous'],
};

export function classifyStageBranch(stage: Stage): Exclude<DisciplineBranchId, 'all'> {
  const firstId = stage.ids[0] ?? '';
  if (isKonkoorMissionId(firstId)) return 'konkoor';

  const faculties = stage.ids.map(getMissionFacultyId).filter((f): f is FacultyId => Boolean(f));
  const counts = new Map<FacultyId, number>();
  for (const fac of faculties) {
    counts.set(fac, (counts.get(fac) ?? 0) + 1);
  }

  let dominant: FacultyId | undefined;
  let maxCount = 0;
  for (const [fac, cnt] of counts.entries()) {
    if (cnt > maxCount) {
      dominant = fac;
      maxCount = cnt;
    }
  }

  if (stage.ids.includes('reaction') && stage.ids.includes('pressure') && stage.ids.includes('flow')) {
    return 'structures';
  }
  if (stage.ids.includes('volume') && stage.ids.includes('moment')) {
    return 'foundation';
  }
  if (stage.ids.includes('f11_bridges')) {
    return 'construction';
  }

  switch (dominant) {
    case 'fac03':
      return 'geotech';
    case 'fac08':
      return 'water';
    case 'fac04':
      return 'roads';
    case 'fac05':
    case 'fac06':
    case 'fac07':
    case 'fac11':
      return 'structures';
    case 'fac02':
      return stage.ids.includes('f2_prereq_review') ? 'foundation' : 'structures';
    case 'fac09':
    case 'fac10':
      return 'construction';
    case 'fac01':
    case 'fac12':
    case 'fac13':
    default:
      return 'foundation';
  }
}

export function classifyNodeKind(
  missionId: string,
  indexInStage: number,
  stageLength: number,
  needsReview: boolean
): JourneyNodeKind {
  if (needsReview) return 'review';
  if (
    isKonkoorMissionId(missionId) ||
    missionId.includes('capstone') ||
    missionId === 'reaction' ||
    missionId === 'pressure' ||
    missionId === 'flow' ||
    missionId === 'f10_handover_dl' ||
    (stageLength >= 4 && indexInStage === stageLength - 1)
  ) {
    return 'challenge';
  }
  if (LAB_MISSION_IDS.has(missionId) || Boolean(drills[missionId])) {
    return 'lab';
  }
  if (PRACTICE_MISSION_IDS.has(missionId) || Boolean(vocabulary[missionId])) {
    return 'practice';
  }
  return 'lesson';
}

export function estimateMissionMinutes(missionId: string, mode: Mode = 'lesson', itemCount?: number): number {
  if (mode === 'sprint') return 5;
  if (mode === 'placement') return 3;
  if (mode === 'review') {
    const count = Math.max(1, Math.min(5, itemCount ?? 3));
    return Math.max(2, Math.round(count * 1.2));
  }
  const slots = itemCount ?? missionSlotCount(missionId);
  if (isKonkoorMissionId(missionId)) {
    return Math.max(10, Math.min(35, Math.round(slots * 1.1)));
  }
  if (drills[missionId]) return 4;
  if (vocabulary[missionId]) return 3;
  return slots <= 2 ? 5 : Math.min(15, slots * 2);
}

export function buildStageMetadataList(p: Progress, now: Date): StageMetadata[] {
  const stages = stagesFor(p.goal, p.specialty);
  const summary = plan(p, now);
  const dueSet = new Set(summary.due.map((it) => `${it.id}.${it.slot}`));
  const mistakeSet = new Set(summary.mistakes.map((it) => `${it.id}.${it.slot}`));

  return stages.map((stage, stageIndex) => {
    const branchId = classifyStageBranch(stage);
    const branchMeta = DISCIPLINE_BRANCHES[branchId];
    const primaryFacultyId = stage.ids.map(getMissionFacultyId).find((f): f is FacultyId => Boolean(f));
    const prerequisiteFaculties =
      primaryFacultyId && branchId !== 'foundation' && branchId !== 'konkoor'
        ? FACULTY_CURRICULUM_GRAPH[primaryFacultyId].prerequisiteFaculties
        : [];
    const prerequisiteLabels: Pair[] = prerequisiteFaculties.map(
      (fid) => FACULTY_TITLE_MAP.get(fid) ?? [fid, fid]
    );

    let completedCount = 0;
    let dueCount = 0;
    let mistakesCount = 0;
    let estimatedMinutes = 0;

    for (const id of stage.ids) {
      if (completed(p, id)) completedCount += 1;
      estimatedMinutes += estimateMissionMinutes(id, 'lesson');
      for (const item of missionItems(id)) {
        const key = `${item.id}.${item.slot}`;
        if (mistakeSet.has(key)) mistakesCount += 1;
        else if (dueSet.has(key)) dueCount += 1;
      }
    }

    return {
      stageIndex,
      stage,
      branchId,
      branchLabel: branchMeta.label,
      parallel: branchMeta.parallel,
      primaryFacultyId,
      prerequisiteFaculties,
      prerequisiteLabels,
      completedCount,
      totalCount: stage.ids.length,
      dueCount,
      mistakesCount,
      estimatedMinutes,
      built: completedCount === stage.ids.length && stage.ids.length > 0,
      hasActiveMission: Boolean(summary.next && stage.ids.includes(summary.next)),
    };
  });
}

export function getAvailableBranchesForTrack(stagesMeta: StageMetadata[]): DisciplineBranchId[] {
  const seen = new Set<Exclude<DisciplineBranchId, 'all'>>();
  for (const meta of stagesMeta) {
    seen.add(meta.branchId);
  }
  const order: Exclude<DisciplineBranchId, 'all'>[] = [
    'foundation',
    'structures',
    'geotech',
    'water',
    'roads',
    'construction',
    'konkoor',
  ];
  return ['all', ...order.filter((b) => seen.has(b))];
}

/**
 * Builds node metadata for a single chapter.
 * Parallel civil engineering branches (soil, water, roads, structures, site, konkoor)
 * are never artificially locked behind unrelated branches: the first uncompleted mission
 * of any parallel chapter is immediately open so learners can follow real curriculum
 * prerequisites without a forced linear sequence.
 */
export function buildChapterNodes(
  p: Progress,
  stageIndex: number,
  now: Date
): NodeMetadata[] {
  const stages = stagesFor(p.goal, p.specialty);
  const stage = stages[stageIndex];
  if (!stage) return [];

  const summary = plan(p, now);
  const branchId = classifyStageBranch(stage);
  const isParallelBranch = DISCIPLINE_BRANCHES[branchId].parallel;

  const dueSet = new Set(summary.due.map((it) => `${it.id}.${it.slot}`));
  const mistakeSet = new Set(summary.mistakes.map((it) => `${it.id}.${it.slot}`));
  const firstUnfinishedIdx = stage.ids.findIndex((id) => !completed(p, id));

  return stage.ids.map((id, indexInStage) => {
    const items = missionItems(id);
    const done = completed(p, id);
    const isNext = id === summary.next;
    let answeredPassedCount = 0;
    let missedCount = 0;
    let dueCount = 0;

    for (const item of items) {
      const key = `${item.id}.${item.slot}`;
      if (p.records[key]?.passed) answeredPassedCount += 1;
      if (mistakeSet.has(key)) missedCount += 1;
      else if (dueSet.has(key)) dueCount += 1;
    }

    const needsReview = missedCount > 0 || dueCount > 0;
    const isKonkoor = isKonkoorMissionId(id);
    const isParallelEntry = isParallelBranch && indexInStage === firstUnfinishedIdx;
    const isStageStart = indexInStage === 0;
    const previousDone = indexInStage > 0 && completed(p, stage.ids[indexInStage - 1]);

    let status: JourneyNodeStatus;
    if (needsReview) {
      status = 'review';
    } else if (done) {
      status = 'done';
    } else if (isNext) {
      status = 'current';
    } else if (isKonkoor || isParallelEntry || isStageStart || previousDone) {
      status = 'available';
    } else {
      status = 'locked';
    }

    const kind = classifyNodeKind(id, indexInStage, stage.ids.length, needsReview);

    return {
      id,
      stageIndex,
      indexInStage,
      title: missionTitle(id),
      kind,
      kindLabel: NODE_KIND_LABELS[kind],
      status,
      statusLabel: NODE_STATUS_LABELS[status],
      estimatedMinutes: estimateMissionMinutes(id, needsReview ? 'review' : 'lesson', needsReview ? missedCount + dueCount : items.length),
      questionCount: items.length,
      answeredPassedCount: done ? items.length : answeredPassedCount,
      missedCount,
      dueCount,
      facultyId: getMissionFacultyId(id),
      lessonUrl: getMissionLessonUrl(id),
      clickable: status !== 'locked',
    };
  });
}

export function buildDailyRecommendation(p: Progress, now: Date): DailyRecommendation {
  const summary = plan(p, now);
  const stages = stagesFor(p.goal, p.specialty);
  const isNewLearner = p.xp === 0 && summary.finished.length === 0 && Object.keys(p.records).length === 0;

  if (summary.mistakes.length > 0) {
    const batch = summary.mistakes.slice(0, 5);
    const primaryId = batch[0].id;
    const stageIdx = Math.max(0, stages.findIndex((s) => s.ids.includes(primaryId)));
    const skillName = missionTitle(primaryId);
    const mins = estimateMissionMinutes(primaryId, 'review', batch.length);
    return {
      kind: 'mistakes',
      skillTitle: [
        `رفع اشتباه: ${skillName[0]}`,
        `Repair: ${skillName[1]}`,
      ],
      reason: [
        `${summary.mistakes.length.toLocaleString('fa-IR')} تمرین از تلاش‌های قبلی بی‌پاسخ درست مانده؛ با حل آن‌ها تسلطت تثبیت می‌شود.`,
        `${summary.mistakes.length} missed question${summary.mistakes.length > 1 ? 's' : ''} from earlier attempts need repair to lock in mastery.`,
      ],
      estimatedMinutes: mins,
      ctaLabel: ['ادامه', 'Continue'],
      mode: 'review',
      items: batch,
      missionId: primaryId,
      stageIndex: stageIdx,
      questionCount: batch.length,
    };
  }

  if (summary.due.length > 0) {
    const batch = summary.due.slice(0, 5);
    const primaryId = batch[0].id;
    const stageIdx = Math.max(0, stages.findIndex((s) => s.ids.includes(primaryId)));
    const skillName = missionTitle(primaryId);
    const mins = estimateMissionMinutes(primaryId, 'review', batch.length);
    return {
      kind: 'due_review',
      skillTitle: [
        `مرور امروز: ${skillName[0]}`,
        `Today’s review: ${skillName[1]}`,
      ],
      reason: [
        `${summary.due.length.toLocaleString('fa-IR')} مرور موعددار FSRS برای جلوگیری از فراموشی امروز انتخاب شده است.`,
        `${summary.due.length} scheduled FSRS review${summary.due.length > 1 ? 's are' : ' is'} due today to keep memory strong.`,
      ],
      estimatedMinutes: mins,
      ctaLabel: ['ادامه', 'Continue'],
      mode: 'review',
      items: batch,
      missionId: primaryId,
      stageIndex: stageIdx,
      questionCount: batch.length,
    };
  }

  if (summary.next) {
    const skillName = missionTitle(summary.next);
    const stageIdx = Math.max(0, summary.chapter);
    const stage = stages[stageIdx];
    const items = missionItems(summary.next);
    const mins = estimateMissionMinutes(summary.next, 'lesson', items.length);
    const chapterNumFa = (stageIdx + 1).toLocaleString('fa-IR');
    const isKonkoor = isKonkoorMissionId(summary.next);

    return {
      kind: 'next_mission',
      skillTitle: skillName,
      reason: isNewLearner
        ? [
            `اولین گام پیشنهادی از فصل ${chapterNumFa} (${stage?.title[0] ?? ''})؛ با یک مثال کوتاه و ${items.length.toLocaleString('fa-IR')} تمرین شروع کن.`,
            `Your first step in Chapter ${stageIdx + 1} (${stage?.title[1] ?? ''}) with a quick example and ${items.length} active problems.`,
          ]
        : isKonkoor
          ? [
              `مأموریت کنکوری بعدی در «${stage?.title[0] ?? ''}»؛ شامل ${items.length.toLocaleString('fa-IR')} سؤال رسمی سنجش با پاسخ تشریحی.`,
              `Next official Konkoor set in "${stage?.title[1] ?? ''}" with ${items.length} real exam questions.`,
            ]
          : [
              `گام بعدی در فصل ${chapterNumFa} (${stage?.title[0] ?? ''}) بر اساس پیشرفت فعلی تو انتخاب شده است.`,
              `Selected as your next step in Chapter ${stageIdx + 1} (${stage?.title[1] ?? ''}) based on your progress.`,
            ],
      estimatedMinutes: mins,
      ctaLabel: ['ادامه', 'Continue'],
      mode: 'lesson',
      items,
      missionId: summary.next,
      stageIndex: stageIdx,
      questionCount: items.length,
    };
  }

  const sprint = sprintItems(p.goal, p.specialty);
  return {
    kind: 'sprint_mastery',
    skillTitle: ['چالش جامع ۵ دقیقه‌ای', '5-minute mastery sprint'],
    reason: [
      'همهٔ فصل‌های این مسیر کامل شده‌اند؛ با چالش ۵ سؤال از ۵ فصل سرعت و تسلطت را تازه نگه دار.',
      'You completed every chapter on this track! Keep sharp with 5 questions across 5 chapters.',
    ],
    estimatedMinutes: 5,
    ctaLabel: ['ادامه', 'Continue'],
    mode: 'sprint',
    items: sprint,
    stageIndex: Math.max(0, stages.length - 1),
    questionCount: sprint.length,
  };
}
