/**
 * Learning Paths, SM-2 Spaced Repetition, Mistake Notebook, Daily/Weekly Goals
 * & Verified Real XP Engine for Faculty 10 (fac10).
 *
 * Anti-Fake-Gamification Principle (Prompt Section 7):
 * - XP is awarded ONLY from real completed lessons, verified reviewed sources,
 *   completed workshops, and accurate Active Recall checks — never from blind clicks.
 * - Soft prerequisites guide study order without ever locking essential education.
 */

import {
  FAC10_ACHIEVEMENTS,
  FAC10_RECALL_CARDS,
  FAC10_SKILL_NODES,
} from '../../data/faculties/fac10/fac10_skills_data';
import { FAC10_CAREER_ROLES, FAC10_MODULES } from '../../data/faculties/fac10/fac10_core_curriculum';
import {
  computeFac10DashboardSnapshot,
  FAC10_PROGRESS_EVENT,
} from './fac10_progress';
import { getSafe, saveValidatedJson, setSafe } from '../../platform/storage/safe_storage';

export interface Sm2CardRecord {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextDueDate: string; // YYYY-MM-DD
  lastReviewedDate: string;
  lastQuality: 1 | 3 | 4 | 5;
}

export interface MistakeEntry {
  cardId: string;
  loggedAt: string;
  missCount: number;
  resolved: boolean;
}

interface Fac10LearningStore {
  sm2: Record<string, Sm2CardRecord>;
  mistakes: Record<string, MistakeEntry>;
  dailyGoalTarget: number;
  dailyLogs: Record<string, number>; // YYYY-MM-DD -> verified learning actions count
  resolvedMistakesTotal: number;
}

const LEARNING_STORE_KEY = 'daneshkade_fac10_learning_store_v1';

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(baseIso: string, days: number): string {
  const dt = new Date(`${baseIso}T00:00:00.000Z`);
  dt.setUTCDate(dt.getUTCDate() + Math.max(0, Math.round(days)));
  return dt.toISOString().slice(0, 10);
}

function readLearningStore(): Fac10LearningStore {
  const fallback: Fac10LearningStore = {
    sm2: {},
    mistakes: {},
    dailyGoalTarget: 3,
    dailyLogs: {},
    resolvedMistakesTotal: 0,
  };
  const raw = getSafe(LEARNING_STORE_KEY);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Partial<Fac10LearningStore>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      sm2: parsed.sm2 && typeof parsed.sm2 === 'object' ? parsed.sm2 : {},
      mistakes: parsed.mistakes && typeof parsed.mistakes === 'object' ? parsed.mistakes : {},
      dailyGoalTarget:
        typeof parsed.dailyGoalTarget === 'number' &&
        parsed.dailyGoalTarget >= 1 &&
        parsed.dailyGoalTarget <= 15
          ? Math.round(parsed.dailyGoalTarget)
          : 3,
      dailyLogs: parsed.dailyLogs && typeof parsed.dailyLogs === 'object' ? parsed.dailyLogs : {},
      resolvedMistakesTotal:
        typeof parsed.resolvedMistakesTotal === 'number' && parsed.resolvedMistakesTotal >= 0
          ? parsed.resolvedMistakesTotal
          : 0,
    };
  } catch {
    return fallback;
  }
}

function persistLearningStore(store: Fac10LearningStore): void {
  saveValidatedJson(LEARNING_STORE_KEY, store);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FAC10_PROGRESS_EVENT));
  }
}

export function setFac10DailyGoalTarget(target: number): void {
  const store = readLearningStore();
  store.dailyGoalTarget = Math.max(1, Math.min(15, Math.round(target)));
  persistLearningStore(store);
}

/**
 * Pure, deterministic SM-2 spacing transition for unit testing and runtime reuse.
 * - quality < 3 (Again): resets repetitions to 0, interval = 1 day.
 * - repetitions === 0 (New card): Hard (3) -> 1d, Good (4) -> 2d, Easy (5) -> 4d.
 * - repetitions === 1: Hard -> 4d, Good -> 6d, Easy -> 8d.
 * - repetitions >= 2: scaled by updated ease factor (min 1.30).
 */
