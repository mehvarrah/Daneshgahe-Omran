import { useJourneyOwner } from './useJourneyOwner';
import React, { useMemo } from 'react';
import { Bell, BellOff, ChevronLeft, ChevronRight, HardHat, ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  OMRAN_C_ASSETS,
  OMRAN_C_COSMETICS_CATALOG,
  type OmranCGearSpec,
} from '../../data/journey/journey_mascot_assets';
import {
  computeStreakWithRestDays,
  saveMotivationStore,
  selectOmranCReaction,
  setOmranCMessagesEnabled,
  type MotivationStore,
} from '../../lib/journey/motivation_engine';
import type { Progress } from '../../lib/journey/progress';

export interface OmranCCompanionBannerProps {
  p: Progress;
  langMode: LangMode;
  motivationStore: MotivationStore;
  onUpdateMotivationStore: (store: MotivationStore) => void;
  onOpenMotivationHub: () => void;
  now?: Date;
}

function GearSlotIcon({ slot }: { slot: OmranCGearSpec['slot'] }) {
  if (slot === 'helmet') return <HardHat size={13} aria-hidden="true" />;
  if (slot === 'vest') return <ShieldCheck size={13} aria-hidden="true" />;
  return <Wrench size={13} aria-hidden="true" />;
}

export function OmranCCompanionBanner({
  p,
  langMode,
  motivationStore,
  onUpdateMotivationStore,
  onOpenMotivationHub,
  now,
}: OmranCCompanionBannerProps) {
  const owner = useJourneyOwner();
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');
  const Forward = fa ? ChevronLeft : ChevronRight;

  const evalNow = useMemo(() => now ?? new Date(), [now]);
  const reaction = useMemo(
    () => selectOmranCReaction(p, motivationStore, evalNow),
    [p, motivationStore, evalNow]
  );
  const streakInfo = useMemo(
    () => computeStreakWithRestDays(p, motivationStore, evalNow),
    [p, motivationStore, evalNow]
  );
  const equippedGear = useMemo(
    () => OMRAN_C_COSMETICS_CATALOG.filter((g) => motivationStore.equippedGearIds.includes(g.id)),
    [motivationStore.equippedGearIds]
  );

  const toggleMessages = (enabled: boolean) => {
    const next = setOmranCMessagesEnabled(motivationStore, enabled);
    saveMotivationStore(next, owner);
    onUpdateMotivationStore(next);
  };

  if (!motivationStore.messagesEnabled || !reaction) {
    return (
      <section
        className="trip-m5-muted-strip"
        data-testid="omran-c-muted-strip"
        aria-label={t('وضعیت پیام‌های عمران‌سی', 'Omran-C messages status')}
      >
        <span className="trip-m5-muted-text">
          <BellOff size={15} aria-hidden="true" />
          <span>
            {t(
              'پیام‌های عمران‌سی خاموش است — یادگیری کاملاً آرام و بدون محدودیت ادامه دارد.',
              'Omran-C messages are muted — calm, unlimited study continues.'
            )}
          </span>
        </span>
        <div className="trip-m5-muted-actions">
          <button
            type="button"
            className="trip-m5-chip"
            data-testid="omran-c-mute-toggle"
            onClick={() => toggleMessages(true)}
          >
            <Bell size={14} aria-hidden="true" />
            <span>{t('روشن کردن پیام‌ها', 'Turn messages on')}</span>
          </button>
          <button
            type="button"
            className="trip-m5-chip"
            onClick={onOpenMotivationHub}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span>{t('انگیزه و تجهیزات', 'Motivation & gear')}</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      className="trip-panel trip-m5-banner"
      data-testid="omran-c-companion-banner"
      aria-label={t('همراهی عمران‌سی', 'Omran-C companion')}
    >
      <div className="trip-m5-banner-avatar">
        <img
          src={OMRAN_C_ASSETS[reaction.asset]}
          alt={t('عمران‌سی، راهنمای مهندسی', 'Omran-C engineering companion')}
          width="88"
          height="88"
        />
      </div>

      <div className="trip-m5-banner-copy">
        <div className="trip-m5-banner-top">
          <strong>{reaction.title[i]}</strong>
          <span className="trip-m5-points-tag tabular-nums">
            <Sparkles size={13} aria-hidden="true" />
            <span>
              {t(
                `${n(motivationStore.blueprintPoints)} امتیاز نقشه`,
                `${motivationStore.blueprintPoints} Blueprint pts`
              )}
            </span>
          </span>
          {streakInfo.restDayActiveForYesterday && (
            <span className="trip-m5-rest-tag">
              <ShieldCheck size={13} aria-hidden="true" />
              <span>{t('فرصت استراحت فعال', 'Rest-day protected')}</span>
            </span>
          )}
        </div>
        <p>{reaction.body[i]}</p>
        {equippedGear.length > 0 && (
          <div className="trip-m5-gear-inline" aria-label={t('تجهیزات فعال عمران‌سی', 'Equipped Omran-C gear')}>
            {equippedGear.map((g) => (
              <span key={g.id} className="trip-m5-gear-pill">
                <span className="trip-m5-gear-dot" style={{ backgroundColor: g.accentColor }} aria-hidden="true" />
                <GearSlotIcon slot={g.slot} />
                <span>{g.title[i]}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="trip-m5-banner-actions">
        <button
          type="button"
          className="trip-m5-hub-btn"
          data-testid="omran-c-open-hub"
          onClick={onOpenMotivationHub}
        >
          <span>{t('مأموریت‌های هفته و تجهیزات', 'Weekly missions & gear')}</span>
          <Forward size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="trip-m5-chip"
          data-testid="omran-c-mute-toggle"
          aria-label={t('خاموش کردن پیام‌های عمران‌سی', 'Mute Omran-C messages')}
          onClick={() => toggleMessages(false)}
        >
          <BellOff size={14} aria-hidden="true" />
          <span>{t('خاموش کردن پیام‌ها', 'Mute messages')}</span>
        </button>
      </div>
    </section>
  );
}
