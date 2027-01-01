import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  ArrowUpLeft,
  Bell,
  Check,
  CheckCheck,
  RefreshCw,
  Search,
  Settings2,
  Trash2,
} from 'lucide-react';
import {
  filterAndSortNotifications,
  formatRelativeNotificationTime,
  type NotificationCategory,
  type NotificationStatusFilter,
} from '../../lib/notifications/notification_engine';
import {
  getNotificationCategoryIcon,
  getNotificationCategoryLabel,
} from '../notifications/NotificationBellMenu';
import { useNotificationCenter } from '../notifications/NotificationCenterContext';

export interface StudyDeskNotificationsPanelProps {
  isFa: boolean;
  isSepia: boolean;
  isSignedIn: boolean;
  onOpenSettings: () => void;
}

const CATEGORIES: ReadonlyArray<'all' | NotificationCategory> = [
  'all',
  'announcement',
  'academic',
  'exam',
  'security',
  'system',
];

export const StudyDeskNotificationsPanel: React.FC<StudyDeskNotificationsPanelProps> = ({
  isFa,
  isSepia,
  isSignedIn,
  onOpenSettings,
}) => {
  const {
    items,
    stats,
    loading,
    refresh,
    markRead,
    setArchived,
    deleteItem,
    markAllRead,
    clearRead,
    navigateToAction,
  } = useNotificationCenter();

  const [statusFilter, setStatusFilter] = useState<NotificationStatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | NotificationCategory>('all');
  const [search, setSearch] = useState('');
  const [confirmClearRead, setConfirmClearRead] = useState(false);

  const fmtNum = (n: number) => n.toLocaleString(isFa ? 'fa-IR' : 'en-US');

  const filtered = useMemo(
    () =>
      filterAndSortNotifications(items, {
        category: categoryFilter,
        status: statusFilter,
        search,
      }),
    [items, categoryFilter, statusFilter, search]
  );

  const surfaceClass = isSepia
    ? 'bg-[#fffcf5] border-[#e2d3b5] text-[#2c2216]'
    : 'bg-white dark:bg-[#0f172a] border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100';
  const mutedClass = isSepia ? 'text-[#6c593e]' : 'text-slate-500 dark:text-slate-400';
  const inputClass = isSepia
    ? 'bg-[#fbf6ea] border-[#dccaa9] text-[#2c2216] placeholder:text-[#8b7556]'
    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400';

  const hasReadOrArchived = useMemo(
    () => items.some((x) => Boolean(x.readAt) || Boolean(x.archivedAt)),
    [items]
  );

  return (
    <div data-testid="study-desk-notifications-panel" className="space-y-5">
      {/* Unified 4-Cell KPI Summary Strip */}
      <div
        className={`rounded-2xl border grid grid-cols-2 md:grid-cols-4 overflow-hidden ${surfaceClass}`}
      >
        <div className="p-4 space-y-1 border-b md:border-b-0 border-current/10">
          <div className={`text-xs font-medium ${mutedClass}`}>
            {isFa ? 'خوانده‌نشده' : 'Unread'}
          </div>
          <div
            data-testid="notif-kpi-unread"
            className="text-xl font-extrabold tabular-nums text-[#0066D6] dark:text-[#7CC4FF]"
          >
            {fmtNum(stats.unreadCount)}
          </div>
          <div className={`text-[11px] tabular-nums ${mutedClass}`}>
            {isFa
              ? `از ${fmtNum(stats.totalInbox)} اعلان صندوق`
              : `of ${fmtNum(stats.totalInbox)} inbox`}
          </div>
        </div>

        <div className="p-4 space-y-1 border-b md:border-b-0 border-s border-current/10">
          <div className={`text-xs font-medium ${mutedClass}`}>
            {isFa ? 'اطلاعیه‌های دانشگاه' : 'Announcements'}
          </div>
          <div className="text-xl font-extrabold tabular-nums">
            {fmtNum(stats.announcementsUnread)}
          </div>
          <div className={`text-[11px] ${mutedClass}`}>
            {isFa ? 'اطلاعیه‌های جدید مدیریت' : 'New university notices'}
          </div>
        </div>

        <div className="p-4 space-y-1 md:border-s border-current/10">
          <div className={`text-xs font-medium ${mutedClass}`}>
            {isFa ? 'تحصیلی، آزمون و مسیر' : 'Study & Exams'}
          </div>
          <div className="text-xl font-extrabold tabular-nums">
            {fmtNum(stats.academicAndExamUnread)}
          </div>
          <div className={`text-[11px] ${mutedClass}`}>
            {isFa ? 'درس‌ها، مرور، آزمایشگاه و پادکست' : 'Lessons, exams, labs & audio'}
          </div>
        </div>

        <div className="p-4 space-y-1 border-s border-current/10">
          <div className={`text-xs font-medium ${mutedClass}`}>
            {isFa ? 'فوری و امنیتی' : 'Urgent & Security'}
          </div>
          <div
            className={`text-xl font-extrabold tabular-nums ${
              stats.urgentUnread > 0 ? 'text-rose-600 dark:text-rose-400' : ''
            }`}
          >
            {fmtNum(stats.urgentUnread)}
          </div>
          <div className={`text-[11px] tabular-nums ${mutedClass}`}>
            {isFa
              ? `${fmtNum(stats.archivedCount)} مورد بایگانی‌شده`
              : `${fmtNum(stats.archivedCount)} archived`}
          </div>
        </div>
      </div>

      {/* Main Inbox Container */}
      <div className={`rounded-2xl border overflow-hidden ${surfaceClass}`}>
        {/* Top Controls Row */}
        <div className="p-4 space-y-3 border-b border-current/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Status Segmented Tabs */}
            <div className="grid grid-cols-3 w-full sm:w-auto gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80">
              {(
                [
                  { id: 'all', fa: 'ورودی', en: 'Inbox', count: stats.totalInbox },
                  { id: 'unread', fa: 'خوانده‌نشده', en: 'Unread', count: stats.unreadCount },
                  { id: 'archived', fa: 'بایگانی', en: 'Archived', count: stats.archivedCount },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`notif-status-${tab.id}`}
                    onClick={() => setStatusFilter(tab.id)}
                    aria-pressed={active}
                    className={`min-w-0 px-1 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      active
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isFa ? tab.fa : tab.en} ({fmtNum(tab.count)})
                  </button>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {stats.unreadCount > 0 && (
                <button
                  type="button"
                  data-testid="notif-mark-all-read-btn"
                  onClick={() =>
                    void markAllRead(categoryFilter === 'all' ? undefined : categoryFilter)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-current/15 hover:bg-current/5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                  {isFa ? 'خوانده شدن همه' : 'Mark all read'}
                </button>
              )}

              {hasReadOrArchived &&
                (confirmClearRead ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="notif-confirm-clear-read-btn"
                      onClick={() => {
                        setConfirmClearRead(false);
                        void clearRead();
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isFa ? 'تأیید پاک‌سازی' : 'Confirm clear'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearRead(false)}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-medium border border-current/15 hover:bg-current/5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isFa ? 'انصراف' : 'Cancel'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid="notif-clear-read-btn"
                    onClick={() => setConfirmClearRead(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-current/15 hover:bg-current/5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {isFa ? 'پاک‌سازی خوانده‌شده‌ها' : 'Clear read'}
                  </button>
                ))}

              {isSignedIn && (
                <button
                  type="button"
                  onClick={() => void refresh()}
                  disabled={loading}
                  aria-label={isFa ? 'به‌روزرسانی اعلان‌ها' : 'Refresh notifications'}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-current/15 hover:bg-current/5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  {isFa ? 'به‌روزرسانی' : 'Refresh'}
                </button>
              )}

              <button
                type="button"
                data-testid="notif-open-settings-btn"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-current/15 hover:bg-current/5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Settings2 className="w-3.5 h-3.5" aria-hidden="true" />
                {isFa ? 'تنظیمات اعلان' : 'Preferences'}
              </button>
            </div>
          </div>

          {/* Search + Category Filter Row */}
          <div className="flex flex-col md:flex-row md:items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none ${mutedClass}`}
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-testid="notif-search-input"
                aria-label={isFa ? 'جست‌وجوی اعلان‌ها' : 'Search notifications'}
                placeholder={
                  isFa
                    ? 'جست‌وجو در عنوان و متن اعلان‌ها (درس، آزمون، امنیت...)'
                    : 'Search notification title or message...'
                }
                className={`w-full ps-9 pe-3 py-2 min-h-11 rounded-xl border text-xs outline-none focus:ring-2 focus:ring-[#0066D6]/30 ${inputClass}`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 pb-0.5">
              {CATEGORIES.map((cat) => {
                const active = categoryFilter === cat;
                const label =
                  cat === 'all'
                    ? isFa
                      ? 'همهٔ بخش‌ها'
                      : 'All'
                    : getNotificationCategoryLabel(cat, isFa);
                return (
                  <button
                    key={cat}
                    type="button"
                    data-testid={`notif-cat-${cat}`}
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0066D6] text-white'
                        : 'border border-current/12 hover:bg-current/5'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Notifications List */}
        {loading && items.length === 0 ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((k) => (
              <div
                key={k}
                className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800/70 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-12 text-center space-y-2">
            <Bell className={`w-8 h-8 mx-auto opacity-35 ${mutedClass}`} aria-hidden="true" />
            <div className="text-sm font-bold">
              {search.trim()
                ? isFa
                  ? 'هیچ اعلانی با این عبارت پیدا نشد'
                  : 'No notifications match your search'
                : statusFilter === 'unread'
                  ? isFa
                    ? 'همهٔ اعلان‌ها خوانده شده‌اند'
                    : 'You have no unread notifications'
                  : statusFilter === 'archived'
                    ? isFa
                      ? 'بایگانی اعلان‌ها خالی است'
                      : 'No archived notifications'
                    : isFa
                      ? 'هنوز اعلانی ثبت نشده است'
                      : 'No notifications yet'}
            </div>
            <p className={`text-xs max-w-md mx-auto text-center ${mutedClass}`}>
              {isFa
                ? 'با مطالعهٔ درس‌ها، ثبت آزمون‌ها، فعالیت در مسیر یادگیری، ذخیرهٔ پروژه‌های آزمایشگاه یا ارسال اطلاعیه از مدیریت، اعلان‌های شما اینجا ظاهر می‌شوند.'
                : 'Completing lessons, taking exams, saving engineering lab projects, or receiving university announcements will populate this inbox.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-current/10" data-testid="notif-list">
            {filtered.map((item) => {
              const isUnread = !item.readAt;
              const title = isFa ? item.titleFa : item.titleEn || item.titleFa;
              const body = isFa ? item.bodyFa : item.bodyEn || item.bodyFa;
              const actionLabel = isFa
                ? item.actionLabelFa || 'مشاهده'
                : item.actionLabelEn || item.actionLabelFa || 'Open';

              return (
                <article
                  key={item.id}
                  data-testid={`notif-row-${item.id}`}
                  className={`p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors ${
                    isUnread
                      ? isSepia
                        ? 'bg-[#f6ebd4]/70'
                        : 'bg-[#0066D6]/[0.035] dark:bg-[#3898FF]/[0.07]'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="mt-1">{getNotificationCategoryIcon(item.category)}</div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-sm leading-snug ${
                            isUnread ? 'font-extrabold' : 'font-semibold opacity-90'
                          }`}
                        >
                          {title}
                        </h3>
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#0066D6] dark:bg-[#7CC4FF] shrink-0"
                            aria-label={isFa ? 'خوانده‌نشده' : 'Unread'}
                          />
                        )}
                      </div>

                      <p className={`text-xs leading-relaxed text-start ${mutedClass}`}>{body}</p>

                      <div
                        className={`flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums pt-0.5 ${mutedClass}`}
                      >
                        <span>{getNotificationCategoryLabel(item.category, isFa)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeNotificationTime(item.createdAt, isFa)}</span>
                        {item.priority === 'urgent' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-rose-600 dark:text-rose-400">
                              {isFa ? 'اولویت فوری' : 'Urgent'}
                            </span>
                          </>
                        )}
                        {item.priority === 'high' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-amber-600 dark:text-amber-400">
                              {isFa ? 'مهم' : 'High priority'}
                            </span>
                          </>
                        )}
                        {item.source === 'smart_local' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{isFa ? 'یادآور هوشمند دانشگاه' : 'Smart study reminder'}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0 sm:pt-0.5">
                    {item.actionRoute && (
                      <button
                        type="button"
                        data-testid={`notif-action-${item.id}`}
                        onClick={() => navigateToAction(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0066D6] text-white hover:bg-[#0052AD] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>{actionLabel}</span>
                        <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid={`notif-toggle-read-${item.id}`}
                      onClick={() => void markRead(item, isUnread)}
                      title={
                        isUnread
                          ? isFa
                            ? 'علامت‌گذاری به‌عنوان خوانده‌شده'
                            : 'Mark as read'
                          : isFa
                            ? 'علامت‌گذاری به‌عنوان خوانده‌نشده'
                            : 'Mark as unread'
                      }
                      aria-label={
                        isUnread
                          ? isFa
                            ? 'خوانده شد'
                            : 'Mark as read'
                          : isFa
                            ? 'خوانده‌نشده'
                            : 'Mark as unread'
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border border-current/15 hover:bg-current/5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {isUnread ? (isFa ? 'خوانده شد' : 'Read') : isFa ? 'خوانده‌نشده' : 'Unread'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid={`notif-archive-${item.id}`}
                      onClick={() => void setArchived(item, !item.archivedAt)}
                      title={
                        item.archivedAt
                          ? isFa
                            ? 'بازگردانی به صندوق'
                            : 'Restore to inbox'
                          : isFa
                            ? 'بایگانی'
                            : 'Archive'
                      }
                      aria-label={
                        item.archivedAt
                          ? isFa
                            ? 'بازگردانی به صندوق'
                            : 'Restore to inbox'
                          : isFa
                            ? 'بایگانی'
                            : 'Archive'
                      }
                      className="p-2 rounded-xl border border-current/15 hover:bg-current/5 transition-colors cursor-pointer"
                    >
                      {item.archivedAt ? (
                        <ArchiveRestore className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid={`notif-delete-${item.id}`}
                      onClick={() => void deleteItem(item)}
                      title={isFa ? 'حذف اعلان' : 'Delete notification'}
                      aria-label={isFa ? 'حذف اعلان' : 'Delete notification'}
                      className="p-2 rounded-xl border border-current/15 hover:border-rose-500/40 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
