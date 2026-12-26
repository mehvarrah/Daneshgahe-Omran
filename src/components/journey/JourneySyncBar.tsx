import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  RefreshCw,
  UploadCloud,
  X,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { GuestMigrationState, JourneySyncPhase } from './useJourneySync';

export interface JourneySyncBarProps {
  langMode: LangMode;
  isSignedIn: boolean;
  authEnabled: boolean;
  accountEmail: string | null;
  syncPhase: JourneySyncPhase;
  pendingCount: number;
  lastSyncedAt: string | null;
  syncError: string | null;
  conflictMergedNotice: boolean;
  guestMigration: GuestMigrationState | null;
  onRetrySync: () => void;
  onDismissConflict: () => void;
  compact?: boolean;
}

export const JourneySyncBar: React.FC<JourneySyncBarProps> = ({
  langMode,
  isSignedIn,
  authEnabled,
  accountEmail,
  syncPhase,
  pendingCount,
  lastSyncedAt,
  syncError,
  conflictMergedNotice,
  guestMigration,
  onRetrySync,
  onDismissConflict,
  compact = false,
}) => {
  const fa = langMode !== 'en';
  const num = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });

  if (!isSignedIn && !authEnabled && compact) {
    return null;
  }

  const stripTone =
    syncPhase === 'error'
      ? 'error'
      : syncPhase === 'pending' || syncPhase === 'offline'
        ? 'pending'
        : syncPhase === 'synced'
          ? 'synced'
          : '';

  const renderIcon = () => {
    if (syncPhase === 'loading' || syncPhase === 'syncing') {
      return <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />;
    }
    if (syncPhase === 'error') {
      return <AlertCircle className="h-4 w-4" aria-hidden="true" />;
    }
    if (syncPhase === 'offline') {
      return <CloudOff className="h-4 w-4" aria-hidden="true" />;
    }
    if (syncPhase === 'synced') {
      return <CheckCircle2 className="h-4 w-4" aria-hidden="true" />;
    }
    return <Cloud className="h-4 w-4" aria-hidden="true" />;
  };

  const title = (() => {
    if (!isSignedIn) {
      return fa ? 'ذخیرهٔ محلی (حالت مهمان)' : 'Saved locally (guest mode)';
    }
    switch (syncPhase) {
      case 'loading':
        return fa ? 'در حال دریافت پیشرفت از حساب…' : 'Loading account progress…';
      case 'syncing':
        return fa ? 'در حال همگام‌سازی…' : 'Syncing progress…';
      case 'synced':
        return fa ? 'همگام با حساب' : 'Synced with account';
      case 'offline':
        return fa ? 'آفلاین · ذخیره در صف ارسال' : 'Offline · queued for sync';
      case 'pending':
        return fa
          ? `${num(pendingCount)} تغییر در انتظار ارسال`
          : `${pendingCount} change${pendingCount === 1 ? '' : 's'} waiting to sync`;
      case 'error':
        return fa ? 'همگام‌سازی انجام نشد' : 'Sync failed';
      default:
        return fa ? 'ذخیرهٔ محلی (حالت مهمان)' : 'Saved locally (guest mode)';
    }
  })();

  const subtitle = (() => {
    if (!isSignedIn) {
      return authEnabled
        ? fa
          ? 'برای همگام‌سازی بین دستگاه‌ها می‌توانی از میز مطالعه وارد حساب شوی.'
          : 'Sign in from Study Desk to sync your progress across devices.'
        : fa
          ? 'پیشرفت شما روی همین مرورگر ذخیره می‌شود.'
          : 'Your progress is stored in this browser.';
    }
    if (syncPhase === 'error' && syncError) {
      return syncError;
    }
    if (pendingCount > 0) {
      return fa
        ? `${num(pendingCount)} تغییر روی این دستگاه نگهداری شده و پس از اتصال ارسال می‌شود.`
        : `${pendingCount} saved change${pendingCount === 1 ? '' : 's'} will sync automatically when online.`;
    }
    if (lastSyncedAt && accountEmail) {
      const time = new Date(lastSyncedAt).toLocaleTimeString(fa ? 'fa-IR' : 'en', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return fa ? `${accountEmail} · آخرین همگام‌سازی ${time}` : `${accountEmail} · Last synced ${time}`;
    }
    return accountEmail ?? '';
  })();

  return (
    <div className="trip-sync-wrap" data-testid="journey-sync-bar">
      {(!compact || isSignedIn) && (
        <div className={`trip-sync-strip ${stripTone}`} role="status" aria-live="polite">
          <div className="trip-sync-icon">{renderIcon()}</div>
          <div className="trip-sync-copy">
            <strong>{title}</strong>
            {subtitle && <span>{subtitle}</span>}
          </div>
          <div className="trip-sync-actions">
            {isSignedIn && (syncPhase === 'error' || syncPhase === 'pending' || syncPhase === 'offline') && (
              <button
                type="button"
                className="trip-sync-action primary"
                onClick={onRetrySync}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{fa ? 'تلاش دوباره' : 'Retry'}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {conflictMergedNotice && (
        <div className="trip-sync-notice info" role="status">
          <span>
            {fa
              ? 'پیشرفت دو دستگاه به‌صورت هوشمند و بدون حذف امتیازها یا پاسخ‌ها ادغام شد.'
              : 'Progress from another device was merged without losing XP or answers.'}
          </span>
          <button
            type="button"
            className="trip-sync-dismiss"
            onClick={onDismissConflict}
            aria-label={fa ? 'بستن پیام' : 'Dismiss notice'}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {guestMigration && !compact && (
        <section className="trip-migration-card" aria-label={fa ? 'انتقال پیشرفت مهمان' : 'Migrate guest progress'}>
          <div className="trip-migration-head">
            <div className="trip-migration-badge">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2>
                {fa
                  ? 'پیشرفت ذخیره‌شده روی این مرورگر پیدا شد'
                  : 'Local guest progress found on this browser'}
              </h2>
              <p>
                {fa
                  ? `آیا می‌خواهی ${num(guestMigration.recordCount)} پاسخ و ${num(guestMigration.xp)} امتیاز مهمان را همراه دفترچهٔ اشتباهات و تاریخچهٔ آزمون به حساب ${accountEmail ?? ''} منتقل کنی؟ بدون تأیید تو هیچ داده‌ای ارسال نمی‌شود.`
                  : `Move ${guestMigration.recordCount} recorded answers and ${guestMigration.xp} XP, including the notebook and exam history, into ${accountEmail ?? 'your account'}? Nothing is uploaded without your approval.`}
              </p>
              {guestMigration.doneSummary && (
                <small>{guestMigration.doneSummary}</small>
              )}
            </div>
          </div>

          {guestMigration.error && (
            <div className="trip-migration-error" role="alert">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{guestMigration.error}</span>
            </div>
          )}

          {!guestMigration.doneSummary && (
            <div className="trip-migration-actions">
              <button
                type="button"
                className="trip-primary"
                disabled={guestMigration.busy}
                onClick={guestMigration.onConfirm}
              >
                {guestMigration.busy
                  ? fa
                    ? 'در حال انتقال…'
                    : 'Migrating…'
                  : fa
                    ? 'انتقال به حساب'
                    : 'Move to account'}
              </button>
              <button
                type="button"
                className="trip-text"
                disabled={guestMigration.busy}
                onClick={guestMigration.onDismiss}
              >
                {fa ? 'فعلاً نه' : 'Not now'}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
