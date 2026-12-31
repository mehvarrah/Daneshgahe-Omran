import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Ban,
  CheckCircle2,
  Download,
  Edit3,
  KeyRound,
  LogOut,
  Megaphone,
  RefreshCw,
  Search,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { getHomeFacultyLiteById } from '../../data/home_catalog_lite';
import { formatAdminUsersCsv } from '../../lib/dashboard/dashboard_analytics';
import {
  apiAdminBroadcastNotification,
  apiAdminListBroadcasts,
  apiBootstrapAdmin,
  apiGetAdminOverview,
  apiListAdminAuditLogs,
  apiListAdminUsers,
  apiRevokeAdminUserSessions,
  apiUpdateAdminUser,
  localizeApiFailureMessage,
  type AdminAuditLogEntryDto,
  type AdminBroadcastBatchDto,
  type AdminOverviewDto,
  type AdminStatusDto,
  type AdminUserRowDto,
  type NotificationCategoryDto,
  type NotificationPriorityDto,
} from '../../platform/storage/account_api';

export interface StudyDeskAdminPanelProps {
  langMode: LangMode;
  isSepia: boolean;
  surfaceCardClass: string;
  mutedTextClass: string;
  currentUserId: string | null;
  currentUserEmail: string | null;
  adminStatus: AdminStatusDto | null;
  onAdminPromoted: () => Promise<void>;
}

type AdminSubTab = 'overview' | 'users' | 'broadcast' | 'audit';

const BROADCAST_ROUTE_PRESETS: ReadonlyArray<{
  route: string;
  labelFa: string;
  labelEn: string;
  defaultActionFa: string;
  defaultActionEn: string;
}> = [
  { route: '', labelFa: 'بدون لینک دکمه', labelEn: 'No destination link', defaultActionFa: '', defaultActionEn: '' },
  { route: '#/journey', labelFa: 'مسیر یادگیری', labelEn: 'Learning Journey', defaultActionFa: 'ورود به مسیر یادگیری', defaultActionEn: 'Open Learning Journey' },
  { route: '#/faculties', labelFa: 'دانشکده‌ها و درس‌ها', labelEn: 'Faculties & Courses', defaultActionFa: 'مشاهدهٔ دانشکده‌ها', defaultActionEn: 'Browse Faculties' },
  { route: '#/calculators', labelFa: 'آزمایشگاه‌ها و ابزارهای مهندسی', labelEn: 'Labs & Calculators', defaultActionFa: 'ورود به آزمایشگاه‌ها', defaultActionEn: 'Open Labs' },
  { route: '#/podcasts', labelFa: 'پادکست‌های عمران', labelEn: 'Civil Podcasts', defaultActionFa: 'شنیدن پادکست‌ها', defaultActionEn: 'Open Podcasts' },
  { route: '#/dashboard', labelFa: 'میز مطالعه و داشبورد', labelEn: 'Study Desk Dashboard', defaultActionFa: 'بازکردن میز مطالعه', defaultActionEn: 'Open Study Desk' },
  { route: '#/saved', labelFa: 'پشتیبان‌گیری و فایل‌ها', labelEn: 'Backups & Saved Items', defaultActionFa: 'بخش پشتیبان‌گیری', defaultActionEn: 'Open Backups' },
];

