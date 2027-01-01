import { useEffect, useState } from 'react';
import {
  Bell, BookOpen, ChartNoAxesColumn, ChevronLeft, ChevronRight, ClipboardCheck,
  Compass, Download, GraduationCap, Home, LayoutGrid, LibraryBig, Settings, ShieldCheck,
  Sun, Moon, BookOpenText, CalendarDays, RefreshCw, LogIn, LogOut, Pencil,
} from 'lucide-react';
import { resolveLocalizedText } from '../../platform/i18n/bilingual';
import { useAccountSession } from '../account/AccountSessionContext';
import { isGoogleAvatarUrl, useOptionalCloudAuth } from '../account/CloudAuthContext';
import { ProfileAvatar } from '../account/ProfileAvatar';
import {
  type DashboardTabTarget, consumePendingDashboardTab, useOptionalNotificationCenter,
} from '../notifications/NotificationCenterContext';
import { settingsPages, type SettingsPage, type StudyDeskDashboardViewProps } from './desk_types';

export type DeskTab = DashboardTabTarget;
const sections = {
  overview: { fa: 'نمای کلی', en: 'Overview', Icon: LayoutGrid },
  analytics: { fa: 'آمار و پیشرفت', en: 'Analytics', Icon: ChartNoAxesColumn },
  review: { fa: 'مرور و آزمون‌ها', en: 'Review & exams', Icon: ClipboardCheck },
  library: { fa: 'کتابخانه', en: 'Library', Icon: LibraryBig },
  notifications: { fa: 'اعلان‌ها', en: 'Notifications', Icon: Bell },
  settings: { fa: 'تنظیمات', en: 'Settings', Icon: Settings },
  admin: { fa: 'مدیریت دانشگاه', en: 'Admin console', Icon: ShieldCheck },
};

function fromHistory(): { tab: DeskTab; page: SettingsPage } {
  const state = typeof window !== 'undefined' ? window.history.state : null;
  const tab = state?.deskTab;
  return {
    tab: typeof tab === 'string' && Object.hasOwn(sections, tab) ? tab as DeskTab : 'overview',
    page: settingsPages.find(key => key === state?.deskSection) ?? 'profile',
  };
}

export function useDeskTab(accountDeleted: boolean) {
  const [location, setLocation] = useState(fromHistory);
  function selectPage(page: SettingsPage) {
    window.history.replaceState({ ...window.history.state, deskTab: 'settings', deskSection: page }, '');
    setLocation({ tab: 'settings', page });
  }
  function navigate(tab: DeskTab, page: SettingsPage = 'profile') {
    if (!Object.hasOwn(sections, tab)) return;
    if (fromHistory().tab !== tab) {
      window.history.pushState({ ...window.history.state, deskTab: tab, deskSection: page }, '');
    } else if (tab === 'settings') {
      window.history.replaceState({ ...window.history.state, deskSection: page }, '');
    }
    setLocation({ tab, page });
    window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(() => document.getElementById('study-desk-heading')?.focus({ preventScroll: true }));
  }
  useEffect(() => {
    if (!accountDeleted) return;
    window.history.replaceState({ ...window.history.state, deskTab: 'overview', deskSection: undefined }, '');
    setLocation(fromHistory());
  }, [accountDeleted]);
  useEffect(() => {
    function open(event?: Event) {
      const pending = consumePendingDashboardTab();
      const target = (event as CustomEvent<{ tab?: DeskTab }>)?.detail?.tab ?? pending;
      if (target) navigate(target);
    }
    function back() {
      if (window.location.pathname === '/dashboard') setLocation(fromHistory());
    }
    open();
    window.addEventListener('omran:dashboard-open-tab', open);
    window.addEventListener('popstate', back);
    return () => {
      window.removeEventListener('omran:dashboard-open-tab', open);
      window.removeEventListener('popstate', back);
    };
  }, []);
  return { ...location, navigate, selectPage };
}

