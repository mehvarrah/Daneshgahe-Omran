import type { DisciplineBranchId, NodeMetadata, StageMetadata } from './journey_plan';
import { missionTitle } from './missions';

export type ChapterStatusFilter = 'all' | 'active' | 'review' | 'done';

export interface BranchVisualTheme {
  id: Exclude<DisciplineBranchId, 'all'>;
  bannerStart: string;
  bannerEnd: string;
  accent: string;
  accentDeep: string;
  ringTrack: string;
}

export const BRANCH_THEMES: Record<Exclude<DisciplineBranchId, 'all'>, BranchVisualTheme> = {
  foundation: {
    id: 'foundation',
    bannerStart: '#0b4f9c',
    bannerEnd: '#0967d2',
    accent: '#095fc9',
    accentDeep: '#06418c',
    ringTrack: '#dbeafe',
  },
  structures: {
    id: 'structures',
    bannerStart: '#1e3a8a',
    bannerEnd: '#2563eb',
    accent: '#1d4ed8',
    accentDeep: '#173799',
    ringTrack: '#dbeafe',
  },
  geotech: {
    id: 'geotech',
    bannerStart: '#7c2d12',
    bannerEnd: '#b45309',
    accent: '#b45309',
    accentDeep: '#78350f',
    ringTrack: '#fef3c7',
  },
  water: {
    id: 'water',
    bannerStart: '#115e59',
    bannerEnd: '#0f766e',
    accent: '#0d9488',
    accentDeep: '#115e59',
    ringTrack: '#ccfbf1',
  },
  roads: {
    id: 'roads',
    bannerStart: '#1e293b',
    bannerEnd: '#334155',
    accent: '#334155',
    accentDeep: '#0f172a',
    ringTrack: '#e2e8f0',
  },
  construction: {
    id: 'construction',
    bannerStart: '#065f46',
    bannerEnd: '#059669',
    accent: '#059669',
    accentDeep: '#065f46',
    ringTrack: '#d1fae5',
  },
  konkoor: {
    id: 'konkoor',
    bannerStart: '#0c3b5e',
    bannerEnd: '#0e628f',
    accent: '#0369a1',
    accentDeep: '#0c4a6e',
    ringTrack: '#e0f2fe',
  },
};

const WINDING_PATTERN = [0, 0.56, 1, 0.56, 0, 0.36, 0.82, 0.36] as const;

/**
 * Returns a deterministic horizontal wave offset in [0, 1] along the stepping-stone rail
 * so nodes trace a graceful winding path while keeping Persian/English titles aligned for fast scanning.
 */
export function windingOffsetFactor(index: number): number {
  const safe = Math.max(0, Math.floor(index));
  return WINDING_PATTERN[safe % WINDING_PATTERN.length];
}

export interface TrailPoint {
  x: number;
  y: number;
}

export interface WindingCableGeometry {
  viewBoxWidth: number;
  viewBoxHeight: number;
  points: TrailPoint[];
  segments: Array<{ d: string; fromIndex: number; toIndex: number }>;
}

/**
 * Builds smooth cubic Bezier cable segments connecting consecutive medallion centers along the start rail.
 */
