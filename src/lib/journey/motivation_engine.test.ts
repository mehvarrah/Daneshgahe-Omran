import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OMRAN_C_ASSETS,
  OMRAN_C_COSMETICS_CATALOG,
  SPECIALIST_BADGES_CATALOG,
  WEEKLY_MISSIONS_CATALOG,
} from '../../data/journey/journey_mascot_assets';
import { emptyMasteryStore } from './mastery_engine';
import {
  applyStreakRestDay,
  buildFriendlyLeagueBoard,
  canAlwaysPractice,
  claimRewardOnce,
  computeStreakWithRestDays,
  emptyMotivationStore,
  evaluateSpecialistBadges,
  evaluateWeeklyMissions,
  getDailyRewardId,
  getProgressiveSocraticLadder,
  getWeeklyRewardId,
  recordMotivationAttemptOutcome,
  selectOmranCReaction,
  setFriendlyLeagueMembership,
  setOmranCMessagesEnabled,
  unlockOrToggleOmranCGear,
} from './motivation_engine';
import { initialProgress } from './progress';

test('Phase 5 catalog reuses existing Omran-C .webp assets and defines weekly missions, badges, and gear', () => {
  assert.equal(OMRAN_C_ASSETS.avatar, '/images/omran-c/avatar.webp');
  assert.equal(OMRAN_C_ASSETS.hero, '/images/omran-c/hero.webp');
  assert.equal(OMRAN_C_ASSETS.review, '/images/omran-c/review.webp');
  assert.equal(OMRAN_C_ASSETS.tutor, '/images/omran-c/tutor.webp');
  assert.equal(WEEKLY_MISSIONS_CATALOG.length, 4);
  assert.equal(SPECIALIST_BADGES_CATALOG.length, 6);
  assert.equal(OMRAN_C_COSMETICS_CATALOG.length, 6);
});

test('Phase 5 completion criterion 1: Learning works 100% without competition by default and league is strictly opt-in with pseudonym', () => {
  const p = initialProgress('exam', 4);
  const store = emptyMotivationStore();

  assert.equal(store.leagueOptIn, false);
  assert.deepEqual(buildFriendlyLeagueBoard(p, store), []);

  // Attempting to opt in without a pseudonym must be rejected
  const missingAlias = setFriendlyLeagueMembership(store, true, ' ');
  assert.equal(missingAlias.error, 'alias_required');
  assert.equal(missingAlias.store.leagueOptIn, false);

  // Opting in with a valid pseudonym activates the friendly board
  const joined = setFriendlyLeagueMembership(store, true, 'سازه_دوست');
  assert.equal(joined.error, undefined);
  assert.equal(joined.store.leagueOptIn, true);
  const board = buildFriendlyLeagueBoard(p, joined.store);
  assert.ok(board.some((row) => row.isSelf && row.alias === 'سازه_دوست'));

  // Opting out immediately restores competition-free mode
  const left = setFriendlyLeagueMembership(joined.store, false, '');
  assert.equal(left.store.leagueOptIn, false);
  assert.deepEqual(buildFriendlyLeagueBoard(p, left.store), []);
});

test('Phase 5 completion criterion 2: Unlimited practice after repeated mistakes + 3-stage Socratic sign coaching + mute toggle', () => {
  const p = initialProgress('engineer', 4);
  let store = emptyMotivationStore();

  // Simulate 12 consecutive mistakes -> practice must STILL be unconditionally available!
  for (let i = 0; i < 12; i++) {
    store = recordMotivationAttemptOutcome(store, false);
  }
  assert.equal(store.recentConsecutiveErrors, 12);
  assert.equal(canAlwaysPractice(store.recentConsecutiveErrors), true);

  // Omran-C reacts calmly with retry encouragement
  const retryReaction = selectOmranCReaction(p, store, new Date('2026-12-25T10:00:00Z'));
  assert.ok(retryReaction);
  assert.equal(retryReaction.kind, 'retry');
  assert.equal(retryReaction.asset, 'tutor');

  // Sign error Socratic ladder asks the exact clockwise sign convention clue first
  const signLadder = getProgressiveSocraticLadder('sign');
  assert.ok(signLadder.clue[0].includes('ساعت‌گرد'));
  assert.ok(signLadder.explanation[0].length > 20);
  assert.ok(signLadder.fullSolutionLead[0].length > 10);

  // Turning Omran-C messages OFF silences all reactions immediately
  const muted = setOmranCMessagesEnabled(store, false);
  assert.equal(selectOmranCReaction(p, muted, new Date('2026-12-25T10:00:00Z')), null);
});