type Props = Pick<StudyDeskDashboardViewProps, 'langMode' | 'onOpenHome' | 'onOpenJourney' | 'onOpenFaculties'> & {
  active: DeskTab;
  navigate: (tab: DeskTab) => void;
  admin: boolean;
  due: number;
  guestAvatar: string | null;
  backup: () => void;
  surface: 'light' | 'dark' | 'sepia';
  chooseSurface: (value: Props['surface']) => void;
  refresh: () => void;
  refreshing: boolean;
  signIn: () => void;
  signOut: () => void;
};

export function StudyDeskNavigation(props: Props) {
  const { langMode, active, navigate, surface } = props;
  const fa = langMode !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const locale = fa ? 'fa-IR' : 'en-US';
  const num = (v: number) => v.toLocaleString(locale);
  const { user, profile, status, syncState, pendingCount, conflictNotesCount, authEnabled, isOnline, syncError } = useAccountSession();
  const notices = useOptionalNotificationCenter();
  const cloud = useOptionalCloudAuth();
  const account = status === 'signed_in';
  const google = !account && cloud?.isSignedIn;
  const guest = !account && !google;
  const avatar = account ? profile?.avatarUrl : google ? cloud.user?.avatarUrl : props.guestAvatar;
  const email = account ? user?.email : cloud?.user?.email;
  const name = (account ? profile : cloud?.user)?.displayName || email || t('دانشجوی مهمان', 'Guest student');
  const sync = !isOnline ? 'offline' : guest ? 'local_only'
    : google ? cloud.syncing ? 'syncing' : cloud.error ? 'error' : cloud.lastSyncedAt ? 'synced' : 'connected'
    : syncError ? 'error' : syncState;
  const syncText = {
    local_only: t('ذخیره در این مرورگر', 'Saved in this browser'),
    offline: t('آفلاین', 'Offline'),
    pending_sync: t('در صف ارسال', 'Pending') + ' · ' + num(pendingCount),
    conflict: t('تداخل یادداشت‌ها', 'Note conflict') + ' · ' + num(conflictNotesCount),
    syncing: t('در حال همگام‌سازی', 'Syncing…'),
    synced: t('همگام‌سازی شد', 'Synced'),
    connected: t('حساب ابری', 'Cloud account'),
    error: t('خطای همگام‌سازی', 'Sync failed'),
  }[sync];
  const counts: Partial<Record<DeskTab, number>> = {
    notifications: notices?.stats.unreadCount, review: props.due, library: conflictNotesCount,
  };
  const title = active === 'overview'
    ? resolveLocalizedText(langMode, 'میز مطالعهٔ من', 'My study desk')
    : resolveLocalizedText(langMode, sections[active].fa, sections[active].en);
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setToday(new Date()), 60000);
    return () => clearInterval(id);
  }, []);
  const date = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const parts = Object.fromEntries(date.formatToParts(today).map(p => [p.type, p.value]));
  const busy = google ? cloud.syncing : props.refreshing;
  const Chevron = fa ? ChevronLeft : ChevronRight;
  return <>
    <aside className="desk-side">
      <div className="desk-paper desk-menu">
        <div className="desk-profile">
          <button type="button" data-testid="desk-header-avatar-btn" onClick={() => navigate('settings')}
            aria-label={t('ویرایش پروفایل', 'Edit profile')} className="desk-avatar">
            {isGoogleAvatarUrl(avatar) ? <img src={avatar!} alt="" referrerPolicy="no-referrer" />
              : guest && !avatar ? <GraduationCap size={29} />
              : <ProfileAvatar size="lg" avatarUrl={avatar} displayName={name} email={email} />}
            <span><Pencil size={11} /></span>
          </button>
          <div className="min-w-0">
            <strong dir="auto" title={name}>{name}</strong>
            <span role="status" data-testid="study-desk-sync-status" data-sync-state={sync}>
              {status === 'loading' ? t('در حال بررسی…', 'Checking…') : syncText}
            </span>
          </div>
        </div>
        <nav aria-label={t('بخش‌های میز مطالعه', 'Study desk sections')} className="desk-tabs">
          {(Object.keys(sections) as DeskTab[]).map(id => {
            if (id === 'admin' && !props.admin) return null;
            const item = sections[id];
            const count = counts[id] ?? 0;
            return <button key={id} type="button" aria-current={active === id ? 'page' : undefined}
              onClick={() => navigate(id)} data-testid={'desk-tab-' + id}>
              <item.Icon size={20} aria-hidden="true" />{t(item.fa, item.en)}
              {count > 0 ? <b>{num(count)}</b> : active === id && <Chevron size={16} className="desk-active-arrow" />}
            </button>;
          })}
        </nav>
        <div className="desk-jumps">
          <span>{t('دسترسی سریع', 'Quick access')}</span>
          {props.onOpenJourney && <button type="button" onClick={props.onOpenJourney}><Compass />{t('مسیر یادگیری', 'Learning journey')}</button>}
          <button type="button" onClick={() => props.onOpenFaculties(null)}><BookOpen />{t('همهٔ دانشکده‌ها', 'All faculties')}</button>
          <button type="button" onClick={props.onOpenHome}><Home />{t('صفحهٔ اصلی', 'University home')}</button>
        </div>
      </div>
      {guest && status !== 'loading' && <div className="desk-paper desk-backup" data-overview={active === 'overview'} data-testid="guest-mode-banner">
        <strong>{t('پشتیبان‌گیری از مطالعه', 'Back up your work')}</strong>
        <p className="uni-muted">{t('برای حفظ پیشرفت و یادداشت‌ها، یک نسخه روی دستگاهت ذخیره کن.', 'Keep a copy of your progress and notes on your device.')}</p>
        <button type="button" className="desk-soft" onClick={props.backup}><Download size={17} />{t('دانلود پشتیبان', 'Download backup')}</button>
      </div>}
    </aside>
    <header className="desk-toolbar">
      <div>
        <h1 id="study-desk-heading" tabIndex={-1}>{title.primary}
          {title.secondary && <small dir="ltr" lang="en">{title.secondary}</small>}
        </h1>
        <div className="desk-date"><CalendarDays size={16} />
          {fa ? [parts.weekday + '،', parts.day, parts.month, parts.year].join(' ') : date.format(today)}
        </div>
        {(!guest || !isOnline) && <div role="status" className="desk-mobile-sync desk-caption">{syncText}</div>}
      </div>
      <div className="desk-actions">
        <div className="desk-themes" role="group" aria-label={t('پوستهٔ مطالعه', 'Study theme')}>
          {([['light', Sun, t('روشن', 'Light')], ['dark', Moon, t('تاریک', 'Dark')], ['sepia', BookOpenText, t('سپیا', 'Sepia')]] as const)
            .map(([id, Icon, label]) => <button key={id} type="button" title={label} aria-label={label}
              aria-pressed={surface === id} data-testid={'desk-surface-' + id} onClick={() => props.chooseSurface(id)}><Icon size={19} /></button>)}
        </div>
        {guest ? (authEnabled || cloud) && <button type="button" className="desk-primary" data-testid="open-auth-modal-btn" onClick={props.signIn}>
          <LogIn size={18} />{t('ورود / ثبت‌نام', 'Sign in / Sign up')}
        </button> : <>
          <button type="button" className="desk-icon desk-paper" data-testid={google ? 'desk-cloud-sync-btn' : 'desk-sync-btn'}
            aria-label={t('همگام‌سازی', 'Sync')} disabled={busy} onClick={google ? () => void cloud.syncNow() : props.refresh}>
            <RefreshCw size={18} className={busy ? 'animate-spin' : ''} />
          </button>
          <button type="button" className="desk-outline" data-testid={google ? 'desk-cloud-signout-btn' : 'desk-signout-btn'}
            onClick={google ? () => void cloud.signOutCloud() : props.signOut}><LogOut size={18} />{t('خروج', 'Sign out')}</button>
        </>}
      </div>
    </header>
  </>;
}