export function computeNextSm2Card(
  prev: Sm2CardRecord | undefined,
  cardId: string,
  quality: 1 | 3 | 4 | 5,
  todayIso: string
): Sm2CardRecord {
  let repetitions = prev?.repetitions ?? 0;
  let intervalDays = prev?.intervalDays ?? 0;
  let easeFactor = prev?.easeFactor ?? 2.5;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else {
    easeFactor = Math.max(
      1.3,
      Number((easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
    );

    if (repetitions === 0) {
      intervalDays = quality === 5 ? 4 : quality === 4 ? 2 : 1;
    } else if (repetitions === 1) {
      intervalDays = quality === 5 ? 8 : quality === 4 ? 6 : 4;
    } else {
      const mult = quality === 5 ? easeFactor * 1.15 : quality === 3 ? Math.max(1.2, easeFactor * 0.85) : easeFactor;
      intervalDays = Math.max(1, Math.round(intervalDays * mult));
    }
    repetitions += 1;
  }

  return {
    cardId,
    repetitions,
    intervalDays,
    easeFactor,
    nextDueDate: addDaysIso(todayIso, intervalDays),
    lastReviewedDate: todayIso,
    lastQuality: quality,
  };
}

/**
 * Standard SM-2 spacing update + automated Mistake Notebook logging on recall failure (quality < 3).
 */
export function recordFac10RecallReview(
  cardId: string,
  quality: 1 | 3 | 4 | 5,
  overrideTodayIso?: string
): Fac10LearningStore {
  const validCard = FAC10_RECALL_CARDS.some((c) => c.id === cardId);
  const store = readLearningStore();
  if (!validCard) return store;

  const today = overrideTodayIso || todayIsoDate();
  const nextRecord = computeNextSm2Card(store.sm2[cardId], cardId, quality, today);

  if (quality < 3) {
    const prevMistake = store.mistakes[cardId];
    store.mistakes[cardId] = {
      cardId,
      loggedAt: today,
      missCount: (prevMistake?.missCount ?? 0) + 1,
      resolved: false,
    };
  } else if (store.mistakes[cardId] && !store.mistakes[cardId].resolved) {
    store.mistakes[cardId].resolved = true;
    store.resolvedMistakesTotal += 1;
  }

  store.sm2[cardId] = nextRecord;

  // Increment real verified daily learning action count
  store.dailyLogs[today] = (store.dailyLogs[today] ?? 0) + 1;

  persistLearningStore(store);
  return store;
}

export function clearFac10MistakeEntry(cardId: string): void {
  const store = readLearningStore();
  if (store.mistakes[cardId]) {
    if (!store.mistakes[cardId].resolved) {
      store.resolvedMistakesTotal += 1;
    }
    delete store.mistakes[cardId];
    persistLearningStore(store);
  }
}

export function incrementFac10VerifiedDailyAction(): void {
  const store = readLearningStore();
  const today = todayIsoDate();
  store.dailyLogs[today] = (store.dailyLogs[today] ?? 0) + 1;
  persistLearningStore(store);
}

export interface DailyActivityPoint {
  dateIso: string;
  actions: number;
}

export interface Fac10LearningSnapshot {
  earnedXp: number;
  dailyGoalTarget: number;
  todayActions: number;
  weeklyActions: number;
  dailySeries: DailyActivityPoint[];
  dueCardsCount: number;
  dueCardIds: string[];
  reviewedCardsCount: number;
  successfulRecallCount: number;
  recallAccuracyPct: number | null;
  sm2Records: Record<string, Sm2CardRecord>;
  openMistakes: MistakeEntry[];
  resolvedMistakesTotal: number;
  masteredNodeIds: string[];
  readyNodeIds: string[];
  recommendedNodeId: string | null;
  unlockedAchievements: string[];
}

export function computeFac10LearningSnapshot(overrideTodayIso?: string): Fac10LearningSnapshot {
  const dash = computeFac10DashboardSnapshot();
  const store = readLearningStore();
  const today = overrideTodayIso || todayIsoDate();
  const completedSet = new Set(dash.completedLessonIds);

  // Skill node mastery: node is mastered if at least its active core modules are completed
  const masteredNodeIds: string[] = [];
  for (const node of FAC10_SKILL_NODES) {
    const linkedModules = FAC10_MODULES.filter((m) => node.moduleCodes.includes(m.code));
    const activeLinked = linkedModules.filter((m) => m.existingLessonId);
    const hasDoneActive =
      activeLinked.length > 0 &&
      activeLinked.every((m) => m.existingLessonId && completedSet.has(m.existingLessonId));
    if (hasDoneActive) {
      masteredNodeIds.push(node.id);
    }
  }
  const masteredSet = new Set(masteredNodeIds);

  // Ready nodes: soft prereqs met (remember: nothing ever blocks access)
  const readyNodeIds = FAC10_SKILL_NODES.filter(
    (node) =>
      !masteredSet.has(node.id) &&
      node.prereqNodeIds.every((pid) => masteredSet.has(pid))
  ).map((n) => n.id);

  // Recommend next best skill node aligned with user's selected Career Role
  const activeRole =
    FAC10_CAREER_ROLES.find((r) => r.id === dash.activeRoleId) || FAC10_CAREER_ROLES[0];
  const roleNeededSet = new Set(activeRole.requiredModuleCodes);
  const roleAlignedReady = readyNodeIds.find((nid) => {
    const node = FAC10_SKILL_NODES.find((n) => n.id === nid);
    return node ? node.moduleCodes.some((mc) => roleNeededSet.has(mc)) : false;
  });
  const recommendedNodeId = roleAlignedReady || readyNodeIds[0] || FAC10_SKILL_NODES[0]?.id || null;

  // SM-2 due cards
  const dueCardIds = FAC10_RECALL_CARDS.filter((card) => {
    const rec = store.sm2[card.id];
    if (!rec) return true;
    return rec.nextDueDate <= today;
  }).map((c) => c.id);

  const reviewedRecords = Object.values(store.sm2);
  const reviewedCardsCount = reviewedRecords.length;
  const successfulRecallCount = reviewedRecords.filter(
    (r) => r.repetitions > 0 && r.lastQuality >= 3
  ).length;
  const recallAccuracyPct =
    reviewedCardsCount > 0 ? Math.round((successfulRecallCount / reviewedCardsCount) * 100) : null;

  const openMistakes = Object.values(store.mistakes).filter((m) => !m.resolved);

  // Weekly actions (last 7 UTC days, oldest to newest)
  const dailySeries: DailyActivityPoint[] = [];
  let weeklyActions = 0;
  const baseUtc = new Date(`${today}T00:00:00.000Z`);
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(baseUtc.getTime());
    d.setUTCDate(d.getUTCDate() - offset);
    const iso = d.toISOString().slice(0, 10);
    const actions = store.dailyLogs[iso] ?? 0;
    dailySeries.push({ dateIso: iso, actions });
    weeklyActions += actions;
  }
  const todayActions = store.dailyLogs[today] ?? 0;

  // Real Earned XP strictly tied to verified accomplishments
  const xpFromLessons = dash.completedActiveModulesCount * 80;
  const xpFromWorkshops = dash.completedWorkshopIds.length * 100;
  const xpFromDocs = dash.reviewedSourceIds.length * 25;
  const xpFromRecall = successfulRecallCount * 15;
  const earnedXp = xpFromLessons + xpFromWorkshops + xpFromDocs + xpFromRecall;

  // Achievements unlocked honestly
  const unlockedAchievements: string[] = [];
  if (dash.completedActiveModulesCount >= 1) unlockedAchievements.push('ach_first_lesson');
  if (dash.reviewedSourceIds.length >= 5) unlockedAchievements.push('ach_regulatory_scholar');
  if (successfulRecallCount >= 6) unlockedAchievements.push('ach_recall_streak');
  if (dash.completedWorkshopIds.length >= 2) unlockedAchievements.push('ach_workshop_builder');
  if (dash.roleReadinessPct >= 50) unlockedAchievements.push('ach_career_halfway');
  if (store.resolvedMistakesTotal >= 1) unlockedAchievements.push('ach_mistake_cleaner');

  return {
    earnedXp,
    dailyGoalTarget: store.dailyGoalTarget,
    todayActions,
    weeklyActions,
    dailySeries,
    dueCardsCount: dueCardIds.length,
    dueCardIds,
    reviewedCardsCount,
    successfulRecallCount,
    recallAccuracyPct,
    sm2Records: store.sm2,
    openMistakes,
    resolvedMistakesTotal: store.resolvedMistakesTotal,
    masteredNodeIds,
    readyNodeIds,
    recommendedNodeId,
    unlockedAchievements,
  };
}

// Re-export helper for external storage inspection if needed
export function resetFac10LearningStore(): void {
  setSafe(
    LEARNING_STORE_KEY,
    JSON.stringify({
      sm2: {},
      mistakes: {},
      dailyGoalTarget: 3,
      dailyLogs: {},
      resolvedMistakesTotal: 0,
    })
  );
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(FAC10_PROGRESS_EVENT));
  }
}

export { FAC10_ACHIEVEMENTS };
