import type { LangMode } from '../../contracts/app';
import type { DeskSurfacePreference, StudyDeskPreferences } from '../../platform/preferences/study_preferences';
import type { AdminStatusDto } from '../../platform/storage/account_api';

export const settingsPages = ['profile', 'appearance', 'study', 'notifications', 'security'] as const;
export type SettingsPage = typeof settingsPages[number];

export interface StudyDeskDashboardViewProps {
  langMode: LangMode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSetTheme?: (next: 'light' | 'dark') => void;
  onLangModeChange?: (next: LangMode) => void;
  onExportLocalBackup?: () => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId?: string | null, lessonId?: string | null) => void;
  onOpenSaved: () => void;
  onOpenCivilIntro?: () => void;
  onOpenFocus?: () => void;
  onOpenJourney?: () => void;
  onOpenFrame2DProject?: (projectId?: string) => void;
}

export interface StudyDeskSettingsPanelProps {
  page: SettingsPage;
  onSelectPage: (page: SettingsPage) => void;
  langMode: LangMode;
  theme: 'light' | 'dark';
  deskSurface: DeskSurfacePreference;
  studyPrefs: StudyDeskPreferences;
  onUpdateStudyPrefs: (patch: Partial<StudyDeskPreferences>) => boolean;
  onSelectSurface: (target: 'light' | 'dark' | 'sepia') => Promise<boolean>;
  onLangModeChange?: (next: LangMode) => void;
  onRequestSignOut: (mode: 'single' | 'all') => void;
  onOpenMigrationWizard: (tab: 'local' | 'json' | 'history') => void;
  onOpenSaved: () => void;
  onExportLocalBackup?: () => void;
  onOpenAuthModal: () => void;
  guestAvatarUrl?: string | null;
  onGuestAvatarChange?: (nextUrl: string | null) => void;
  adminStatus?: AdminStatusDto | null;
  onOpenAdminTab?: () => void;
}
