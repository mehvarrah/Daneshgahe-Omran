import { useJourneyOwner } from './useJourneyOwner';
import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BellOff,
  Check,
  Compass,
  Flame,
  Gamepad2,
  Gift,
  HardHat,
  HeartHandshake,
  Home,
  Infinity as InfinityIcon,
  Lock,
  NotebookPen,
  Ruler,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  OMRAN_C_ASSETS,
  OMRAN_C_COSMETICS_CATALOG,
  OMRAN_C_MOODS,
  type OmranCGearSpec,
  type OmranCMoodId,
  type SpecialistBadgeSpec,
} from '../../data/journey/journey_mascot_assets';
import type { MasteryNotebookStore } from '../../lib/journey/mastery_engine';
import {
  applyStreakRestDay,
  buildFriendlyLeagueBoard,
  canAlwaysPractice,
  claimRewardOnce,
  computeStreakWithRestDays,
  evaluateSpecialistBadges,
  evaluateWeeklyMissions,
  getDailyRewardId,
  MAX_STREAK_FREEZE_TOKENS,
  saveMotivationStore,
  selectCurrentOmranCMood,
  setFriendlyLeagueMembership,
  setOmranCMessagesEnabled,
  unlockOrToggleOmranCGear,
  type MotivationStore,
} from '../../lib/journey/motivation_engine';
import type { Progress } from '../../lib/journey/progress';
import { today } from '../../lib/journey/scheduler';
import type { JourneyPage } from './JourneyNavigation';

export interface OmranCMotivationHubProps {
  p: Progress;
  langMode: LangMode;
  masteryStore: MasteryNotebookStore;
  motivationStore: MotivationStore;
  onUpdateMotivationStore: (store: MotivationStore) => void;
  onNavigate?: (page: JourneyPage) => void;
}

function BadgeIcon({ kind }: { kind: SpecialistBadgeSpec['iconKey'] }) {
  switch (kind) {
    case 'statics':
      return <Compass size={18} aria-hidden="true" />;
    case 'units':
      return <Ruler size={18} aria-hidden="true" />;
    case 'repair':
      return <Wrench size={18} aria-hidden="true" />;
    case 'streak':
      return <Flame size={18} aria-hidden="true" />;
    case 'lab':
      return <HardHat size={18} aria-hidden="true" />;
    case 'mastery':
      return <Award size={18} aria-hidden="true" />;
  }
}

function GearIcon({ slot }: { slot: OmranCGearSpec['slot'] }) {
  if (slot === 'helmet') return <HardHat size={18} aria-hidden="true" />;
  if (slot === 'vest') return <ShieldCheck size={18} aria-hidden="true" />;
  return <Wrench size={18} aria-hidden="true" />;
}