export const StudyDeskAdminPanel: React.FC<StudyDeskAdminPanelProps> = ({
  langMode,
  isSepia,
  surfaceCardClass,
  mutedTextClass,
  currentUserId,
  currentUserEmail,
  adminStatus,
  onAdminPromoted,
}) => {
  const isFa = langMode !== 'en';
  const locale = isFa ? 'fa-IR' : 'en-US';
  const fmtNum = (n: number) => n.toLocaleString(locale);

  const [subTab, setSubTab] = useState<AdminSubTab>('overview');
  const [bootstrapPassword, setBootstrapPassword] = useState('');
  const [bootstrapSubmitting, setBootstrapSubmitting] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);

  const [overview, setOverview] = useState<AdminOverviewDto | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(false);

  const [users, setUsers] = useState<AdminUserRowDto[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersLoading, setUsersLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'admin'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'xp' | 'lessons' | 'email'>('newest');
  const [pageOffset, setPageOffset] = useState(0);
  const pageLimit = 25;

  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntryDto[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditOutcome, setAuditOutcome] = useState<'all' | 'ok' | 'denied' | 'error'>('all');
  const [auditSearch, setAuditSearch] = useState('');

  // Broadcast composer & history state
  const [broadcasts, setBroadcasts] = useState<AdminBroadcastBatchDto[]>([]);
  const [broadcastsLoading, setBroadcastsLoading] = useState(false);
  const [broadcastSending, setBroadcastSending] = useState(false);
  const [broadcastAudience, setBroadcastAudience] = useState<'all' | 'students' | 'admins' | 'user'>('all');
  const [broadcastTargetUserId, setBroadcastTargetUserId] = useState('');
  const [broadcastCategory, setBroadcastCategory] = useState<NotificationCategoryDto>('announcement');
  const [broadcastPriority, setBroadcastPriority] = useState<NotificationPriorityDto>('normal');
  const [broadcastTitleFa, setBroadcastTitleFa] = useState('');
  const [broadcastBodyFa, setBroadcastBodyFa] = useState('');
  const [broadcastTitleEn, setBroadcastTitleEn] = useState('');
  const [broadcastBodyEn, setBroadcastBodyEn] = useState('');
  const [broadcastActionRoute, setBroadcastActionRoute] = useState('');
  const [broadcastActionLabelFa, setBroadcastActionLabelFa] = useState('');
  const [recipientUsers, setRecipientUsers] = useState<AdminUserRowDto[]>([]);

  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [confirmSuspendUserId, setConfirmSuspendUserId] = useState<string | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingDisplayName, setEditingDisplayName] = useState('');
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);

  const [actionNotice, setActionNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null
  );

  const inputClass = isSepia
    ? 'border-[#CBB896] bg-[#FFFDF7] text-[#2C2217]'
    : 'border-[#173B59]/20 dark:border-white/20 bg-white dark:bg-[#0B1722] text-[#0F273B] dark:text-white';
  const subtleBtnClass = isSepia
    ? 'border-[#CBB896] hover:bg-[#EFE6D2] text-[#2C2217]'
    : 'border-[#173B59]/16 dark:border-white/16 hover:bg-current/5 text-current';

  const formatDateTime = (iso: string | null) => {
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const formatShortDay = (day: string) => {
    try {
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(`${day}T12:00:00.000Z`));
    } catch {
      return day.slice(5);
    }
  };

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    const res = await apiGetAdminOverview();
    setOverviewLoading(false);
    if (res.ok) {
      setOverview(res.data);
    } else {
      setActionNotice({
        kind: 'error',
        text: localizeApiFailureMessage(res, isFa ? 'fa' : 'en'),
      });
    }
  }, [isFa]);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    const res = await apiListAdminUsers({
      search: searchQuery.trim() || undefined,
      role: roleFilter,
      status: statusFilter,
      sort: sortBy,
      limit: pageLimit,
      offset: pageOffset,
    });
    setUsersLoading(false);
    if (res.ok) {
      setUsers(res.data.users);
      setUsersTotal(res.data.total);
    } else {
      setActionNotice({
        kind: 'error',
        text: localizeApiFailureMessage(res, isFa ? 'fa' : 'en'),
      });
    }
  }, [searchQuery, roleFilter, statusFilter, sortBy, pageOffset, isFa]);

  const loadAuditLogs = useCallback(async () => {
    setAuditLoading(true);
    const res = await apiListAdminAuditLogs({
      outcome: auditOutcome,
      search: auditSearch.trim() || undefined,
      limit: 80,
    });
    setAuditLoading(false);
    if (res.ok) {
      setAuditLogs(res.data.logs);
    }
  }, [auditOutcome, auditSearch]);

  const loadBroadcasts = useCallback(async () => {
    setBroadcastsLoading(true);
    const res = await apiAdminListBroadcasts(25);
    setBroadcastsLoading(false);
    if (res.ok) {
      setBroadcasts(res.data.broadcasts);
    }
  }, []);

  const loadRecipientOptions = useCallback(async () => {
    const res = await apiListAdminUsers({ limit: 100, offset: 0, status: 'active' });
    if (res.ok) {
      setRecipientUsers(res.data.users);
    }
  }, []);

  useEffect(() => {
    if (!adminStatus?.isAdmin) return;
    void loadOverview();
  }, [adminStatus?.isAdmin, loadOverview]);

  useEffect(() => {
    if (!adminStatus?.isAdmin || subTab !== 'users') return;
    const timer = window.setTimeout(() => {
      void loadUsers();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [adminStatus?.isAdmin, subTab, loadUsers]);

  useEffect(() => {
    if (!adminStatus?.isAdmin || subTab !== 'broadcast') return;
    void loadBroadcasts();
    void loadRecipientOptions();
  }, [adminStatus?.isAdmin, subTab, loadBroadcasts, loadRecipientOptions]);

  useEffect(() => {
    if (!adminStatus?.isAdmin || subTab !== 'audit') return;
    const timer = window.setTimeout(() => {
      void loadAuditLogs();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [adminStatus?.isAdmin, subTab, loadAuditLogs]);

  const handleBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const titleFa = broadcastTitleFa.trim();
    const bodyFa = broadcastBodyFa.trim();
    if (!titleFa || !bodyFa) return;
    if (broadcastAudience === 'user' && !broadcastTargetUserId) {
      setActionNotice({
        kind: 'error',
        text: isFa ? 'لطفاً کاربر مقصد را انتخاب کنید.' : 'Please choose a recipient user.',
      });
      return;
    }

    setBroadcastSending(true);
    setActionNotice(null);
    const preset = BROADCAST_ROUTE_PRESETS.find((p) => p.route === broadcastActionRoute);
    const res = await apiAdminBroadcastNotification({
      audience: broadcastAudience,
      targetUserId: broadcastAudience === 'user' ? broadcastTargetUserId : undefined,
      category: broadcastCategory,
      priority: broadcastPriority,
      titleFa,
      titleEn: broadcastTitleEn.trim() || undefined,
      bodyFa,
      bodyEn: broadcastBodyEn.trim() || undefined,
      actionRoute: broadcastActionRoute || null,
      actionLabelFa:
        broadcastActionRoute
          ? broadcastActionLabelFa.trim() || preset?.defaultActionFa || 'مشاهده'
          : null,
      actionLabelEn:
        broadcastActionRoute ? preset?.defaultActionEn || 'Open' : null,
    });
    setBroadcastSending(false);

    if (res.ok) {
      setBroadcastTitleFa('');
      setBroadcastBodyFa('');
      setBroadcastTitleEn('');
      setBroadcastBodyEn('');
      setBroadcastActionRoute('');
      setBroadcastActionLabelFa('');
      setActionNotice({
        kind: 'ok',
        text: isFa
          ? `اعلان با موفقیت برای ${fmtNum(res.data.recipientCount)} مخاطب ارسال شد.`
          : `Announcement sent to ${fmtNum(res.data.recipientCount)} recipient(s).`,
      });
      void loadBroadcasts();
    } else {
      setActionNotice({
        kind: 'error',
        text: localizeApiFailureMessage(res, isFa ? 'fa' : 'en'),
      });
    }
  };

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bootstrapPassword) return;
    setBootstrapSubmitting(true);
    setBootstrapError(null);
    const res = await apiBootstrapAdmin({ password: bootstrapPassword });
    setBootstrapSubmitting(false);
    if (res.ok) {
      setBootstrapPassword('');
      setActionNotice({
        kind: 'ok',
        text: isFa
          ? 'نقش مدیر کل دانشگاه برای حساب شما فعال شد و قفل راه‌اندازی اولیه بسته شد.'
          : 'University Admin role activated for your account and initial setup is now locked.',
      });
      await onAdminPromoted();
    } else {
      setBootstrapError(localizeApiFailureMessage(res, isFa ? 'fa' : 'en'));
    }
  };

  const handleUpdateUser = async (
    target: AdminUserRowDto,
    patch: {
      role?: 'student' | 'admin';
      status?: 'active' | 'suspended';
      displayName?: string;
      emailVerified?: boolean;
    },
    successFa: string,
    successEn: string
  ) => {
    setBusyUserId(target.id);
    setActionNotice(null);
    const res = await apiUpdateAdminUser(target.id, patch);
    setBusyUserId(null);
    setConfirmSuspendUserId(null);
    if (res.ok) {
      setEditingUserId(null);
      setUsers((prev) => prev.map((u) => (u.id === target.id ? res.data.user : u)));
      setActionNotice({
        kind: 'ok',
        text: isFa ? successFa : successEn,
      });
      void loadOverview();
    } else {
      setActionNotice({
        kind: 'error',
        text: localizeApiFailureMessage(res, isFa ? 'fa' : 'en'),
      });
    }
  };

  const handleRevokeSessions = async (target: AdminUserRowDto) => {
    setBusyUserId(target.id);
    setActionNotice(null);
    const res = await apiRevokeAdminUserSessions(target.id);
    setBusyUserId(null);
    if (res.ok) {
      setActionNotice({
        kind: 'ok',
        text: isFa
          ? `${fmtNum(res.data.revokedCount)} نشست فعال برای ${target.email} قطع شد.`
          : `Revoked ${fmtNum(res.data.revokedCount)} active session(s) for ${target.email}.`,
      });
      void loadUsers();
      void loadOverview();
    } else {
      setActionNotice({
        kind: 'error',
        text: localizeApiFailureMessage(res, isFa ? 'fa' : 'en'),
      });
    }
  };

  const handleExportCsv = async () => {
    const res = await apiListAdminUsers({
      search: searchQuery.trim() || undefined,
      role: roleFilter,
      status: statusFilter,
      sort: sortBy,
      limit: 200,
      offset: 0,
    });
    if (!res.ok) {
      setActionNotice({
        kind: 'error',
        text: localizeApiFailureMessage(res, isFa ? 'fa' : 'en'),
      });
      return;
    }
    const csvContent = formatAdminUsersCsv(
      res.data.users.map((u) => ({
        id: u.id,
        email: u.email,
        displayName: u.displayName,
        role: u.role,
        status: u.status,
        emailVerified: u.emailVerified,
        completedLessonsCount: u.completedLessonsCount,
        examAttemptsCount: u.examsCount,
        libraryItemsCount: u.bookmarksCount + u.notesCount,
        journeyXp: u.journeyXp,
        activeSessionsCount: u.activeSessionsCount,
        createdAt: u.createdAt,
        lastLoginAt: u.lastActiveAt,
      }))
    );
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `omran-users-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setActionNotice({
      kind: 'ok',
      text: isFa
        ? `فایل CSV امن با ${fmtNum(res.data.users.length)} کاربر دانلود شد.`
        : `Exported safe CSV for ${fmtNum(res.data.users.length)} user(s).`,
    });
  };

  const maxTrendVal = useMemo(() => {
    if (!overview) return 1;
    return Math.max(
      1,
      ...overview.dailyTrend14d.map((d) => Math.max(d.signups, d.exams))
    );
  }, [overview]);

  const maxFacultyLessons = useMemo(() => {
    if (!overview || overview.facultyBreakdown.length === 0) return 1;
    return Math.max(1, ...overview.facultyBreakdown.map((f) => f.completedLessons));
  }, [overview]);

  // STATE 1: First-run admin bootstrap available
  if (adminStatus && !adminStatus.isAdmin && adminStatus.bootstrapAvailable) {
    return (
      <div data-testid="study-desk-admin-panel" className="space-y-5">
        <section
          aria-labelledby="admin-bootstrap-heading"
          className={`rounded-2xl border p-6 sm:p-8 max-w-2xl space-y-5 ${surfaceCardClass}`}
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-[#0066D6] dark:text-[#7CC4FF] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 id="admin-bootstrap-heading" className="text-lg font-extrabold">
                {isFa ? 'راه‌اندازی مدیر کل دانشگاه (فقط یک بار)' : 'Initial University Admin Setup'}
              </h2>
              <p className={`text-sm text-start leading-relaxed ${mutedTextClass}`}>
                {adminStatus.bootstrapReason === 'allowlisted_email'
                  ? isFa
                    ? 'نشانی ایمیل شما در فهرست مدیران مجاز سرور قرار دارد. برای فعال‌سازی دسترسی پنل مدیریت، رمز عبور فعلی حساب خود را تأیید کنید.'
                    : 'Your email is allowlisted as an administrator. Confirm your current account password to activate the Admin Console.'
                  : isFa
                    ? 'هنوز هیچ مدیر فعالی برای این سامانه ثبت نشده است. با تأیید رمز عبور فعلی، حساب شما به‌عنوان مدیر کل دانشگاه ثبت می‌شود و این مسیر راه‌اندازی برای سایر کاربران به‌طور دائمی قفل خواهد شد.'
                    : 'No active administrator exists yet. Confirm your current password to claim the initial University Admin role; this one-time bootstrap locks permanently afterward.'}
              </p>
            </div>
          </div>

          {currentUserEmail && (
            <div className={`text-xs border-y border-current/10 py-3 ${mutedTextClass}`}>
              {isFa ? 'حساب انتخاب‌شده برای ارتقا: ' : 'Account to promote: '}
              <bdi dir="ltr" className="font-mono font-bold text-current">
                {currentUserEmail}
              </bdi>
            </div>
          )}

          {bootstrapError && (
            <div
              role="alert"
              data-testid="admin-bootstrap-error"
              className="rounded-xl border border-red-400/50 bg-red-50/80 dark:bg-red-950/35 px-4 py-2.5 text-xs font-semibold text-red-800 dark:text-red-200"
            >
              {bootstrapError}
            </div>
          )}

          <form
            data-testid="admin-bootstrap-form"
            onSubmit={(e) => void handleBootstrapSubmit(e)}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="admin-bootstrap-password-input"
                className={`block text-xs font-semibold ${mutedTextClass}`}
              >
                {isFa ? 'تأیید رمز عبور فعلی حساب' : 'Confirm current account password'}
              </label>
              <input
                id="admin-bootstrap-password-input"
                data-testid="admin-bootstrap-password"
                type="password"
                autoComplete="current-password"
                required
                value={bootstrapPassword}
                onChange={(e) => setBootstrapPassword(e.target.value)}
                className={`w-full max-w-md min-h-[44px] rounded-xl border px-3.5 text-base focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputClass}`}
              />
            </div>

            <button
              type="submit"
              data-testid="admin-bootstrap-submit"
              disabled={bootstrapSubmitting || !bootstrapPassword}
              className="min-h-[46px] px-5 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4" />
              <span>
                {bootstrapSubmitting
                  ? isFa
                    ? 'در حال تأیید و فعال‌سازی...'
                    : 'Activating...'
                  : isFa
                    ? 'فعال‌سازی پنل مدیریت دانشگاه'
                    : 'Activate Admin Console'}
              </span>
            </button>
          </form>
        </section>
      </div>
    );
  }

  // STATE 2: Non-admin (no bootstrap available)
  if (!adminStatus?.isAdmin) {
    return (
      <div
        data-testid="study-desk-admin-panel"
        className={`rounded-2xl border p-6 space-y-2 ${surfaceCardClass}`}
      >
        <div className="flex items-center gap-2 font-extrabold text-base">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <span>{isFa ? 'دسترسی محدود به مدیران دانشگاه' : 'Administrator Access Required'}</span>
        </div>
        <p className={`text-sm ${mutedTextClass}`}>
          {isFa
            ? 'حساب کاربری فعلی نقش دانشجو دارد. مدیریت کاربران و گزارش‌های امنیتی تنها برای مدیران تأییدشدهٔ سامانه در دسترس است.'
            : 'Your account currently holds the student role. User management and security audit logs are restricted to verified administrators.'}
        </p>
      </div>
    );
  }

  // STATE 3: Active Admin Console
  const inspectedTrend =
    overview && hoveredTrendIdx !== null
      ? overview.dailyTrend14d[hoveredTrendIdx]
      : overview?.dailyTrend14d[overview.dailyTrend14d.length - 1] ?? null;

  return (
    <div data-testid="study-desk-admin-panel" className="space-y-5">
      {/* Admin Console Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={isFa ? 'بخش‌های پنل مدیریت' : 'Admin Console sections'}
          className="inline-flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              ['overview', isFa ? 'نمای کلی و نمودارها' : 'Platform Overview', Activity],
              ['users', isFa ? 'مدیریت کاربران' : 'User Directory', Users],
              ['broadcast', isFa ? 'ارسال اعلان' : 'Broadcasts', Megaphone],
              ['audit', isFa ? 'گزارش امنیت و رویدادها' : 'Audit Logs', Shield],
            ] as const
          ).map(([id, label, Icon]) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`admin-subtab-${id}`}
                onClick={() => setSubTab(id)}
                className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0066D6] border-[#0066D6] text-white'
                    : subtleBtnClass
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="admin-export-csv"
            onClick={() => void handleExportCsv()}
            className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${subtleBtnClass}`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isFa ? 'خروجی CSV کاربران' : 'Export users CSV'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              void loadOverview();
              if (subTab === 'users') void loadUsers();
              if (subTab === 'broadcast') void loadBroadcasts();
              if (subTab === 'audit') void loadAuditLogs();
            }}
            className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${subtleBtnClass}`}
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${overviewLoading || usersLoading || broadcastsLoading || auditLoading ? 'animate-spin' : ''}`}
            />
            <span>{isFa ? 'به‌روزرسانی' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {actionNotice && (
        <div
          role={actionNotice.kind === 'error' ? 'alert' : 'status'}
          data-testid="admin-action-notice"
          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-3 ${
            actionNotice.kind === 'error'
              ? 'border-red-400/50 bg-red-50/80 dark:bg-red-950/35 text-red-800 dark:text-red-200'
              : isSepia
                ? 'border-emerald-800/35 bg-emerald-900/10 text-emerald-950'
                : 'border-emerald-500/40 bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionNotice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="underline cursor-pointer shrink-0"
          >
            {isFa ? 'بستن' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* SUB-TAB 1: PLATFORM OVERVIEW & CHARTS */}
      {subTab === 'overview' && (
        <div className="space-y-5">
          {overviewLoading && !overview ? (
            <div className={`rounded-2xl border p-6 text-sm ${surfaceCardClass} ${mutedTextClass}`}>
              {isFa ? 'در حال بارگذاری آمار کل دانشگاه...' : 'Loading platform analytics...'}
            </div>
          ) : overview ? (
            <>
              {/* 6-Metric Platform KPI Band */}
              <div
                className={`rounded-2xl border grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-current/10 ${surfaceCardClass}`}
              >
                <div className="p-4 space-y-1">
                  <div className={`text-xs ${mutedTextClass}`}>{isFa ? 'کل کاربران' : 'Total users'}</div>
                  <div data-testid="admin-kpi-total-users" className="text-xl font-extrabold tabular-nums">
                    {fmtNum(overview.totals.totalUsers)}
                  </div>
                  <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                    {isFa
                      ? `${fmtNum(overview.totals.activeUsers)} فعال · ${fmtNum(overview.totals.suspendedUsers)} مسدود`
                      : `${fmtNum(overview.totals.activeUsers)} active · ${fmtNum(overview.totals.suspendedUsers)} suspended`}
                  </div>
                </div>

                <div className="p-4 space-y-1">
                  <div className={`text-xs ${mutedTextClass}`}>{isFa ? 'مدیران و تأییدشده‌ها' : 'Admins & verified'}</div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {fmtNum(overview.totals.adminUsers)}
                  </div>
                  <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                    {isFa
                      ? `${fmtNum(overview.totals.verifiedUsers)} ایمیل تأییدشده`
                      : `${fmtNum(overview.totals.verifiedUsers)} verified emails`}
                  </div>
                </div>

                <div className="p-4 space-y-1">
                  <div className={`text-xs ${mutedTextClass}`}>{isFa ? 'نشست‌های فعال' : 'Active sessions'}</div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {fmtNum(overview.totals.activeSessions)}
                  </div>
                  <div className={`text-xs ${mutedTextClass}`}>
                    {isFa ? 'دستگاه‌های آنلاین' : 'Signed-in devices'}
                  </div>
                </div>

                <div className="p-4 space-y-1">
                  <div className={`text-xs ${mutedTextClass}`}>{isFa ? 'درس‌های تکمیل‌شده' : 'Lessons completed'}</div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {fmtNum(overview.totals.totalCompletedLessons)}
                  </div>
                  <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                    {isFa
                      ? `${fmtNum(overview.totals.totalLibraryItems)} مورد کتابخانه`
                      : `${fmtNum(overview.totals.totalLibraryItems)} library items`}
                  </div>
                </div>

                <div className="p-4 space-y-1">
                  <div className={`text-xs ${mutedTextClass}`}>{isFa ? 'آزمون‌های ثبت‌شده' : 'Exam attempts'}</div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {fmtNum(overview.totals.totalExamAttempts)}
                  </div>
                  <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                    {overview.totals.avgExamScorePct !== null
                      ? isFa
                        ? `میانگین نمره: ${fmtNum(overview.totals.avgExamScorePct)}٪`
                        : `Avg score: ${fmtNum(overview.totals.avgExamScorePct)}%`
                      : isFa
                        ? 'بدون نمره'
                        : 'No scores yet'}
                  </div>
                </div>

                <div className="p-4 space-y-1">
                  <div className={`text-xs ${mutedTextClass}`}>{isFa ? 'مجموع XP مسیر' : 'Total Journey XP'}</div>
                  <div className="text-xl font-extrabold tabular-nums">
                    {fmtNum(overview.totals.totalJourneyXp)}
                  </div>
                  <div className={`text-xs tabular-nums ${mutedTextClass}`}>
                    {isFa
                      ? `${fmtNum(overview.totals.totalSavedProjects)} پروژهٔ سازه`
                      : `${fmtNum(overview.totals.totalSavedProjects)} saved projects`}
                  </div>
                </div>
              </div>

              {/* Dual Charts Row: 14-Day Signups & Exams + Faculty Engagement */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <section
                  className={`lg:col-span-7 rounded-2xl border p-5 flex flex-col justify-between gap-4 ${surfaceCardClass}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-extrabold">
                        {isFa ? 'روند ۱۴ روزهٔ ثبت‌نام و آزمون‌ها' : '14-Day Registrations & Exams'}
                      </h3>
                      <p className={`text-xs text-start mt-0.5 ${mutedTextClass}`}>
                        {isFa
                          ? 'مقایسهٔ روزانهٔ کاربران جدید و آزمون‌های برگزارشده در کل دانشگاه'
                          : 'Daily platform signups alongside recorded exam attempts'}
                      </p>
                    </div>
                    {inspectedTrend && (
                      <div className={`text-xs tabular-nums text-end ${mutedTextClass}`}>
                        <div className="font-bold text-current">{formatShortDay(inspectedTrend.day)}</div>
                        <div>
                          {isFa
                            ? `${fmtNum(inspectedTrend.signups)} ثبت‌نام · ${fmtNum(inspectedTrend.exams)} آزمون`
                            : `${fmtNum(inspectedTrend.signups)} signups · ${fmtNum(inspectedTrend.exams)} exams`}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="w-full overflow-x-auto">
                    <svg
                      viewBox="0 0 600 196"
                      role="img"
                      aria-label={isFa ? 'نمودار ثبت‌نام و آزمون‌های ۱۴ روزه' : '14-day signups and exams chart'}
                      className="w-full min-w-[380px] h-48"
                    >
                      {[0, 0.5, 1].map((r) => {
                        const y = 160 - r * 130;
                        return (
                          <g key={r}>
                            <line
                              x1="34"
                              y1={y}
                              x2="588"
                              y2={y}
                              stroke="currentColor"
                              strokeOpacity="0.12"
                              strokeDasharray={r === 0 ? undefined : '3 4'}
                            />
                            <text
                              x="26"
                              y={y + 3.5}
                              textAnchor="end"
                              fontSize="9.5"
                              fill="currentColor"
                              opacity="0.55"
                            >
                              {fmtNum(Math.round(maxTrendVal * r))}
                            </text>
                          </g>
                        );
                      })}

                      {overview.dailyTrend14d.map((pt, idx) => {
                        const slotW = (588 - 40) / overview.dailyTrend14d.length;
                        const barW = Math.max(7, Math.min(13, (slotW - 8) / 2));
                        const xBase = 40 + idx * slotW + (slotW - barW * 2 - 2) / 2;
                        const hSignups = (pt.signups / maxTrendVal) * 130;
                        const hExams = (pt.exams / maxTrendVal) * 130;
                        const active = hoveredTrendIdx === idx;
                        return (
                          <g
                            key={pt.day}
                            onMouseEnter={() => setHoveredTrendIdx(idx)}
                            onMouseLeave={() => setHoveredTrendIdx(null)}
                            className="cursor-pointer"
                          >
                            <rect
                              x={40 + idx * slotW}
                              y={22}
                              width={slotW}
                              height={142}
                              fill="currentColor"
                              fillOpacity={active ? 0.05 : 0}
                              rx="4"
                            />
                            <rect
                              x={xBase}
                              y={pt.signups > 0 ? 160 - Math.max(4, hSignups) : 158}
                              width={barW}
                              height={pt.signups > 0 ? Math.max(4, hSignups) : 2}
                              rx="2"
                              fill="#0066D6"
                              fillOpacity={pt.signups > 0 ? 1 : 0.2}
                            />
                            <rect
                              x={xBase + barW + 2}
                              y={pt.exams > 0 ? 160 - Math.max(4, hExams) : 158}
                              width={barW}
                              height={pt.exams > 0 ? Math.max(4, hExams) : 2}
                              rx="2"
                              fill="#00977D"
                              fillOpacity={pt.exams > 0 ? 1 : 0.2}
                            />
                            {(idx % 2 === 0 || idx === overview.dailyTrend14d.length - 1) && (
                              <text
                                x={xBase + barW + 1}
                                y="182"
                                textAnchor="middle"
                                fontSize="9"
                                fill="currentColor"
                                opacity={active ? 0.95 : 0.58}
                              >
                                {formatShortDay(pt.day)}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className={`flex flex-wrap items-center gap-5 text-xs ${mutedTextClass}`}>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#0066D6]" aria-hidden="true" />
                      <span>{isFa ? 'ثبت‌نام کاربران جدید' : 'New registrations'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-[#00977D]" aria-hidden="true" />
                      <span>{isFa ? 'آزمون‌های ثبت‌شده' : 'Exam attempts'}</span>
                    </span>
                  </div>
                </section>

                {/* Role / Status Breakdown & Top Faculties */}
                <section className={`lg:col-span-5 rounded-2xl border p-5 space-y-5 ${surfaceCardClass}`}>
                  <div className="space-y-2.5">
                    <h3 className="text-base font-extrabold">
                      {isFa ? 'ترکیب وضعیت و نقش حساب‌ها' : 'Account Status & Roles'}
                    </h3>
                    {(() => {
                      const total = Math.max(1, overview.totals.totalUsers);
                      const activePct = Math.round((overview.statusDistribution.active / total) * 100);
                      const suspendedPct = Math.round(
                        (overview.statusDistribution.suspended / total) * 100
                      );
                      return (
                        <div className="space-y-2">
                          <div className="h-2.5 rounded-full bg-current/10 overflow-hidden flex">
                            <div
                              className="h-full bg-[#00977D]"
                              style={{ width: `${activePct}%` }}
                            />
                            <div
                              className="h-full bg-[#D96512]"
                              style={{ width: `${suspendedPct}%` }}
                            />
                          </div>
                          <div className={`flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums ${mutedTextClass}`}>
                            <span>
                              {isFa
                                ? `فعال: ${fmtNum(overview.statusDistribution.active)} · مسدود: ${fmtNum(overview.statusDistribution.suspended)}`
                                : `Active: ${fmtNum(overview.statusDistribution.active)} · Suspended: ${fmtNum(overview.statusDistribution.suspended)}`}
                            </span>
                            <span>
                              {isFa
                                ? `دانشجو: ${fmtNum(overview.roleDistribution.student)} · مدیر: ${fmtNum(overview.roleDistribution.admin)}`
                                : `Students: ${fmtNum(overview.roleDistribution.student)} · Admins: ${fmtNum(overview.roleDistribution.admin)}`}
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="space-y-2.5 border-t border-current/10 pt-4">
                    <h3 className="text-sm font-extrabold">
                      {isFa ? 'پرمخاطب‌ترین دانشکده‌ها' : 'Top Faculties by Completed Lessons'}
                    </h3>
                    {overview.facultyBreakdown.length === 0 ? (
                      <p className={`text-xs ${mutedTextClass}`}>
                        {isFa
                          ? 'هنوز هیچ درس تکمیل‌شده‌ای در دانشکده‌ها ثبت نشده است.'
                          : 'No completed faculty lessons recorded across users yet.'}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {overview.facultyBreakdown.slice(0, 6).map((item) => {
                          const fac = getHomeFacultyLiteById(item.facultyId);
                          const pct = Math.round((item.completedLessons / maxFacultyLessons) * 100);
                          return (
                            <div key={item.facultyId} className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-semibold truncate">
                                  {fac
                                    ? isFa
                                      ? fac.titleFa
                                      : fac.titleEn
                                    : item.facultyId}
                                </span>
                                <span className={`shrink-0 tabular-nums ${mutedTextClass}`}>
                                  {isFa
                                    ? `${fmtNum(item.completedLessons)} درس · ${fmtNum(item.activeLearners)} دانشجو`
                                    : `${fmtNum(item.completedLessons)} lessons · ${fmtNum(item.activeLearners)} learners`}
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-current/10 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#0066D6] dark:bg-[#3291FF]"
                                  style={{ width: `${Math.max(4, pct)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* SUB-TAB 2: USER DIRECTORY & MANAGEMENT */}
      {subTab === 'users' && (
        <section className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${surfaceCardClass}`}>
          {/* Filter & Search Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
            <div className="lg:col-span-5 relative">
              <Search
                className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none ${mutedTextClass}`}
              />
              <input
                type="search"
                data-testid="admin-users-search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPageOffset(0);
                }}
                placeholder={isFa ? 'جستجو با نام، ایمیل یا شناسه...' : 'Search by name, email, or ID...'}
                className={`w-full min-h-[42px] rounded-xl border ps-10 pe-3 text-sm focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputClass}`}
              />
            </div>

            <select
              aria-label={isFa ? 'فیلتر نقش' : 'Filter by role'}
              data-testid="admin-users-role-filter"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as 'all' | 'student' | 'admin');
                setPageOffset(0);
              }}
              className={`lg:col-span-2 min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
            >
              <option value="all">{isFa ? 'همهٔ نقش‌ها' : 'All roles'}</option>
              <option value="student">{isFa ? 'دانشجو' : 'Student'}</option>
              <option value="admin">{isFa ? 'مدیر' : 'Admin'}</option>
            </select>

            <select
              aria-label={isFa ? 'فیلتر وضعیت' : 'Filter by status'}
              data-testid="admin-users-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'active' | 'suspended');
                setPageOffset(0);
              }}
              className={`lg:col-span-2 min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
            >
              <option value="all">{isFa ? 'همهٔ وضعیت‌ها' : 'All statuses'}</option>
              <option value="active">{isFa ? 'فعال' : 'Active'}</option>
              <option value="suspended">{isFa ? 'مسدود' : 'Suspended'}</option>
            </select>

            <select
              aria-label={isFa ? 'مرتب‌سازی' : 'Sort users'}
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as 'newest' | 'oldest' | 'xp' | 'lessons' | 'email');
                setPageOffset(0);
              }}
              className={`lg:col-span-3 min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
            >
              <option value="newest">{isFa ? 'جدیدترین ثبت‌نام' : 'Newest signups'}</option>
              <option value="oldest">{isFa ? 'قدیمی‌ترین ثبت‌نام' : 'Oldest signups'}</option>
              <option value="lessons">{isFa ? 'بیشترین درس تکمیل‌شده' : 'Most lessons completed'}</option>
              <option value="xp">{isFa ? 'بیشترین XP مسیر یادگیری' : 'Highest Journey XP'}</option>
              <option value="email">{isFa ? 'حروف الفبای ایمیل' : 'Email A–Z'}</option>
            </select>
          </div>

          <div className={`text-xs flex items-center justify-between ${mutedTextClass}`}>
            <span className="tabular-nums">
              {isFa
                ? `نمایش ${fmtNum(users.length)} از ${fmtNum(usersTotal)} کاربر`
                : `Showing ${fmtNum(users.length)} of ${fmtNum(usersTotal)} user(s)`}
            </span>
          </div>

          {/* Users Table / Responsive Rows */}
          <div data-testid="admin-users-table" className="overflow-x-auto border-t border-current/10">
            {usersLoading && users.length === 0 ? (
              <p className={`py-8 text-center text-sm ${mutedTextClass}`}>
                {isFa ? 'در حال دریافت فهرست کاربران...' : 'Loading users...'}
              </p>
            ) : users.length === 0 ? (
              <p className={`py-8 text-center text-sm ${mutedTextClass}`}>
                {isFa ? 'کاربری با این فیلتر یافت نشد.' : 'No users match the selected filters.'}
              </p>
            ) : (
              <div className="divide-y divide-current/10">
                {users.map((u) => {
                  const isSelf = u.id === currentUserId;
                  const isBusy = busyUserId === u.id;
                  const isEditing = editingUserId === u.id;
                  const isConfirmingSuspend = confirmSuspendUserId === u.id;

                  return (
                    <div
                      key={u.id}
                      data-testid={`admin-user-row-${u.id}`}
                      data-user-email={u.email}
                      data-user-role={u.role}
                      data-user-status={u.status}
                      className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                    >
                      {/* User Identity & Metrics */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          {isEditing ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const trimmed = editingDisplayName.trim();
                                if (!trimmed) return;
                                void handleUpdateUser(
                                  u,
                                  { displayName: trimmed },
                                  'نام نمایشی کاربر به‌روزرسانی شد.',
                                  'User display name updated.'
                                );
                              }}
                              className="inline-flex items-center gap-1.5"
                            >
                              <input
                                type="text"
                                maxLength={80}
                                value={editingDisplayName}
                                onChange={(e) => setEditingDisplayName(e.target.value)}
                                className={`min-h-[34px] rounded-lg border px-2.5 text-sm ${inputClass}`}
                              />
                              <button
                                type="submit"
                                disabled={isBusy}
                                className="min-h-[34px] px-2.5 rounded-lg bg-[#0066D6] text-white text-xs font-bold cursor-pointer"
                              >
                                {isFa ? 'ذخیره' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingUserId(null)}
                                className={`min-h-[34px] px-2 rounded-lg border text-xs cursor-pointer ${subtleBtnClass}`}
                              >
                                {isFa ? 'انصراف' : 'Cancel'}
                              </button>
                            </form>
                          ) : (
                            <span className="text-sm font-extrabold truncate">{u.displayName}</span>
                          )}

                          <span className={`text-xs ${mutedTextClass}`} aria-hidden="true">
                            ·
                          </span>
                          <bdi dir="ltr" className={`font-mono text-xs ${mutedTextClass}`}>
                            {u.email}
                          </bdi>
                          {isSelf && (
                            <span className="text-xs font-bold text-[#0066D6] dark:text-[#7CC4FF]">
                              {isFa ? '· شما' : '· You'}
                            </span>
                          )}
                        </div>

                        <div
                          className={`text-xs flex flex-wrap items-center gap-x-2.5 gap-y-1 tabular-nums ${mutedTextClass}`}
                        >
                          <span
                            className={`font-bold ${
                              u.role === 'admin'
                                ? 'text-[#0066D6] dark:text-[#7CC4FF]'
                                : 'text-current'
                            }`}
                          >
                            {u.role === 'admin'
                              ? isFa
                                ? 'مدیر دانشگاه'
                                : 'Admin'
                              : isFa
                                ? 'دانشجو'
                                : 'Student'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-bold ${
                              u.status === 'suspended'
                                ? 'text-red-700 dark:text-red-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {u.status === 'suspended'
                              ? isFa
                                ? 'مسدود'
                                : 'Suspended'
                              : isFa
                                ? 'فعال'
                                : 'Active'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {u.emailVerified
                              ? isFa
                                ? 'ایمیل تأییدشده'
                                : 'Verified'
                              : isFa
                                ? 'تأییدنشده'
                                : 'Unverified'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {isFa
                              ? `${fmtNum(u.completedLessonsCount)} درس · ${fmtNum(u.examsCount)} آزمون · ${fmtNum(u.journeyXp)} XP`
                              : `${fmtNum(u.completedLessonsCount)} lessons · ${fmtNum(u.examsCount)} exams · ${fmtNum(u.journeyXp)} XP`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {isFa
                              ? `${fmtNum(u.activeSessionsCount)} نشست · آخرین فعالیت: ${formatDateTime(u.lastActiveAt)}`
                              : `${fmtNum(u.activeSessionsCount)} session(s) · Last active: ${formatDateTime(u.lastActiveAt)}`}
                          </span>
                        </div>
                      </div>

                      {/* Row Actions */}
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={isFa ? `ویرایش نام ${u.displayName}` : `Edit name for ${u.displayName}`}
                          onClick={() => {
                            setEditingUserId(u.id);
                            setEditingDisplayName(u.displayName);
                          }}
                          className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${subtleBtnClass}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isFa ? 'نام' : 'Rename'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          data-testid={`admin-toggle-verify-${u.id}`}
                          onClick={() =>
                            void handleUpdateUser(
                              u,
                              { emailVerified: !u.emailVerified },
                              u.emailVerified
                                ? 'تأیید ایمیل کاربر برداشته شد.'
                                : 'ایمیل کاربر به‌صورت دستی تأیید شد.',
                              u.emailVerified
                                ? 'Marked email as unverified.'
                                : 'Marked email as verified.'
                            )
                          }
                          className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${subtleBtnClass}`}
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>
                            {u.emailVerified
                              ? isFa
                                ? 'لغو تأیید'
                                : 'Unverify'
                              : isFa
                                ? 'تأیید ایمیل'
                                : 'Verify'}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy || isSelf}
                          data-testid={`admin-toggle-role-${u.id}`}
                          title={
                            isSelf
                              ? isFa
                                ? 'نمی‌توانید نقش حساب خودتان را تغییر دهید'
                                : 'You cannot demote your own admin account'
                              : undefined
                          }
                          onClick={() =>
                            void handleUpdateUser(
                              u,
                              { role: u.role === 'admin' ? 'student' : 'admin' },
                              u.role === 'admin'
                                ? `نقش ${u.email} به دانشجو تغییر یافت.`
                                : `${u.email} به مدیر دانشگاه ارتقا یافت.`,
                              u.role === 'admin'
                                ? `Changed ${u.email} to student.`
                                : `Promoted ${u.email} to admin.`
                            )
                          }
                          className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${subtleBtnClass}`}
                        >
                          <Shield className="w-3.5 h-3.5" />
                          <span>
                            {u.role === 'admin'
                              ? isFa
                                ? 'تنزل به دانشجو'
                                : 'Make student'
                              : isFa
                                ? 'ارتقا به مدیر'
                                : 'Make admin'}
                          </span>
                        </button>

                        {u.activeSessionsCount > 0 && (
                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            data-testid={`admin-revoke-sessions-${u.id}`}
                            onClick={() => void handleRevokeSessions(u)}
                            className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-45 ${subtleBtnClass}`}
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>{isFa ? 'قطع نشست‌ها' : 'Sign out'}</span>
                          </button>
                        )}

                        {u.status === 'suspended' ? (
                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            data-testid={`admin-reactivate-${u.id}`}
                            onClick={() =>
                              void handleUpdateUser(
                                u,
                                { status: 'active' },
                                `حساب ${u.email} مجدداً فعال شد.`,
                                `Reactivated ${u.email}.`
                              )
                            }
                            className="min-h-[36px] px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isFa ? 'فعال‌سازی مجدد' : 'Reactivate'}</span>
                          </button>
                        ) : isConfirmingSuspend ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              data-testid={`admin-confirm-suspend-${u.id}`}
                              onClick={() =>
                                void handleUpdateUser(
                                  u,
                                  { status: 'suspended' },
                                  `حساب ${u.email} مسدود و همهٔ نشست‌هایش قطع شد.`,
                                  `Suspended ${u.email} and revoked all sessions.`
                                )
                              }
                              className="min-h-[36px] px-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                            >
                              {isFa ? 'تأیید مسدودسازی' : 'Confirm suspend'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmSuspendUserId(null)}
                              className={`min-h-[36px] px-2 rounded-lg border text-xs cursor-pointer ${subtleBtnClass}`}
                            >
                              {isFa ? 'لغو' : 'Cancel'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy || isSelf}
                            data-testid={`admin-suspend-${u.id}`}
                            title={
                              isSelf
                                ? isFa
                                  ? 'نمی‌توانید حساب خودتان را مسدود کنید'
                                  : 'You cannot suspend your own account'
                                : undefined
                            }
                            onClick={() => setConfirmSuspendUserId(u.id)}
                            className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              isSepia
                                ? 'border-red-800/40 text-red-900 hover:bg-red-800/10'
                                : 'border-red-400/50 dark:border-red-500/40 text-red-700 dark:text-red-300 hover:bg-red-500/10'
                            }`}
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>{isFa ? 'مسدود' : 'Suspend'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pagination */}
          {usersTotal > pageLimit && (
            <div className="flex items-center justify-between pt-2 border-t border-current/10 text-xs">
              <button
                type="button"
                disabled={pageOffset === 0}
                onClick={() => setPageOffset((p) => Math.max(0, p - pageLimit))}
                className={`min-h-[36px] px-3 rounded-lg border font-semibold cursor-pointer disabled:opacity-40 ${subtleBtnClass}`}
              >
                {isFa ? 'صفحهٔ قبل' : 'Previous'}
              </button>
              <span className={`tabular-nums ${mutedTextClass}`}>
                {fmtNum(pageOffset + 1)}–{fmtNum(Math.min(pageOffset + pageLimit, usersTotal))} /{' '}
                {fmtNum(usersTotal)}
              </span>
              <button
                type="button"
                disabled={pageOffset + pageLimit >= usersTotal}
                onClick={() => setPageOffset((p) => p + pageLimit)}
                className={`min-h-[36px] px-3 rounded-lg border font-semibold cursor-pointer disabled:opacity-40 ${subtleBtnClass}`}
              >
                {isFa ? 'صفحهٔ بعد' : 'Next'}
              </button>
            </div>
          )}
        </section>
      )}

      {/* SUB-TAB 3: ADMIN BROADCAST ANNOUNCEMENTS */}
      {subTab === 'broadcast' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Composer Form */}
          <section
            aria-labelledby="admin-broadcast-heading"
            className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${surfaceCardClass}`}
          >
            <div className="space-y-1 border-b border-current/10 pb-3">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#0066D6] dark:text-[#7CC4FF]" />
                <h3 id="admin-broadcast-heading" className="text-base font-extrabold">
                  {isFa ? 'ارسال اطلاعیهٔ زنده به دانشجویان و کاربران' : 'Send Live University Announcement'}
                </h3>
              </div>
              <p className={`text-xs text-start ${mutedTextClass}`}>
                {isFa
                  ? 'اعلان به‌صورت آنی روی زنگولهٔ هدر، توست زنده و صندوق اعلان‌های گیرندگان آنلاین تحویل داده می‌شود.'
                  : 'Delivered instantly via live SSE stream to online recipients and saved to their Notification Center.'}
              </p>
            </div>

            <form
              data-testid="admin-broadcast-form"
              onSubmit={(e) => void handleBroadcastSubmit(e)}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className={`block text-xs font-semibold ${mutedTextClass}`}>
                    {isFa ? 'مخاطبان هدف' : 'Target audience'}
                  </span>
                  <select
                    data-testid="admin-broadcast-audience"
                    value={broadcastAudience}
                    onChange={(e) =>
                      setBroadcastAudience(e.target.value as 'all' | 'students' | 'admins' | 'user')
                    }
                    className={`w-full min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
                  >
                    <option value="all">{isFa ? 'همهٔ کاربران فعال' : 'All active users'}</option>
                    <option value="students">{isFa ? 'فقط دانشجویان' : 'Students only'}</option>
                    <option value="admins">{isFa ? 'فقط مدیران' : 'Admins only'}</option>
                    <option value="user">{isFa ? 'یک کاربر مشخص' : 'Specific user'}</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className={`block text-xs font-semibold ${mutedTextClass}`}>
                    {isFa ? 'دسته‌بندی' : 'Category'}
                  </span>
                  <select
                    data-testid="admin-broadcast-category"
                    value={broadcastCategory}
                    onChange={(e) =>
                      setBroadcastCategory(e.target.value as NotificationCategoryDto)
                    }
                    className={`w-full min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
                  >
                    <option value="announcement">{isFa ? 'اطلاعیهٔ دانشگاه' : 'Announcement'}</option>
                    <option value="academic">{isFa ? 'آموزشی و درس‌ها' : 'Academic'}</option>
                    <option value="exam">{isFa ? 'آزمون و کنکور' : 'Exam'}</option>
                    <option value="security">{isFa ? 'امنیت حساب' : 'Security'}</option>
                    <option value="system">{isFa ? 'سامانه و به‌روزرسانی' : 'System'}</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className={`block text-xs font-semibold ${mutedTextClass}`}>
                    {isFa ? 'اولویت' : 'Priority'}
                  </span>
                  <select
                    data-testid="admin-broadcast-priority"
                    value={broadcastPriority}
                    onChange={(e) =>
                      setBroadcastPriority(e.target.value as NotificationPriorityDto)
                    }
                    className={`w-full min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
                  >
                    <option value="normal">{isFa ? 'عادی' : 'Normal'}</option>
                    <option value="high">{isFa ? 'مهم' : 'High'}</option>
                    <option value="urgent">{isFa ? 'فوری' : 'Urgent'}</option>
                  </select>
                </label>
              </div>

              {broadcastAudience === 'user' && (
                <label className="block space-y-1">
                  <span className={`block text-xs font-semibold ${mutedTextClass}`}>
                    {isFa ? 'انتخاب کاربر گیرنده' : 'Select recipient user'}
                  </span>
                  <select
                    data-testid="admin-broadcast-target-user"
                    required
                    value={broadcastTargetUserId}
                    onChange={(e) => setBroadcastTargetUserId(e.target.value)}
                    className={`w-full min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
                  >
                    <option value="">
                      {isFa ? '— یک کاربر را انتخاب کنید —' : '— Select a user —'}
                    </option>
                    {recipientUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.displayName} ({u.email})
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="space-y-1">
                <label
                  htmlFor="admin-broadcast-title-fa"
                  className={`block text-xs font-semibold ${mutedTextClass}`}
                >
                  {isFa ? 'عنوان فارسی اطلاعیه *' : 'Persian Title *'}
                </label>
                <input
                  id="admin-broadcast-title-fa"
                  data-testid="admin-broadcast-title-fa"
                  type="text"
                  required
                  maxLength={140}
                  value={broadcastTitleFa}
                  onChange={(e) => setBroadcastTitleFa(e.target.value)}
                  placeholder={
                    isFa
                      ? 'مثلاً: انتشار فصل جدید آزمایشگاه خاک و آزمون جامع ارشد'
                      : 'e.g., New Soil Lab chapter and Arshad mock exam published'
                  }
                  className={`w-full min-h-[42px] rounded-xl border px-3.5 text-sm focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputClass}`}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="admin-broadcast-body-fa"
                  className={`block text-xs font-semibold ${mutedTextClass}`}
                >
                  {isFa ? 'متن فارسی اطلاعیه *' : 'Persian Message *'}
                </label>
                <textarea
                  id="admin-broadcast-body-fa"
                  data-testid="admin-broadcast-body-fa"
                  required
                  rows={3}
                  maxLength={1000}
                  value={broadcastBodyFa}
                  onChange={(e) => setBroadcastBodyFa(e.target.value)}
                  placeholder={
                    isFa
                      ? 'توضیحات دقیق اطلاعیه برای دانشجویان...'
                      : 'Clear announcement details for students...'
                  }
                  className={`w-full rounded-xl border p-3 text-sm leading-relaxed focus-visible:outline-2 focus-visible:outline-[#0066D6] ${inputClass}`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className={`block text-xs font-semibold ${mutedTextClass}`}>
                    {isFa ? 'مقصد دکمهٔ اقدام (اختیاری)' : 'Action destination (optional)'}
                  </span>
                  <select
                    data-testid="admin-broadcast-route"
                    value={broadcastActionRoute}
                    onChange={(e) => {
                      const nextRoute = e.target.value;
                      setBroadcastActionRoute(nextRoute);
                      const preset = BROADCAST_ROUTE_PRESETS.find((p) => p.route === nextRoute);
                      if (preset && preset.defaultActionFa) {
                        setBroadcastActionLabelFa(preset.defaultActionFa);
                      } else if (!nextRoute) {
                        setBroadcastActionLabelFa('');
                      }
                    }}
                    className={`w-full min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
                  >
                    {BROADCAST_ROUTE_PRESETS.map((p) => (
                      <option key={p.route || 'none'} value={p.route}>
                        {isFa ? p.labelFa : p.labelEn}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className={`block text-xs font-semibold ${mutedTextClass}`}>
                    {isFa ? 'عنوان دکمهٔ اقدام (فارسی)' : 'Action button label (Persian)'}
                  </span>
                  <input
                    type="text"
                    maxLength={48}
                    disabled={!broadcastActionRoute}
                    value={broadcastActionLabelFa}
                    onChange={(e) => setBroadcastActionLabelFa(e.target.value)}
                    placeholder={isFa ? 'مثلاً: ورود به بخش' : 'e.g., Open section'}
                    className={`w-full min-h-[42px] rounded-xl border px-3 text-sm disabled:opacity-45 ${inputClass}`}
                  />
                </label>
              </div>

              <details className="rounded-xl border border-current/10 px-3.5 py-2.5">
                <summary className={`text-xs font-semibold cursor-pointer ${mutedTextClass}`}>
                  {isFa
                    ? 'متن انگلیسی اختیاری (برای کاربران حالت انگلیسی)'
                    : 'Optional English translation'}
                </summary>
                <div className="mt-3 space-y-2.5">
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={140}
                    value={broadcastTitleEn}
                    onChange={(e) => setBroadcastTitleEn(e.target.value)}
                    placeholder="Optional English title"
                    className={`w-full min-h-[40px] rounded-xl border px-3 text-sm ${inputClass}`}
                  />
                  <textarea
                    rows={2}
                    dir="ltr"
                    maxLength={1000}
                    value={broadcastBodyEn}
                    onChange={(e) => setBroadcastBodyEn(e.target.value)}
                    placeholder="Optional English body"
                    className={`w-full rounded-xl border p-2.5 text-sm ${inputClass}`}
                  />
                </div>
              </details>

              <div className="flex items-center justify-end pt-1">
                <button
                  type="submit"
                  data-testid="admin-broadcast-submit"
                  disabled={broadcastSending || !broadcastTitleFa.trim() || !broadcastBodyFa.trim()}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0066D6] hover:bg-[#0055B3] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {broadcastSending
                      ? isFa
                        ? 'در حال ارسال زنده...'
                        : 'Sending...'
                      : isFa
                        ? 'ارسال اعلان به مخاطبان'
                        : 'Send Announcement'}
                  </span>
                </button>
              </div>
            </form>
          </section>

          {/* Broadcast History */}
          <section
            data-testid="admin-broadcast-history"
            aria-labelledby="admin-broadcast-history-heading"
            className={`lg:col-span-5 rounded-2xl border p-5 space-y-3 ${surfaceCardClass}`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-current/10 pb-3">
              <h3 id="admin-broadcast-history-heading" className="text-base font-extrabold">
                {isFa ? 'تاریخچهٔ اطلاعیه‌های ارسالی' : 'Sent Broadcast History'}
              </h3>
              <span className={`text-xs tabular-nums ${mutedTextClass}`}>
                {fmtNum(broadcasts.length)}
              </span>
            </div>

            {broadcastsLoading && broadcasts.length === 0 ? (
              <p className={`py-8 text-center text-xs ${mutedTextClass}`}>
                {isFa ? 'در حال دریافت تاریخچه...' : 'Loading history...'}
              </p>
            ) : broadcasts.length === 0 ? (
              <p className={`py-8 text-center text-xs ${mutedTextClass}`}>
                {isFa
                  ? 'هنوز هیچ اطلاعیهٔ گروهی از پنل مدیریت ارسال نشده است.'
                  : 'No admin broadcasts sent yet.'}
              </p>
            ) : (
              <div className="divide-y divide-current/10">
                {broadcasts.map((batch) => {
                  const readPct =
                    batch.recipientCount > 0
                      ? Math.round((batch.readCount / batch.recipientCount) * 100)
                      : 0;
                  return (
                    <div
                      key={batch.batchId}
                      data-testid="admin-broadcast-history-row"
                      className="py-3 space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-extrabold leading-snug">
                          {isFa ? batch.titleFa : batch.titleEn || batch.titleFa}
                        </div>
                        {batch.priority === 'urgent' && (
                          <span className="shrink-0 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-red-600 text-white">
                            {isFa ? 'فوری' : 'Urgent'}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs text-start line-clamp-2 ${mutedTextClass}`}>
                        {batch.bodyFa}
                      </p>
                      <div
                        className={`flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums pt-0.5 ${mutedTextClass}`}
                      >
                        <span>
                          {isFa
                            ? `${fmtNum(batch.recipientCount)} گیرنده · ${fmtNum(batch.readCount)} خوانده (${fmtNum(readPct)}٪)`
                            : `${fmtNum(batch.recipientCount)} sent · ${fmtNum(batch.readCount)} read (${fmtNum(readPct)}%)`}
                        </span>
                        <span>{formatDateTime(batch.createdAt)}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-current/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#00977D]"
                          style={{ width: `${Math.max(readPct > 0 ? 4 : 0, readPct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* SUB-TAB 4: SECURITY & AUDIT LOGS */}
      {subTab === 'audit' && (
        <section
          data-testid="admin-audit-logs"
          className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${surfaceCardClass}`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-8 relative">
              <Search
                className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none ${mutedTextClass}`}
              />
              <input
                type="search"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder={isFa ? 'جستجو در نوع رویداد یا ایمیل...' : 'Filter by event action or email...'}
                className={`w-full min-h-[42px] rounded-xl border ps-10 pe-3 text-sm ${inputClass}`}
              />
            </div>

            <select
              aria-label={isFa ? 'فیلتر نتیجه' : 'Filter by outcome'}
              value={auditOutcome}
              onChange={(e) =>
                setAuditOutcome(e.target.value as 'all' | 'ok' | 'denied' | 'error')
              }
              className={`sm:col-span-4 min-h-[42px] rounded-xl border px-3 text-sm ${inputClass}`}
            >
              <option value="all">{isFa ? 'همهٔ نتایج' : 'All outcomes'}</option>
              <option value="ok">{isFa ? 'موفق (ok)' : 'OK'}</option>
              <option value="denied">{isFa ? 'ردشده (denied)' : 'Denied'}</option>
              <option value="error">{isFa ? 'خطا (error)' : 'Error'}</option>
            </select>
          </div>

          <div className="border-t border-current/10 divide-y divide-current/10">
            {auditLoading && auditLogs.length === 0 ? (
              <p className={`py-8 text-center text-sm ${mutedTextClass}`}>
                {isFa ? 'در حال دریافت گزارش امنیتی...' : 'Loading audit logs...'}
              </p>
            ) : auditLogs.length === 0 ? (
              <p className={`py-8 text-center text-sm ${mutedTextClass}`}>
                {isFa ? 'رویدادی ثبت نشده است.' : 'No audit events recorded.'}
              </p>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  data-testid="admin-audit-row"
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <bdi dir="ltr" className="font-mono font-bold text-current">
                        {log.action}
                      </bdi>
                      <span aria-hidden="true" className={mutedTextClass}>
                        ·
                      </span>
                      <span
                        className={`font-bold ${
                          log.outcome === 'ok'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : log.outcome === 'denied'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-red-700 dark:text-red-400'
                        }`}
                      >
                        {log.outcome}
                      </span>
                      {log.actorEmail && (
                        <>
                          <span aria-hidden="true" className={mutedTextClass}>
                            ·
                          </span>
                          <bdi dir="ltr" className={`font-mono ${mutedTextClass}`}>
                            {log.actorEmail}
                          </bdi>
                        </>
                      )}
                    </div>
                    {Object.keys(log.metadataRedacted).length > 0 && (
                      <div className={`font-mono text-[11px] truncate ${mutedTextClass}`}>
                        <bdi dir="ltr">
                          {Object.entries(log.metadataRedacted)
                            .map(([k, v]) => `${k}=${String(v)}`)
                            .join(' · ')}
                        </bdi>
                      </div>
                    )}
                  </div>
                  <div className={`shrink-0 tabular-nums ${mutedTextClass}`}>
                    {formatDateTime(log.createdAt)}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};
