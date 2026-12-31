import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCheck,
  ClipboardCheck,
  Megaphone,
  Settings2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  filterAndSortNotifications,
  formatRelativeNotificationTime,
  type NotificationCategory,
  type UniversityNotificationItem,
} from '../../lib/notifications/notification_engine';
import { UniversityGlassButton } from '../university-glass';
import { useOptionalNotificationCenter } from './NotificationCenterContext';

export interface NotificationBellMenuProps {
  uiLang: 'fa' | 'en';
  onOpenCenter?: () => void;
}

export function getNotificationCategoryLabel(
  category: NotificationCategory,
  isFa: boolean
): string {
  switch (category) {
    case 'announcement':
      return isFa ? 'اطلاعیهٔ دانشگاه' : 'Announcement';
    case 'academic':
      return isFa ? 'تحصیلی و مسیر' : 'Academic';
    case 'exam':
      return isFa ? 'آزمون و مرور' : 'Exam & Review';
    case 'security':
      return isFa ? 'امنیت حساب' : 'Security';
    case 'system':
      return isFa ? 'سامانه' : 'System';
  }
}

export function getNotificationCategoryIcon(category: NotificationCategory): React.ReactNode {
  switch (category) {
    case 'announcement':
      return <Megaphone className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF] shrink-0" aria-hidden="true" />;
    case 'academic':
      return <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />;
    case 'exam':
      return <ClipboardCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />;
    case 'security':
      return <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" aria-hidden="true" />;
    case 'system':
      return <Sparkles className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />;
  }
}