test('Phase 5 completion criterion 3: Duplicate reward claims are strictly prevented across daily, weekly, and badge rewards', () => {
  let store = emptyMotivationStore();
  const initialPts = store.blueprintPoints;
  const now = new Date('2026-12-25T10:00:00Z');

  // Claim daily reward once
  const dailyId = getDailyRewardId(now);
  const firstDaily = claimRewardOnce(store, dailyId, 15);
  assert.equal(firstDaily.claimed, true);
  assert.equal(firstDaily.alreadyClaimed, false);
  assert.equal(firstDaily.store.blueprintPoints, initialPts + 15);

  // Second claim on same daily reward MUST be rejected with zero extra points
  const secondDaily = claimRewardOnce(firstDaily.store, dailyId, 15);
  assert.equal(secondDaily.claimed, false);
  assert.equal(secondDaily.alreadyClaimed, true);
  assert.equal(secondDaily.store.blueprintPoints, initialPts + 15);
  assert.equal(secondDaily.store.claimedRewardIds.length, 1);

  // Claim weekly mission reward twice -> credited once only
  const weeklyId = getWeeklyRewardId(WEEKLY_MISSIONS_CATALOG[0], now);
  const firstWeekly = claimRewardOnce(secondDaily.store, weeklyId, 30, true);
  assert.equal(firstWeekly.claimed, true);
  assert.equal(firstWeekly.store.blueprintPoints, initialPts + 45);
  assert.equal(firstWeekly.store.streakFreezeTokens, 3); // capped at 3

  const secondWeekly = claimRewardOnce(firstWeekly.store, weeklyId, 30, true);
  assert.equal(secondWeekly.claimed, false);
  assert.equal(secondWeekly.alreadyClaimed, true);
  assert.equal(secondWeekly.store.blueprintPoints, initialPts + 45);

  // Cosmetic gear unlock cannot double-charge on repeated toggle
  store = secondWeekly.store;
  const ptsBeforeGear = store.blueprintPoints;
  const unlock = unlockOrToggleOmranCGear(store, 'gear_hi_vis_vest');
  assert.equal(unlock.status, 'unlocked_and_equipped');
  assert.equal(unlock.store.blueprintPoints, ptsBeforeGear - 20);

  const unequip = unlockOrToggleOmranCGear(unlock.store, 'gear_hi_vis_vest');
  assert.equal(unequip.status, 'unequipped');
  assert.equal(unequip.store.blueprintPoints, ptsBeforeGear - 20);

  const reequip = unlockOrToggleOmranCGear(unequip.store, 'gear_hi_vis_vest');
  assert.equal(reequip.status, 'equipped');
  assert.equal(reequip.store.blueprintPoints, ptsBeforeGear - 20);
});

test('Streak rest-day grace preserves streak across a single missed day and comeback triggers after absence', () => {
  const now = new Date('2026-12-25T10:00:00Z');
  // Last active 2 days ago (2026-12-23) with a 4-day streak
  const p = {
    ...initialProgress('exam', 4),
    day: '2026-12-23',
    streak: 4,
    bestStreak: 4,
  };
  const store = emptyMotivationStore();

  const beforeRest = computeStreakWithRestDays(p, store, now);
  assert.equal(beforeRest.daysAbsent, 2);
  assert.equal(beforeRest.isComeback, true);
  assert.equal(beforeRest.canApplyRestDayForYesterday, true);
  assert.equal(selectOmranCReaction(p, store, now)?.kind, 'comeback');

  // Apply rest day for yesterday (2026-12-24) -> streak preserved!
  const applied = applyStreakRestDay(store, beforeRest.yesterdayIso);
  assert.equal(applied.applied, true);
  assert.equal(applied.store.streakFreezeTokens, 1);

  // Re-applying rest day for the same date is idempotent (no second token spent)
  const duplicateApply = applyStreakRestDay(applied.store, beforeRest.yesterdayIso);
  assert.equal(duplicateApply.applied, false);
  assert.equal(duplicateApply.store.streakFreezeTokens, 1);

  const afterRest = computeStreakWithRestDays(p, applied.store, now);
  assert.equal(afterRest.effectiveStreak, 4);
  assert.equal(afterRest.restDayActiveForYesterday, true);
  assert.equal(selectOmranCReaction(p, applied.store, now)?.kind, 'rest_day_saved');
});