export function buildWindingCableGeometry(
  nodeCount: number,
  rowHeight = 132,
  baseCenterX = 43,
  amplitude = 52,
  topOffset = 56
): WindingCableGeometry {
  const count = Math.max(0, Math.floor(nodeCount));
  const points: TrailPoint[] = [];
  for (let i = 0; i < count; i++) {
    points.push({
      x: Math.round((baseCenterX + windingOffsetFactor(i) * amplitude) * 10) / 10,
      y: topOffset + i * rowHeight,
    });
  }

  const segments: WindingCableGeometry['segments'] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const midY = (a.y + b.y) / 2;
    const d = `M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
    segments.push({ d, fromIndex: i, toIndex: i + 1 });
  }

  return {
    viewBoxWidth: baseCenterX * 2 + amplitude + 12,
    viewBoxHeight: Math.max(rowHeight, topOffset * 2 + Math.max(0, count - 1) * rowHeight),
    points,
    segments,
  };
}

/**
 * Computes exact 0..1 mastery progress for a single mission node.
 */
export function nodeMasteryRatio(node: Pick<NodeMetadata, 'status' | 'answeredPassedCount' | 'questionCount'>): number {
  if (node.status === 'done') return 1;
  const denom = Math.max(1, node.questionCount);
  return Math.max(0, Math.min(1, node.answeredPassedCount / denom));
}

function normalizeQuery(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ');
}

/**
 * Filters chapters by engineering branch, completion/review status, and bilingual text query.
 */
export function filterChapterStages(
  stages: readonly StageMetadata[],
  branch: DisciplineBranchId,
  status: ChapterStatusFilter,
  query = ''
): StageMetadata[] {
  const q = normalizeQuery(query);
  return stages.filter((meta) => {
    if (branch !== 'all' && meta.branchId !== branch) return false;
    if (status === 'done' && !meta.built) return false;
    if (status === 'review' && meta.mistakesCount + meta.dueCount === 0) return false;
    if (status === 'active' && meta.built) return false;
    if (!q) return true;

    const haystacks = [
      meta.stage.title[0],
      meta.stage.title[1],
      meta.branchLabel[0],
      meta.branchLabel[1],
      ...meta.stage.ids.flatMap((id) => missionTitle(id)),
    ];
    return haystacks.some((text) => normalizeQuery(text).includes(q));
  });
}

/**
 * Finds the best chapter to jump to when the student presses "Jump to current step".
 */
export function findJumpTargetStageIndex(stages: readonly StageMetadata[]): number {
  const active = stages.find((s) => s.hasActiveMission);
  if (active) return active.stageIndex;
  const review = stages.find((s) => s.mistakesCount + s.dueCount > 0);
  if (review) return review.stageIndex;
  const unbuilt = stages.find((s) => !s.built);
  if (unbuilt) return unbuilt.stageIndex;
  return stages[0]?.stageIndex ?? 0;
}

export interface TrailCompanionCue {
  image: string;
  captionFa: string;
  captionEn: string;
}

/**
 * Selects the real Omran-C mascot expression & contextual message for a chapter's current state.
 */
export function stageCompanionCue(
  stage: StageMetadata,
  nodes: readonly NodeMetadata[]
): TrailCompanionCue {
  if (stage.built) {
    return {
      image: '/images/omran-c/hero.webp',
      captionFa: 'این قطعه از پل کامل ساخته شد! عالی پیش رفتی.',
      captionEn: 'This bridge span is completely built! Outstanding work.',
    };
  }
  if (stage.mistakesCount + stage.dueCount > 0) {
    return {
      image: '/images/omran-c/review.webp',
      captionFa: 'چند نکته آمادهٔ مرور است؛ با تثبیت آن‌ها پل محکم‌تر می‌شود.',
      captionEn: 'A few skills are ready for review—reinforce them now.',
    };
  }
  const hasLab = nodes.some((n) => n.kind === 'lab' && n.status !== 'done');
  if (hasLab) {
    return {
      image: '/images/omran-c/tutor.webp',
      captionFa: 'این فصل تمرین‌های محاسباتی و کارگاهی دارد؛ قدم‌به‌قدم جلو برو.',
      captionEn: 'This chapter includes hands-on calculation drills—take it step by step.',
    };
  }
  return {
    image: '/images/omran-c/avatar.webp',
    captionFa: 'هر گره یک مهارت کاربردی عمرانی است؛ از گام روشن شروع کن.',
    captionEn: 'Each node builds a practical civil skill—start from the highlighted step.',
  };
}

export interface ChapterMapSummary {
  builtChapters: number;
  totalChapters: number;
  reviewChapters: number;
  remainingMinutes: number;
}

export function computeChapterMapSummary(stages: readonly StageMetadata[]): ChapterMapSummary {
  let builtChapters = 0;
  let reviewChapters = 0;
  let remainingMinutes = 0;

  for (const s of stages) {
    if (s.built) {
      builtChapters += 1;
    } else {
      const doneFraction = s.totalCount > 0 ? s.completedCount / s.totalCount : 0;
      remainingMinutes += Math.max(0, Math.round(s.estimatedMinutes * (1 - doneFraction)));
    }
    if (s.mistakesCount + s.dueCount > 0) {
      reviewChapters += 1;
    }
  }

  return {
    builtChapters,
    totalChapters: stages.length,
    reviewChapters,
    remainingMinutes,
  };
}