export function OmranCMotivationHub({
  p,
  langMode,
  masteryStore,
  motivationStore,
  onUpdateMotivationStore,
  onNavigate,
}: OmranCMotivationHubProps) {
  const owner = useJourneyOwner();
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');

  const [aliasDraft, setAliasDraft] = useState(motivationStore.leagueAlias || '');
  const [leagueError, setLeagueError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [previewMoodId, setPreviewMoodId] = useState<OmranCMoodId | null>(null);

  const now = useMemo(() => new Date(), []);
  const autoMood = useMemo(
    () => selectCurrentOmranCMood(p, masteryStore, motivationStore, now),
    [p, masteryStore, motivationStore, now]
  );
  const activeMood =
    (previewMoodId && OMRAN_C_MOODS.find((m) => m.id === previewMoodId)) || autoMood;
  const todayIso = today(now);
  const dailyToday = p.day === todayIso ? p.daily : 0;
  const dailyDone = dailyToday >= p.target;
  const dailyRewardId = getDailyRewardId(now);
  const dailyClaimed = motivationStore.claimedRewardIds.includes(dailyRewardId);

  const streakInfo = useMemo(
    () => computeStreakWithRestDays(p, motivationStore, now),
    [p, motivationStore, now]
  );
  const weeklyMissions = useMemo(
    () => evaluateWeeklyMissions(p, masteryStore, motivationStore, now),
    [p, masteryStore, motivationStore, now]
  );
  const specialistBadges = useMemo(
    () => evaluateSpecialistBadges(p, masteryStore, motivationStore, now),
    [p, masteryStore, motivationStore, now]
  );
  const leagueBoard = useMemo(
    () => buildFriendlyLeagueBoard(p, motivationStore),
    [p, motivationStore]
  );
  const equippedGear = useMemo(
    () => OMRAN_C_COSMETICS_CATALOG.filter((g) => motivationStore.equippedGearIds.includes(g.id)),
    [motivationStore.equippedGearIds]
  );

  const commitMotivation = (next: MotivationStore, notice?: string) => {
    saveMotivationStore(next, owner);
    onUpdateMotivationStore(next);
    if (notice) setStatusNotice(notice);
  };

  const handleToggleMessages = () => {
    const nextEnabled = !motivationStore.messagesEnabled;
    const next = setOmranCMessagesEnabled(motivationStore, nextEnabled);
    commitMotivation(
      next,
      nextEnabled
        ? t('پیام‌ها و راهنمای سقراطی عمران‌سی روشن شد.', 'Omran-C reactions and Socratic coaching turned on.')
        : t('پیام‌های عمران‌سی خاموش شد. یادگیری بدون مزاحمت ادامه دارد.', 'Omran-C messages muted. Quiet study mode active.')
    );
  };

  const handleClaimDaily = () => {
    if (!dailyDone) return;
    const res = claimRewardOnce(motivationStore, dailyRewardId, 15, false);
    if (res.claimed) {
      commitMotivation(
        res.store,
        t('پاداش هدف روزانه (+۱۵ امتیاز نقشه) یک‌بار ثبت شد.', 'Daily goal reward (+15 Blueprint pts) claimed once.')
      );
    }
  };

  const handleApplyRestDay = () => {
    const res = applyStreakRestDay(motivationStore, streakInfo.yesterdayIso);
    if (res.applied) {
      commitMotivation(
        res.store,
        t('یک فرصت استراحت برای دیروز ثبت شد و استمرار یادگیری حفظ ماند.', 'One rest-day token applied — your streak is protected.')
      );
    }
  };

  const handleClaimWeekly = (rewardId: string, points: number, bonusFreeze: boolean) => {
    const res = claimRewardOnce(motivationStore, rewardId, points, bonusFreeze);
    if (res.claimed) {
      commitMotivation(
        res.store,
        bonusFreeze
          ? t(`پاداش مأموریت هفته (+${n(points)} امتیاز و +۱ فرصت استراحت) ثبت شد.`, `Weekly reward (+${points} pts & +1 Rest Day) claimed.`)
          : t(`پاداش مأموریت هفته (+${n(points)} امتیاز نقشه) ثبت شد.`, `Weekly mission reward (+${points} Blueprint pts) claimed.`)
      );
    }
  };

  const handleClaimBadge = (rewardId: string, points: number, title: string) => {
    const res = claimRewardOnce(motivationStore, rewardId, points, false);
    if (res.claimed) {
      commitMotivation(
        res.store,
        t(`نشان «${title}» و +${n(points)} امتیاز نقشه ثبت شد.`, `Badge "${title}" and +${points} Blueprint pts claimed.`)
      );
    }
  };

  const handleGearAction = (gear: OmranCGearSpec) => {
    const res = unlockOrToggleOmranCGear(motivationStore, gear.id);
    if (res.status === 'insufficient_points') {
      setStatusNotice(
        t(
          `برای باز کردن «${gear.title[0]}» به ${n(gear.costPoints)} امتیاز نقشه نیاز داری (امتیاز فعلی: ${n(motivationStore.blueprintPoints)}).`,
          `You need ${gear.costPoints} Blueprint pts to unlock "${gear.title[1]}" (current: ${motivationStore.blueprintPoints}).`
        )
      );
      return;
    }
    if (res.status === 'unlocked_and_equipped') {
      commitMotivation(
        res.store,
        t(`«${gear.title[0]}» باز شد و به تجهیزات عمران‌سی اضافه شد.`, `"${gear.title[1]}" unlocked and equipped on Omran-C.`)
      );
    } else if (res.status === 'equipped') {
      commitMotivation(
        res.store,
        t(`«${gear.title[0]}» روی عمران‌سی فعال شد (بدون کسر امتیاز مجدد).`, `"${gear.title[1]}" equipped (no extra charge).`)
      );
    } else if (res.status === 'unequipped') {
      commitMotivation(
        res.store,
        t(`«${gear.title[0]}» موقتاً کنار گذاشته شد.`, `"${gear.title[1]}" unequipped.`)
      );
    }
  };

  const handleJoinLeague = (e: React.FormEvent) => {
    e.preventDefault();
    const res = setFriendlyLeagueMembership(motivationStore, true, aliasDraft);
    if (res.error === 'alias_required') {
      setLeagueError(
        t(
          'لطفاً یک نام مستعار مهندسی با حداقل ۲ حرف وارد کن (نام واقعی لازم نیست).',
          'Please enter a pseudonym with at least 2 characters (no real name needed).'
        )
      );
      return;
    }
    setLeagueError(null);
    commitMotivation(
      res.store,
      t(
        `با نام مستعار «${res.store.leagueAlias}» وارد لیگ دوستانه شدی. هر زمان بخواهی می‌توانی خارج شوی.`,
        `Joined the friendly league as "${res.store.leagueAlias}". You can opt out anytime.`
      )
    );
  };

  const handleLeaveLeague = () => {
    const res = setFriendlyLeagueMembership(motivationStore, false, '');
    setLeagueError(null);
    commitMotivation(
      res.store,
      t(
        'از لیگ خارج شدی — یادگیری کاملاً بدون رقابت و بدون محدودیت ادامه دارد.',
        'Opted out of the league — 100% competition-free learning restored.'
      )
    );
  };

  const slotLabel = (slot: OmranCGearSpec['slot']) =>
    slot === 'helmet'
      ? t('کلاه ایمنی', 'Hardhat')
      : slot === 'vest'
        ? t('جلیقه و نشان', 'Vest & Crest')
        : t('ابزار کارگاه', 'Field Tool');

  const practiceAlwaysOpen = canAlwaysPractice(motivationStore.recentConsecutiveErrors);

  return (
    <div className="trip-m5-hub" data-testid="omran-motivation-hub">
      {/* Studio Hero */}
      <section className="trip-sky trip-m5-hero">
        <div className="trip-m5-hero-copy">
          <span className="trip-kicker">
            <Sparkles size={16} aria-hidden="true" />
            <span>{t('عمران‌سی و انگیزهٔ مهندسی', 'Omran-C & Calm Engineering Motivation')}</span>
          </span>
          <h1>{t('یادگیری آرام، پایدار و بدون قفل', 'Steady, Pressure-Free Mastery')}</h1>
          <p>
            {t(
              'عمران‌سی با واکنش‌های کوتاه، راهنمایی سقراطی سه‌مرحله‌ای، فرصت استراحت برای استمرار، و مأموریت‌های هفتگی کنار توست — بدون قلب، بدون جریمهٔ اشتباه و بدون نیاز به رقابت.',
              'Omran-C supports you with short reactions, 3-stage Socratic hints, rest-day streak grace, and weekly missions — zero hearts, zero mistake locks, and zero forced competition.'
            )}
          </p>

          <div className="trip-m5-hero-controls">
            <div className="trip-m5-stat-pill" data-testid="motivation-points-balance">
              <Gift size={16} aria-hidden="true" />
              <strong className="tabular-nums">{n(motivationStore.blueprintPoints)}</strong>
              <span>{t('امتیاز نقشه', 'Blueprint pts')}</span>
            </div>

            {practiceAlwaysOpen && (
              <div className="trip-m5-stat-pill" data-testid="unlimited-practice-guarantee">
                <InfinityIcon size={16} aria-hidden="true" />
                <span>{t('تمرین همیشه آزاد (بدون قلب)', 'Unlimited practice (no hearts)')}</span>
              </div>
            )}

            <button
              type="button"
              className="trip-m5-toggle-btn"
              data-testid="motivation-messages-toggle"
              aria-pressed={motivationStore.messagesEnabled}
              onClick={handleToggleMessages}
            >
              {motivationStore.messagesEnabled ? (
                <>
                  <Bell size={16} aria-hidden="true" />
                  <span>{t('پیام‌های عمران‌سی: روشن', 'Omran-C messages: On')}</span>
                </>
              ) : (
                <>
                  <BellOff size={16} aria-hidden="true" />
                  <span>{t('پیام‌های عمران‌سی: خاموش', 'Omran-C messages: Off')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="trip-m5-portrait-card">
          <img
            src={OMRAN_C_ASSETS[activeMood.asset]}
            alt={t(`عمران‌سی در حالت ${activeMood.label[0]}`, `Omran-C in ${activeMood.label[1]} mood`)}
            width="160"
            height="212"
            style={{ borderBottom: `3px solid ${activeMood.accent}` }}
          />
          <div className="trip-m5-equipped-list" data-testid="omran-c-equipped-gear">
            <small>{activeMood.label[i]} · {previewMoodId ? t('پیش‌نمایش', 'Preview') : t('حالت خودکار', 'Auto mood')}</small>
            <div className="trip-m5-equipped-chips">
              {equippedGear.length > 0 ? (
                equippedGear.map((g) => (
                  <span key={g.id} className="trip-m5-hero-gear-chip">
                    <span className="trip-m5-gear-dot" style={{ backgroundColor: g.accentColor }} aria-hidden="true" />
                    <span>{g.title[i]}</span>
                  </span>
                ))
              ) : (
                <span className="trip-m5-hero-gear-chip">
                  {t('بدون تجهیز انتخابی', 'Default attire')}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {statusNotice && (
        <p className="trip-m5-notice" role="status" data-testid="motivation-status-notice">
          <Sparkles size={16} aria-hidden="true" />
          <span>{statusNotice}</span>
        </p>
      )}

      {/* 8 Engineering Moods Switcher */}
      <section
        className="rounded-3xl border border-[#112e5912] dark:border-[#bbdafa1c] bg-white/90 dark:bg-[#14283ee6] p-4 sm:p-5 shadow-sm"
        data-testid="omran-c-moods-gallery"
        aria-label={t('۸ حالت مهندسی عمران‌سی', '8 Omran-C engineering moods')}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-lg font-extrabold m-0 text-[var(--ink)]">
              {t('۸ حالت مهندسی عمران‌سی', '8 Omran-C engineering moods')}
            </h2>
            <p className="text-sm text-[var(--sub)] m-0 mt-1">
              {activeMood.caption[i]}
            </p>
          </div>
          {previewMoodId && (
            <button
              type="button"
              className="min-h-[40px] px-3 rounded-xl text-sm font-bold bg-[var(--tint)] text-[var(--ink)] transition-colors hover:bg-[var(--foam)]"
              onClick={() => setPreviewMoodId(null)}
            >
              {t('بازگشت به حالت خودکار', 'Back to auto')}
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {OMRAN_C_MOODS.map((mood) => {
            const selected = activeMood.id === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                data-testid={`omran-mood-${mood.id}`}
                aria-pressed={selected}
                onClick={() => setPreviewMoodId(mood.id)}
                className={`min-h-[48px] flex items-center gap-2.5 px-3 py-2 rounded-2xl border text-start transition-colors transition-transform active:scale-[0.97] ${
                  selected
                    ? 'bg-[var(--foam)] border-[var(--jy-accent,#0864db)] text-[var(--ink)] font-extrabold'
                    : 'bg-[var(--tint)] border-transparent text-[var(--sub)] font-bold hover:text-[var(--ink)]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: mood.accent }}
                  aria-hidden="true"
                />
                <span className="text-sm truncate">{mood.label[i]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Goal + Streak with Rest-Day Grace */}
      <section
        className="trip-m5-two-col"
        data-testid="motivation-daily-streak"
        aria-label={t('هدف روزانه و استمرار با فرصت استراحت', 'Daily goal and streak grace')}
      >
        <div className="trip-panel trip-m5-card">
          <div className="trip-m5-card-head">
            <span className="trip-m5-icon-box">
              <Target size={19} aria-hidden="true" />
            </span>
            <div>
              <h2>{t('هدف روزانه و پاداش یک‌باره', 'Daily Goal & One-Time Reward')}</h2>
              <small className="tabular-nums">
                {t(
                  `${n(dailyToday)} از ${n(p.target)} پاسخ درست امروز`,
                  `${dailyToday} of ${p.target} correct today`
                )}
              </small>
            </div>
          </div>
          <progress
            value={Math.min(dailyToday, p.target)}
            max={Math.max(1, p.target)}
            aria-label={t('پیشرفت هدف روزانه', 'Daily goal progress')}
          />
          <div className="trip-m5-card-foot">
            <span className="trip-m5-subnote">
              {dailyDone
                ? t('هدف امروز کامل شد! هر هدف روزانه فقط یک‌بار پاداش می‌دهد.', 'Today’s goal is complete! Claimable once per day.')
                : t('با تکمیل هدف امروز، +۱۵ امتیاز نقشه برای تجهیزات عمران‌سی باز می‌شود.', 'Complete today’s goal to unlock +15 Blueprint pts.')}
            </span>
            <button
              type="button"
              className={`trip-m5-action-btn${dailyClaimed ? ' claimed' : ''}`}
              disabled={!dailyDone || dailyClaimed}
              data-testid="claim-daily-reward"
              onClick={handleClaimDaily}
            >
              {dailyClaimed ? (
                <>
                  <Check size={16} aria-hidden="true" />
                  <span>{t('دریافت‌شده', 'Claimed')}</span>
                </>
              ) : (
                <>
                  <Gift size={16} aria-hidden="true" />
                  <span>{t('دریافت پاداش (+۱۵)', 'Claim (+15 pts)')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="trip-panel trip-m5-card">
          <div className="trip-m5-card-head">
            <span className="trip-m5-icon-box warm">
              <Flame size={19} aria-hidden="true" />
            </span>
            <div>
              <h2>{t('استمرار یادگیری و فرصت استراحت', 'Study Streak & Rest-Day Grace')}</h2>
              <small className="tabular-nums">
                {t(
                  `${n(streakInfo.effectiveStreak)} روز فعال · ${n(motivationStore.streakFreezeTokens)} از ${n(MAX_STREAK_FREEZE_TOKENS)} فرصت استراحت`,
                  `${streakInfo.effectiveStreak} active days · ${motivationStore.streakFreezeTokens}/${MAX_STREAK_FREEZE_TOKENS} rest-day tokens`
                )}
              </small>
            </div>
          </div>
          <p className="trip-m5-body-note">
            {streakInfo.restDayActiveForYesterday
              ? t(
                  'دیروز با «فرصت استراحت» پوشش داده شد تا زنجیرهٔ یادگیریت حفظ بماند.',
                  'Yesterday was protected with a Rest-Day token so your streak stayed intact.'
                )
              : t(
                  'اگر یک روز فرصت مطالعه نداشتی، می‌توانی از «فرصت استراحت» استفاده کنی تا استمرار نشکند؛ بدون استرس و بدون قفل.',
                  'If life gets busy for a day, use a Rest-Day token to keep your streak without stress or penalties.'
                )}
          </p>
          <div className="trip-m5-card-foot">
            <span className="trip-m5-subnote">
              {t(`رکورد شخصی: ${n(p.bestStreak)} روز`, `Personal best: ${p.bestStreak} days`)}
            </span>
            {streakInfo.canApplyRestDayForYesterday ? (
              <button
                type="button"
                className="trip-m5-action-btn"
                data-testid="apply-rest-day-btn"
                onClick={handleApplyRestDay}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                <span>{t('ثبت فرصت استراحت دیروز', 'Use Rest Day for yesterday')}</span>
              </button>
            ) : (
              <span className="trip-m5-status-badge">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>
                  {streakInfo.restDayActiveForYesterday
                    ? t('محافظت‌شده', 'Protected')
                    : t('آماده در صورت نیاز', 'Ready when needed')}
                </span>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Weekly Missions */}
      <section
        className="trip-panel trip-m5-section"
        data-testid="weekly-missions-section"
        aria-label={t('مأموریت‌های هفتگی', 'Weekly missions')}
      >
        <div className="trip-m5-section-head">
          <div>
            <h2>{t('مأموریت‌های هفتگی', 'Weekly Engineering Missions')}</h2>
            <p>
              {t(
                'هر مأموریت هفتگی در طول هفته فقط یک‌بار پاداش می‌دهد و برای پیشرفت تدریجی طراحی شده است.',
                'Each weekly mission grants its reward once per week to encourage steady engineering habits.'
              )}
            </p>
          </div>
        </div>

        <div className="trip-m5-weekly-grid">
          {weeklyMissions.map((w) => {
            const grantsFreeze = w.spec.id === 'wm_steady_solves';
            return (
              <article
                key={w.spec.id}
                className={`trip-m5-mission-card${w.completed ? ' ready' : ''}${w.claimed ? ' claimed' : ''}`}
                data-testid={`weekly-mission-${w.spec.id}`}
              >
                <div className="trip-m5-mission-top">
                  <strong>{w.spec.title[i]}</strong>
                  <span className="trip-m5-reward-pill tabular-nums">
                    <span dir="ltr">+{n(w.spec.pointsReward)}</span>
                    {grantsFreeze ? t(' · ۱ فرصت استراحت', ' · +1 Rest') : t(' امتیاز', ' pts')}
                  </span>
                </div>
                <p>{w.spec.description[i]}</p>
                <progress
                  value={w.currentCount}
                  max={w.spec.targetCount}
                  aria-label={w.spec.title[i]}
                />
                <div className="trip-m5-mission-foot">
                  <span className="tabular-nums">
                    {t(`${n(w.currentCount)} از ${n(w.spec.targetCount)}`, `${w.currentCount} / ${w.spec.targetCount}`)}
                  </span>
                  <button
                    type="button"
                    className={`trip-m5-action-btn${w.claimed ? ' claimed' : ''}`}
                    disabled={!w.completed || w.claimed}
                    data-testid={`claim-weekly-${w.spec.id}`}
                    onClick={() => handleClaimWeekly(w.rewardId, w.spec.pointsReward, grantsFreeze)}
                  >
                    {w.claimed ? (
                      <>
                        <Check size={15} aria-hidden="true" />
                        <span>{t('دریافت‌شده', 'Claimed')}</span>
                      </>
                    ) : w.completed ? (
                      <>
                        <Gift size={15} aria-hidden="true" />
                        <span>{t('دریافت پاداش', 'Claim reward')}</span>
                      </>
                    ) : (
                      <span>{t('در حال انجام', 'In progress')}</span>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Specialist Engineering Badges */}
      <section
        className="trip-panel trip-m5-section"
        data-testid="specialist-badges-section"
        aria-label={t('نشان‌های تخصصی مهندسی', 'Specialist engineering badges')}
      >
        <div className="trip-m5-section-head">
          <div>
            <h2>{t('نشان‌های تخصصی مهندسی', 'Specialist Engineering Badges')}</h2>
            <p>
              {t(
                'نشان‌هایی بر پایهٔ مهارت واقعی (تعادل استاتیکی، واحدهای SI، مرمت اشتباهات و تسلط پایدار).',
                'Earned from genuine engineering skill milestones (equilibrium, SI units, mistake repair, and durable mastery).'
              )}
            </p>
          </div>
        </div>

        <div className="trip-m5-three-grid">
          {specialistBadges.map((b) => (
            <article
              key={b.spec.id}
              className={`trip-m5-badge-card${b.unlocked ? ' unlocked' : ''}${b.claimed ? ' claimed' : ''}`}
              data-testid={`specialist-badge-${b.spec.id}`}
            >
              <div className="trip-m5-badge-top">
                <span className="trip-m5-icon-box">
                  <BadgeIcon kind={b.spec.iconKey} />
                </span>
                <span className="trip-m5-reward-pill tabular-nums">
                  <span dir="ltr">+{n(b.spec.pointsReward)}</span>
                  <span>{t(' امتیاز', ' pts')}</span>
                </span>
              </div>
              <h3>{b.spec.title[i]}</h3>
              <p>{b.spec.description[i]}</p>
              <button
                type="button"
                className={`trip-m5-action-btn${b.claimed ? ' claimed' : ''}`}
                disabled={!b.unlocked || b.claimed}
                data-testid={`claim-badge-${b.spec.id}`}
                onClick={() => handleClaimBadge(b.spec.rewardId, b.spec.pointsReward, b.spec.title[i])}
              >
                {b.claimed ? (
                  <>
                    <Check size={15} aria-hidden="true" />
                    <span>{t('دریافت‌شده', 'Claimed')}</span>
                  </>
                ) : b.unlocked ? (
                  <>
                    <Award size={15} aria-hidden="true" />
                    <span>{t('دریافت نشان و پاداش', 'Claim badge & reward')}</span>
                  </>
                ) : (
                  <>
                    <Lock size={14} aria-hidden="true" />
                    <span>{t('در مسیر کسب نشان', 'In progress')}</span>
                  </>
                )}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Omran-C Cosmetic Engineering Gear Wardrobe */}
      <section
        className="trip-panel trip-m5-section"
        data-testid="omran-c-wardrobe"
        aria-label={t('تجهیزات کارگاهی عمران‌سی', 'Omran-C engineering gear wardrobe')}
      >
        <div className="trip-m5-section-head">
          <div>
            <h2>{t('تجهیزات کارگاهی عمران‌سی', 'Omran-C Engineering Gear Wardrobe')}</h2>
            <p>
              {t(
                'با امتیاز نقشه تجهیزات مهندسی را برای عمران‌سی باز کن. هر تجهیز فقط یک‌بار باز می‌شود و تغییر آن هزینه‌ای ندارد.',
                'Unlock engineering gear for Omran-C with Blueprint points. Each item unlocks once and can be toggled freely.'
              )}
            </p>
          </div>
        </div>

        <div className="trip-m5-three-grid">
          {OMRAN_C_COSMETICS_CATALOG.map((gear) => {
            const owned =
              motivationStore.unlockedGearIds.includes(gear.id) || Boolean(gear.unlockedByDefault);
            const equipped = motivationStore.equippedGearIds.includes(gear.id);
            const canAfford = motivationStore.blueprintPoints >= gear.costPoints;

            return (
              <article
                key={gear.id}
                className={`trip-m5-gear-card${equipped ? ' equipped' : ''}`}
                data-testid={`gear-card-${gear.id}`}
              >
                <div className="trip-m5-gear-stripe" style={{ backgroundColor: gear.accentColor }} aria-hidden="true" />
                <div className="trip-m5-badge-top">
                  <span className="trip-m5-icon-box" style={{ color: gear.accentColor }}>
                    <GearIcon slot={gear.slot} />
                  </span>
                  <span className="trip-m5-slot-tag">{slotLabel(gear.slot)}</span>
                </div>
                <h3>{gear.title[i]}</h3>
                <p>{gear.description[i]}</p>
                <button
                  type="button"
                  className={`trip-m5-chip${equipped ? ' active' : ''}`}
                  aria-pressed={equipped}
                  data-testid={`gear-btn-${gear.id}`}
                  onClick={() => handleGearAction(gear)}
                >
                  {equipped ? (
                    <>
                      <Check size={15} aria-hidden="true" />
                      <span>{t('فعال روی عمران‌سی (برداشتن)', 'Equipped (Remove)')}</span>
                    </>
                  ) : owned ? (
                    <span>{t('فعال‌سازی تجهیز', 'Equip gear')}</span>
                  ) : (
                    <span className="tabular-nums">
                      {canAfford
                        ? t(`باز کردن (${n(gear.costPoints)} امتیاز)`, `Unlock (${gear.costPoints} pts)`)
                        : t(`نیاز به ${n(gear.costPoints)} امتیاز`, `Needs ${gear.costPoints} pts`)}
                    </span>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* Opt-In Friendly League (OFF by default) */}
      <section
        className="trip-panel trip-m5-section trip-m5-league"
        data-testid="friendly-league-section"
        aria-label={t('لیگ دوستانه اختیاری', 'Optional friendly league')}
      >
        <div className="trip-m5-section-head">
          <div>
            <h2>
              <Users size={19} aria-hidden="true" />
              <span>{t('لیگ دوستانه (کاملاً اختیاری و با نام مستعار)', 'Friendly League (Strictly Opt-In with Pseudonym)')}</span>
            </h2>
            <p>
              {t(
                'یادگیری بدون رقابت کاملاً کامل است و هیچ درس، تمرین یا امکانی به عضویت در لیگ وابسته نیست.',
                'Competition-free learning is 100% complete — no lesson, drill, or feature ever requires joining a league.'
              )}
            </p>
          </div>
          <span className="trip-m5-status-badge" data-testid="league-mode-status">
            {motivationStore.leagueOptIn ? (
              <>
                <Trophy size={15} aria-hidden="true" />
                <span>{t('عضو اختیاری', 'Opted in')}</span>
              </>
            ) : (
              <>
                <HeartHandshake size={15} aria-hidden="true" />
                <span>{t('حالت بدون رقابت (پیش‌فرض)', 'Competition-free (default)')}</span>
              </>
            )}
          </span>
        </div>

        {!motivationStore.leagueOptIn ? (
          <form className="trip-m5-league-form" onSubmit={handleJoinLeague}>
            <label htmlFor="trip-m5-league-alias">
              {t(
                'اگر مایل به حضور در جدول دوستانهٔ هفتگی هستی، یک نام مستعار انتخاب کن (نام واقعی لازم نیست):',
                'If you would like to join the optional weekly friendly board, pick a pseudonym (no real name required):'
              )}
            </label>
            <div className="trip-m5-league-row">
              <input
                id="trip-m5-league-alias"
                type="text"
                maxLength={28}
                value={aliasDraft}
                data-testid="league-alias-input"
                placeholder={t('مثلاً: سازه‌دوست_۱۴۰۵', 'e.g., BridgeBuilder_05')}
                onChange={(e) => {
                  setAliasDraft(e.target.value);
                  if (leagueError) setLeagueError(null);
                }}
              />
              <button
                type="submit"
                className="trip-m5-action-btn"
                data-testid="league-opt-in-btn"
              >
                <Users size={16} aria-hidden="true" />
                <span>{t('عضویت اختیاری با نام مستعار', 'Opt in with pseudonym')}</span>
              </button>
            </div>
            {leagueError && (
              <p className="trip-m5-error" role="alert" data-testid="league-alias-error">
                {leagueError}
              </p>
            )}
          </form>
        ) : (
          <div className="trip-m5-league-active">
            <ol className="trip-m5-league-list" data-testid="friendly-league-board">
              {leagueBoard.map((row) => (
                <li
                  key={row.id}
                  className={`trip-m5-league-item${row.isSelf ? ' self' : ''}`}
                >
                  <span className="trip-m5-league-rank tabular-nums">#{n(row.rank)}</span>
                  <strong className="trip-m5-league-alias">
                    {row.alias}
                    {row.isSelf && <em>{t(' (شما)', ' (You)')}</em>}
                  </strong>
                  <span className="trip-m5-league-pts tabular-nums">
                    {n(row.points)} {t('امتیاز', 'pts')}
                  </span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              className="trip-m5-chip"
              data-testid="league-opt-out-btn"
              onClick={handleLeaveLeague}
            >
              <HeartHandshake size={15} aria-hidden="true" />
              <span>{t('خروج از لیگ و بازگشت به حالت بدون رقابت', 'Opt out & return to competition-free mode')}</span>
            </button>
          </div>
        )}
      </section>

      {onNavigate && (
        <nav
          className="trip-panel flex flex-wrap items-center justify-between gap-2 p-4"
          data-testid="motivation-journey-links"
          aria-label={t('ادامه در سایر بخش‌های مسیر یادگیری', 'Continue in Journey')}
        >
          <span className="text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
            {t('برای گرفتن امتیاز نقشه، ادامه بده:', 'Earn Blueprint pts across Journey:')}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('today')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Home size={14} aria-hidden="true" />
              <span>{t('برنامهٔ امروز', 'Today')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Compass size={14} aria-hidden="true" />
              <span>{t('مسیر یادگیری', 'Roadmap')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mastery_mistakes')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <NotebookPen size={14} aria-hidden="true" />
              <span>{t('تسلط و اشتباهات', 'Mastery & Mistakes')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reverse_engineering')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Gamepad2 size={14} aria-hidden="true" />
              <span>{t('مهندسی معکوس', 'Reverse Hub')}</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
