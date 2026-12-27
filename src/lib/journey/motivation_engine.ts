import { journeyKey } from '../../platform/storage/journey_sync_store';
import { z } from 'zod';
import { PLACEMENT_SKILL_DOMAINS, type MistakeCategoryOrUnknown } from '../../data/journey/journey_mastery_catalog';
import {
  FRIENDLY_LEAGUE_COHORT,
  OMRAN_C_COSMETICS_CATALOG,
  OMRAN_C_MOODS,
  OMRAN_C_REACTIONS,
  SOCRATIC_COACHING_PROMPTS,
  SPECIALIST_BADGES_CATALOG,
  WEEKLY_MISSIONS_CATALOG,
  type OmranCGearSpec,
  type OmranCMoodSpec,
  type OmranCReactionMessage,
  type SocraticCategoryKey,
  type SocraticLadderSpec,
  type SpecialistBadgeSpec,
  type WeeklyMissionSpec,
} from '../../data/journey/journey_mascot_assets';
import { getSafe, setSafe } from '../../platform/storage/safe_storage';
import { computeSkillMastery, type MasteryNotebookStore } from './mastery_engine';
import type { Progress } from './progress';
import { addDays, today } from './scheduler';

export const MOTIVATION_STORAGE_KEY = 'omran_journey_motivation_v1';
export const MAX_STREAK_FREEZE_TOKENS = 3;

export const MotivationStoreSchema = z.object({
  version: z.literal(1),
  messagesEnabled: z.boolean().default(true),
  streakFreezeTokens: z.number().int().min(0).max(MAX_STREAK_FREEZE_TOKENS).default(2),
  restDaysUsed: z.array(z.string().regex(/^\d{4}-\d\d-\d\d$/)).max(60).default([]),
  claimedRewardIds: z.array(z.string().min(1).max(120)).max(500).default([]),
  blueprintPoints: z.number().int().min(0).max(1_000_000).default(20),
  unlockedGearIds: z.array(z.string().min(1)).max(40).default(['gear_classic_helmet']),
  equippedGearIds: z.array(z.string().min(1)).max(10).default(['gear_classic_helmet']),
  leagueOptIn: z.boolean().default(false),
  leagueAlias: z.string().max(32).default(''),
  recentConsecutiveErrors: z.number().int().min(0).max(1000).default(0),
});

export type MotivationStore = z.infer<typeof MotivationStoreSchema>;

export function emptyMotivationStore(): MotivationStore {
  return {
    version: 1,
    messagesEnabled: true,
    streakFreezeTokens: 2,
    restDaysUsed: [],
    claimedRewardIds: [],
    blueprintPoints: 20,
    unlockedGearIds: ['gear_classic_helmet'],
    equippedGearIds: ['gear_classic_helmet'],
    leagueOptIn: false,
    leagueAlias: '',
    recentConsecutiveErrors: 0,
  };
}

export function readMotivationStore(owner?: string | null): MotivationStore {
  try {
    const raw = getSafe(journeyKey(MOTIVATION_STORAGE_KEY, owner));
    if (!raw) return emptyMotivationStore();
    const parsed = MotivationStoreSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyMotivationStore();
  } catch {
    return emptyMotivationStore();
  }
}

export function saveMotivationStore(store: MotivationStore, owner?: string | null): boolean {
  try {
    return setSafe(journeyKey(MOTIVATION_STORAGE_KEY, owner), JSON.stringify(store));
  } catch {
    return false;
  }
}

/**
 * Phase 5 Non-Negotiable Invariant:
 * Practice is ALWAYS unlimited — zero hearts, zero energy locks, regardless of mistake count.
 */
export function canAlwaysPractice(_consecutiveErrors: number): true {
  return true;
}

/**
 * ISO-style local week key (YYYY-Www) so weekly mission rewards are unique per week
 * and can never be claimed twice in the same week.
 */