export const NotificationBellMenu: React.FC<NotificationBellMenuProps> = ({
  uiLang,
  onOpenCenter,
}) => {
  const ctx = useOptionalNotificationCenter();
  const isFa = uiLang === 'fa';
  const [open, setOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const previewItems = useMemo(() => {
    if (!ctx) return [];
    return filterAndSortNotifications(ctx.items, {
      category: 'all',
      status: filterMode,
      search: '',
    }).slice(0, 8);
  }, [ctx, filterMode]);

  if (!ctx) return null;

  const unread = ctx.stats.unreadCount;
  const unreadBadgeText =
    unread > 99
      ? isFa
        ? '+۹۹'
        : '99+'
      : unread.toLocaleString(isFa ? 'fa-IR' : 'en-US');

  const handleItemClick = (item: UniversityNotificationItem) => {
    setOpen(false);
    if (item.actionRoute) {
      ctx.navigateToAction(item);
    } else if (!item.readAt) {
      void ctx.markRead(item, true);
    }
  };

  const handleOpenAll = () => {
    setOpen(false);
    if (onOpenCenter) {
      onOpenCenter();
    } else {
      ctx.openNotificationCenter();
    }
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <div className="relative">
        <UniversityGlassButton
          size="md"
          material="clear"
          cssOnly
          tint={unread > 0 ? 0.45 : 0.35}
          onClick={() => setOpen((v) => !v)}
          data-testid="header-notifications-btn"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={
            unread > 0
              ? isFa
                ? `اعلان‌ها (${unreadBadgeText} خوانده‌نشده)`
                : `Notifications (${unread} unread)`
              : isFa
                ? 'مرکز اعلان‌ها'
                : 'Notifications'
          }
          title={isFa ? 'مرکز اعلان‌های دانشگاه' : 'University Notifications'}
          className="w-11 min-h-[44px] !px-0"
        >
          <Bell
            className={`w-4 h-4 ${
              open || unread > 0
                ? 'text-[#0066D6] dark:text-[#7CC4FF]'
                : 'text-[#173B59] dark:text-[#7CC4FF]'
            }`}
          />
        </UniversityGlassButton>

        {unread > 0 && (
          <span
            data-testid="header-notifications-badge"
            aria-hidden="true"
            className="pointer-events-none absolute -top-0.5 -end-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0066D6] dark:bg-[#3898FF] text-white text-[10px] font-bold leading-[18px] text-center tabular-nums ring-2 ring-white dark:ring-[#0b1220]"
          >
            {unreadBadgeText}
          </span>
        )}
      </div>

      {open && (
        <div
          role="dialog"
          data-testid="header-notifications-popover"
          aria-label={isFa ? 'فهرست اعلان‌های دانشگاه' : 'University notifications list'}
          className="fixed sm:absolute top-[66px] sm:top-[calc(100%+10px)] end-3 sm:end-0 z-50 w-[min(390px,calc(100vw-24px))] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-extrabold truncate">
                {isFa ? 'اعلان‌های دانشگاه عمران' : 'University Notifications'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {unread > 0
                  ? isFa
                    ? `${unread.toLocaleString('fa-IR')} اعلان خوانده‌نشده`
                    : `${unread} unread notification${unread === 1 ? '' : 's'}`
                  : isFa
                    ? 'همهٔ اعلان‌ها خوانده شده‌اند'
                    : 'All caught up'}
              </div>
            </div>
            {unread > 0 && (
              <button
                type="button"
                data-testid="popover-mark-all-read"
                onClick={() => void ctx.markAllRead()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066D6] dark:text-[#7CC4FF] hover:underline whitespace-nowrap shrink-0 cursor-pointer py-1 px-2 rounded-lg"
              >
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                {isFa ? 'خوانده شدن همه' : 'Mark all read'}
              </button>
            )}
          </div>

          {/* Segmented filter */}
          <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isFa ? 'همه' : 'All'}
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('unread')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                  filterMode === 'unread'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isFa
                  ? `خوانده‌نشده (${unread.toLocaleString('fa-IR')})`
                  : `Unread (${unread})`}
              </button>
            </div>

            <button
              type="button"
              onClick={handleOpenAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0066D6] dark:hover:text-[#7CC4FF] transition-colors cursor-pointer"
              aria-label={isFa ? 'تنظیمات و مرکز اعلان‌ها' : 'Notification center & settings'}
            >
              <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isFa ? 'مدیریت' : 'Manage'}</span>
            </button>
          </div>

          {/* Items list */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {previewItems.length === 0 ? (
              <div className="px-5 py-10 text-center space-y-1.5">
                <Bell className="w-7 h-7 mx-auto text-slate-300 dark:text-slate-600" aria-hidden="true" />
                <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {filterMode === 'unread'
                    ? isFa
                      ? 'اعلان خوانده‌نشده‌ای ندارید'
                      : 'No unread notifications'
                    : isFa
                      ? 'اعلانی در صندوق شما نیست'
                      : 'Your inbox is empty'}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                  {isFa
                    ? 'اطلاعیه‌های دانشگاه، پیشرفت درس‌ها، آزمون‌ها و هشدارهای امنیتی اینجا نمایش داده می‌شوند.'
                    : 'University announcements, study milestones, exam results, and security notices appear here.'}
                </p>
              </div>
            ) : (
              previewItems.map((item) => {
                const isUnread = !item.readAt;
                const title = isFa ? item.titleFa : item.titleEn || item.titleFa;
                const body = isFa ? item.bodyFa : item.bodyEn || item.bodyFa;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`popover-notif-${item.id}`}
                    onClick={() => handleItemClick(item)}
                    className={`w-full text-start px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                      isUnread
                        ? 'bg-[#0066D6]/[0.04] dark:bg-[#3898FF]/[0.08] hover:bg-[#0066D6]/[0.08] dark:hover:bg-[#3898FF]/[0.14]'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="mt-0.5">{getNotificationCategoryIcon(item.category)}</div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-xs leading-snug line-clamp-1 ${
                            isUnread
                              ? 'font-bold text-slate-900 dark:text-white'
                              : 'font-semibold text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {title}
                        </span>
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#0066D6] dark:bg-[#7CC4FF] shrink-0 mt-1"
                            aria-label={isFa ? 'خوانده‌نشده' : 'Unread'}
                          />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 text-start leading-relaxed">
                        {body}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        <span>{getNotificationCategoryLabel(item.category, isFa)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeNotificationTime(item.createdAt, isFa)}</span>
                        {item.priority === 'urgent' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-rose-600 dark:text-rose-400">
                              {isFa ? 'فوری' : 'Urgent'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60">
            <button
              type="button"
              data-testid="popover-open-center-btn"
              onClick={handleOpenAll}
              className="w-full py-2 px-3 rounded-xl text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF] hover:bg-[#0066D6]/10 dark:hover:bg-[#3898FF]/15 transition-colors cursor-pointer text-center"
            >
              {isFa ? 'مشاهدهٔ کامل مرکز اعلان‌ها و فیلترها' : 'Open Full Notification Center'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