test('Weekly missions and specialist badges evaluate live progress accurately', () => {
  const now = new Date('2026-12-25T12:00:00Z');
  const p = { ...initialProgress('exam', 4), day: '2026-12-25', daily: 5, streak: 3, bestStreak: 3 };
  const mastery = {
    ...emptyMasteryStore(),
    evidence: [
      {
        id: 'e1',
        skillId: 'skill_statics_equilibrium',
        missionId: 'f1_equilibrium',
        itemKey: 'q1',
        ok: true,
        hintUsed: false,
        elapsedMs: 4200,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'interactive' as const,
        answeredAt: now.toISOString(),
      },
      {
        id: 'e2',
        skillId: 'skill_statics_equilibrium',
        missionId: 'f1_equilibrium',
        itemKey: 'q2',
        ok: true,
        hintUsed: false,
        elapsedMs: 4500,
        suspectedGuess: false,
        isFreshItem: true,
        source: 'mission' as const,
        answeredAt: now.toISOString(),
      },
    ],
  };
  const motivation = emptyMotivationStore();

  const weekly = evaluateWeeklyMissions(p, mastery, motivation, now);
  assert.equal(weekly.find((w) => w.spec.id === 'wm_steady_solves')?.completed, true);
  assert.equal(weekly.find((w) => w.spec.id === 'wm_interactive_lab')?.completed, true);

  const badges = evaluateSpecialistBadges(p, mastery, motivation, now);
  assert.equal(badges.find((b) => b.spec.id === 'badge_statics_eye')?.unlocked, true);
  assert.equal(badges.find((b) => b.spec.id === 'badge_steady_builder')?.unlocked, true);
});

test('selectCurrentOmranCMood resolves all expected states across the 8-mood catalog', async () => {
  const { OMRAN_C_MOODS } = await import('../../data/journey/journey_mascot_assets.ts');
  const { selectCurrentOmranCMood } = await import('./motivation_engine.ts');
  assert.equal(OMRAN_C_MOODS.length, 8);
  assert.equal(new Set(OMRAN_C_MOODS.map((m) => m.id)).size, 8);

  const now = new Date('2026-12-26T12:00:00Z');
  const base = initialProgress('exam', 4);
  assert.equal(selectCurrentOmranCMood(base, emptyMasteryStore(), emptyMotivationStore(), now).id, 'happy');
  assert.equal(
    selectCurrentOmranCMood(
      { ...base, day: '2026-12-26', daily: 4 },
      emptyMasteryStore(),
      emptyMotivationStore(),
      now
    ).id,
    'celebrating'
  );
  assert.equal(
    selectCurrentOmranCMood(
      base,
      emptyMasteryStore(),
      { ...emptyMotivationStore(), recentConsecutiveErrors: 2 },
      now
    ).id,
    'cheering'
  );
  assert.equal(
    selectCurrentOmranCMood(
      base,
      {
        ...emptyMasteryStore(),
        mistakes: [
          {
            id: 'm1',
            skillId: 'skill_statics_equilibrium',
            missionId: 'f1_equilibrium',
            slot: 0,
            prompt: 'Moment sign',
            category: 'sign',
            studentClassified: true,
            remedialMissionId: 'f1_equilibrium',
            lessonUrl: '/faculty/fac01',
            resolved: false,
            createdAt: now.toISOString(),
          },
        ],
      },
      emptyMotivationStore(),
      now
    ).id,
    'thinking'
  );
});