export function getWeekKey(now: Date = new Date()): string {
  const copy = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayNum = (copy.getDay() + 6) % 7; // Monday = 0
  copy.setDate(copy.getDate() - dayNum + 3);
  const firstThursday = new Date(copy.getFullYear(), 0, 4);
  const diffDays = Math.round((copy.getTime() - firstThursday.getTime()) / 86_400_000);
  const weekNo = 1 + Math.floor(diffDays / 7);
  return `${copy.getFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getDailyRewardId(now: Date = new Date()): string {
  return `daily_goal_${today(now)}`;
}

export function getWeeklyRewardId(mission: WeeklyMissionSpec, now: Date = new Date()): string {
  return `${mission.rewardKey}_${getWeekKey(now)}`;
}

/**
 * Strictly idempotent reward claimer — guarantees the same rewardId can NEVER be claimed twice.
 */
export function claimRewardOnce(
  store: MotivationStore,
  rewardId: string,
  points: number,
  bonusFreezeToken = false
): { store: MotivationStore; claimed: boolean; alreadyClaimed: boolean } {
  if (!rewardId || points < 0) {
    return { store, claimed: false, alreadyClaimed: false };
  }
  if (store.claimedRewardIds.includes(rewardId)) {
    return { store, claimed: false, alreadyClaimed: true };
  }
  const nextTokens = bonusFreezeToken
    ? Math.min(MAX_STREAK_FREEZE_TOKENS, store.streakFreezeTokens + 1)
    : store.streakFreezeTokens;

  return {
    claimed: true,
    alreadyClaimed: false,
    store: {
      ...store,
      claimedRewardIds: [...store.claimedRewardIds, rewardId],
      blueprintPoints: store.blueprintPoints + points,
      streakFreezeTokens: nextTokens,
    },
  };
}

export function setOmranCMessagesEnabled(
  store: MotivationStore,
  enabled: boolean
): MotivationStore {
  return { ...store, messagesEnabled: enabled };
}

export function recordMotivationAttemptOutcome(
  store: MotivationStore,
  ok: boolean
): MotivationStore {
  return {
    ...store,
    recentConsecutiveErrors: ok ? 0 : store.recentConsecutiveErrors + 1,
  };
}

export interface StreakWithRestSummary {
  effectiveStreak: number;
  daysAbsent: number;
  isComeback: boolean;
  restDayActiveForYesterday: boolean;
  canApplyRestDayForYesterday: boolean;
  yesterdayIso: string;
}

function diffLocalDays(fromDay: string, toDay: string): number {
  if (!fromDay || !toDay) return 0;
  const [fy, fm, fd] = fromDay.split('-').map(Number);
  const [ty, tm, td] = toDay.split('-').map(Number);
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

/**
 * Evaluates streak with rest-day grace support and absence detection without mutating Progress.
 */
export function computeStreakWithRestDays(
  p: Progress,
  store: MotivationStore,
  now: Date = new Date()
): StreakWithRestSummary {
  const todayIso = today(now);
  const yesterdayIso = addDays(todayIso, -1);
  const twoDaysAgoIso = addDays(todayIso, -2);
  const daysAbsent = p.day ? diffLocalDays(p.day, todayIso) : 0;

  const restDayActiveForYesterday = store.restDaysUsed.includes(yesterdayIso);
  const activeNormally = p.day === todayIso || p.day === yesterdayIso;
  const savedByRestDay = p.day === twoDaysAgoIso && restDayActiveForYesterday && p.streak > 0;
  const canApplyRestDayForYesterday =
    p.day === twoDaysAgoIso &&
    p.streak > 0 &&
    !restDayActiveForYesterday &&
    store.streakFreezeTokens > 0;

  const effectiveStreak = activeNormally || savedByRestDay ? p.streak : 0;
  const isComeback = Boolean(p.day) && daysAbsent >= 2 && !restDayActiveForYesterday;

  return {
    effectiveStreak,
    daysAbsent,
    isComeback,
    restDayActiveForYesterday,
    canApplyRestDayForYesterday,
    yesterdayIso,
  };
}

/**
 * Idempotently consumes 1 streak rest-day token to protect a single missed day.
 */
export function applyStreakRestDay(
  store: MotivationStore,
  missedDayIso: string
): { store: MotivationStore; applied: boolean } {
  if (store.restDaysUsed.includes(missedDayIso)) {
    return { store, applied: false };
  }
  if (store.streakFreezeTokens <= 0) {
    return { store, applied: false };
  }
  return {
    applied: true,
    store: {
      ...store,
      streakFreezeTokens: store.streakFreezeTokens - 1,
      restDaysUsed: [...store.restDaysUsed.slice(-59), missedDayIso],
    },
  };
}

/**
 * Deterministic, zero-paid-API reaction selector for Omran-C.
 * Returns null immediately when learner has muted Omran-C messages.
 */
export function selectOmranCReaction(
  p: Progress,
  store: MotivationStore,
  now: Date = new Date()
): OmranCReactionMessage | null {
  if (!store.messagesEnabled) return null;

  const todayIso = today(now);
  const dailyToday = p.day === todayIso ? p.daily : 0;
  const streakInfo = computeStreakWithRestDays(p, store, now);

  if (store.recentConsecutiveErrors >= 1) {
    return OMRAN_C_REACTIONS.retry;
  }
  if (streakInfo.restDayActiveForYesterday && p.day !== todayIso) {
    return OMRAN_C_REACTIONS.rest_day_saved;
  }
  if (streakInfo.isComeback) {
    return OMRAN_C_REACTIONS.comeback;
  }
  if (dailyToday >= p.target) {
    return OMRAN_C_REACTIONS.daily_goal_done;
  }
  if (dailyToday > 0 || Object.keys(p.records).length > 0) {
    return OMRAN_C_REACTIONS.progress;
  }
  return OMRAN_C_REACTIONS.welcome;
}

/**
 * Picks Omran-C's live engineering mood from the 8-mood catalog based on real learner state.
 */
export function selectCurrentOmranCMood(
  p: Progress,
  masteryStore: MasteryNotebookStore,
  store: MotivationStore,
  now: Date = new Date()
): OmranCMoodSpec {
  const todayIso = today(now);
  const dailyToday = p.day === todayIso ? p.daily : 0;
  const streakInfo = computeStreakWithRestDays(p, store, now);
  const pick = (id: OmranCMoodSpec['id']) =>
    OMRAN_C_MOODS.find((m) => m.id === id) ?? OMRAN_C_MOODS[0];

  if (dailyToday >= p.target) return pick('celebrating');
  if (store.recentConsecutiveErrors >= 1) return pick('cheering');
  if (streakInfo.restDayActiveForYesterday && p.day !== todayIso) return pick('resting');
  if (masteryStore.mistakes.some((m) => !m.resolved)) return pick('thinking');
  if (masteryStore.evidence.some((e) => e.source === 'interactive')) return pick('lab_coat');
  if (dailyToday > 0) return pick('drafting');
  if (Object.keys(p.records).length > 0) return pick('teaching');
  return pick('happy');
}

/**
 * Selects the 3-stage Socratic coaching ladder (Clue -> Explanation -> Full Solution Lead)
 * tailored to the mistake category or question topic (detects sign/moment prompts automatically).
 */
export function getProgressiveSocraticLadder(
  category?: MistakeCategoryOrUnknown | null,
  promptText?: string
): SocraticLadderSpec {
  if (category && category !== 'unknown' && SOCRATIC_COACHING_PROMPTS[category]) {
    return SOCRATIC_COACHING_PROMPTS[category];
  }
  if (promptText) {
    const lower = promptText.toLowerCase();
    if (/لنگر|علامت|ساعت‌گرد|تکیه‌گاه|moment|clockwise|sign|reaction|cantilever|طره/.test(lower)) {
      return SOCRATIC_COACHING_PROMPTS.sign;
    }
    if (/واحد|mpa|kpa|kn|mm|تبدیل|unit/.test(lower)) {
      return SOCRATIC_COACHING_PROMPTS.unit;
    }
    if (/فرمول|اوئلر|formula|euler|buckling/.test(lower)) {
      return SOCRATIC_COACHING_PROMPTS.formula_selection;
    }
  }
  return SOCRATIC_COACHING_PROMPTS.general;
}

export interface WeeklyMissionStatus {
  spec: WeeklyMissionSpec;
  rewardId: string;
  currentCount: number;
  completed: boolean;
  claimed: boolean;
}

export function evaluateWeeklyMissions(
  p: Progress,
  masteryStore: MasteryNotebookStore,
  motivationStore: MotivationStore,
  now: Date = new Date()
): WeeklyMissionStatus[] {
  const weekStartMs = now.getTime() - 7 * 86_400_000;
  const recentEvidence = masteryStore.evidence.filter(
    (e) => Date.parse(e.answeredAt) >= weekStartMs
  );

  const dailyToday = p.day === today(now) ? p.daily : 0;
  const correctEvidenceCount = recentEvidence.filter((e) => e.ok).length;
  const totalCorrectThisWeek = Math.max(correctEvidenceCount, dailyToday);

  const mistakeRepairsCount = masteryStore.mistakes.filter(
    (m) => m.resolved || m.studentClassified
  ).length;
  const interactiveCompletedCount = recentEvidence.filter(
    (e) => e.ok && e.source === 'interactive'
  ).length;
  const independentSolvesCount = recentEvidence.filter(
    (e) => e.ok && !e.hintUsed && !e.suspectedGuess
  ).length;

  return WEEKLY_MISSIONS_CATALOG.map((spec) => {
    let currentCount = 0;
    if (spec.kind === 'correct_answers') currentCount = totalCorrectThisWeek;
    else if (spec.kind === 'mistake_repairs') currentCount = mistakeRepairsCount;
    else if (spec.kind === 'interactive_labs') currentCount = interactiveCompletedCount;
    else if (spec.kind === 'independent_solves') currentCount = independentSolvesCount;

    const rewardId = getWeeklyRewardId(spec, now);
    return {
      spec,
      rewardId,
      currentCount: Math.min(spec.targetCount, currentCount),
      completed: currentCount >= spec.targetCount,
      claimed: motivationStore.claimedRewardIds.includes(rewardId),
    };
  });
}

export interface SpecialistBadgeStatus {
  spec: SpecialistBadgeSpec;
  unlocked: boolean;
  claimed: boolean;
}

export function evaluateSpecialistBadges(
  p: Progress,
  masteryStore: MasteryNotebookStore,
  motivationStore: MotivationStore,
  now: Date = new Date()
): SpecialistBadgeStatus[] {
  const independentEvidence = masteryStore.evidence.filter(
    (e) => e.ok && !e.hintUsed && !e.suspectedGuess
  );
  const staticsSolves = independentEvidence.filter(
    (e) => e.skillId === 'skill_statics_equilibrium'
  ).length;
  const interactivePasses = masteryStore.evidence.filter(
    (e) => e.ok && e.source === 'interactive'
  ).length;
  const unitOrStressPasses = independentEvidence.filter(
    (e) => e.skillId === 'skill_stress_units'
  ).length;
  const mistakeRepairs = masteryStore.mistakes.filter(
    (m) => m.resolved || m.studentClassified
  ).length;
  const streakSummary = computeStreakWithRestDays(p, motivationStore, now);
  const durableCount = PLACEMENT_SKILL_DOMAINS.filter(
    (d) => computeSkillMastery(d, p, masteryStore, now).level === 'durable_mastery'
  ).length;

  return SPECIALIST_BADGES_CATALOG.map((spec) => {
    let unlocked = false;
    switch (spec.id) {
      case 'badge_statics_eye':
        unlocked = staticsSolves >= 2;
        break;
      case 'badge_si_guardian':
        unlocked = unitOrStressPasses >= 1 || interactivePasses >= 1;
        break;
      case 'badge_mistake_healer':
        unlocked = mistakeRepairs >= 1;
        break;
      case 'badge_steady_builder':
        unlocked = Math.max(p.bestStreak, streakSummary.effectiveStreak) >= 3;
        break;
      case 'badge_lab_engineer':
        unlocked = interactivePasses >= 2;
        break;
      case 'badge_durable_master':
        unlocked = durableCount >= 1;
        break;
    }

    return {
      spec,
      unlocked,
      claimed: motivationStore.claimedRewardIds.includes(spec.rewardId),
    };
  });
}

/**
 * Unlocks (idempotently, never double-charging) or toggles equipping an Omran-C cosmetic item.
 */
export function unlockOrToggleOmranCGear(
  store: MotivationStore,
  gearId: string
): { store: MotivationStore; status: 'equipped' | 'unequipped' | 'unlocked_and_equipped' | 'insufficient_points' | 'unknown' } {
  const gear: OmranCGearSpec | undefined = OMRAN_C_COSMETICS_CATALOG.find((g) => g.id === gearId);
  if (!gear) return { store, status: 'unknown' };

  const alreadyUnlocked = store.unlockedGearIds.includes(gear.id) || Boolean(gear.unlockedByDefault);
  let nextPoints = store.blueprintPoints;
  let nextUnlocked = store.unlockedGearIds;

  if (!alreadyUnlocked) {
    if (store.blueprintPoints < gear.costPoints) {
      return { store, status: 'insufficient_points' };
    }
    nextPoints = store.blueprintPoints - gear.costPoints;
    nextUnlocked = [...store.unlockedGearIds, gear.id];
  }

  const isEquipped = store.equippedGearIds.includes(gear.id);
  let nextEquipped: string[];
  if (alreadyUnlocked && isEquipped) {
    nextEquipped = store.equippedGearIds.filter((id) => id !== gear.id);
    return {
      status: 'unequipped',
      store: { ...store, unlockedGearIds: nextUnlocked, equippedGearIds: nextEquipped },
    };
  }

  // Replace any other equipped item in the same visual slot (helmet/vest/tool)
  const sameSlotIds = new Set(
    OMRAN_C_COSMETICS_CATALOG.filter((g) => g.slot === gear.slot).map((g) => g.id)
  );
  nextEquipped = [
    ...store.equippedGearIds.filter((id) => !sameSlotIds.has(id)),
    gear.id,
  ];

  return {
    status: alreadyUnlocked ? 'equipped' : 'unlocked_and_equipped',
    store: {
      ...store,
      blueprintPoints: nextPoints,
      unlockedGearIds: nextUnlocked,
      equippedGearIds: nextEquipped,
    },
  };
}

/**
 * Opt-in friendly league controller: requires explicit consent + pseudonym (no real identity).
 * Learner can opt out at any time for 100% competition-free study.
 */
export function setFriendlyLeagueMembership(
  store: MotivationStore,
  optIn: boolean,
  alias: string
): { store: MotivationStore; error?: 'alias_required' } {
  if (!optIn) {
    return {
      store: {
        ...store,
        leagueOptIn: false,
      },
    };
  }
  const cleaned = alias.trim().slice(0, 28);
  if (cleaned.length < 2) {
    return { store, error: 'alias_required' };
  }
  return {
    store: {
      ...store,
      leagueOptIn: true,
      leagueAlias: cleaned,
    },
  };
}

export interface FriendlyLeagueRow {
  id: string;
  alias: string;
  points: number;
  isSelf: boolean;
  rank: number;
}

export function buildFriendlyLeagueBoard(
  p: Progress,
  store: MotivationStore
): FriendlyLeagueRow[] {
  if (!store.leagueOptIn || !store.leagueAlias) return [];
  const selfPoints = store.blueprintPoints + Math.min(200, p.daily * 10);
  const rows = [
    ...FRIENDLY_LEAGUE_COHORT.map((peer) => ({
      id: peer.id,
      alias: peer.alias,
      points: peer.weeklyPoints,
      isSelf: false,
    })),
    {
      id: 'self',
      alias: store.leagueAlias,
      points: selfPoints,
      isSelf: true,
    },
  ].sort((a, b) => b.points - a.points);

  return rows.map((row, idx) => ({ ...row, rank: idx + 1 }));
}
