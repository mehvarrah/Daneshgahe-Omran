import type { UserRole, UserStatus } from '../auth/types.ts';

export interface AdminUserRow {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  activeFacultyId: string | null;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string | null;
  activeSessionsCount: number;
  completedLessonsCount: number;
  examsCount: number;
  avgExamScorePct: number | null;
  journeyXp: number;
  journeyStreak: number;
  bookmarksCount: number;
  notesCount: number;
  projectsCount: number;
}

export interface AdminDailyTrendPoint {
  day: string; // YYYY-MM-DD (UTC)
  signups: number;
  exams: number;
}

export interface AdminFacultyMetric {
  facultyId: string;
  completedLessons: number;
  activeLearners: number;
}

export interface AdminOverviewMetrics {
  totals: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    adminUsers: number;
    verifiedUsers: number;
    activeSessions: number;
    totalCompletedLessons: number;
    totalExamAttempts: number;
    avgExamScorePct: number | null;
    totalJourneyXp: number;
    totalLibraryItems: number;
    totalSavedProjects: number;
  };
  dailyTrend14d: AdminDailyTrendPoint[];
  facultyBreakdown: AdminFacultyMetric[];
  roleDistribution: {
    student: number;
    admin: number;
  };
  statusDistribution: {
    active: number;
    suspended: number;
    deleted: number;
  };
  recentUsers: AdminUserRow[];
}

export interface AdminAuditLogEntry {
  id: string;
  actorUserId: string | null;
  actorEmail: string | null;
  action: string;
  outcome: 'ok' | 'denied' | 'error';
  metadataRedacted: Record<string, string | number | boolean | null>;
  createdAt: string;
}

export interface AdminUserListQuery {
  search?: string;
  role?: 'all' | UserRole;
  status?: 'all' | UserStatus;
  sort?: 'newest' | 'oldest' | 'xp' | 'lessons' | 'email';
  limit: number;
  offset: number;
}

export interface AdminUserUpdatePatch {
  role?: UserRole;
  status?: 'active' | 'suspended';
  displayName?: string;
  emailVerified?: boolean;
}

export interface AdminBootstrapResult {
  promoted: boolean;
  alreadyAdmin: boolean;
  lockedOut: boolean;
}

export interface AdminRepository {
  countActiveAdmins(): Promise<number>;
  promoteToAdminAtomic(
    userId: string,
    allowEvenIfAdminExists: boolean
  ): Promise<AdminBootstrapResult>;
  getOverview(): Promise<AdminOverviewMetrics>;
  listUsers(query: AdminUserListQuery): Promise<{ users: AdminUserRow[]; total: number }>;
  updateUser(
    actorUserId: string,
    targetUserId: string,
    patch: AdminUserUpdatePatch
  ): Promise<{ user: AdminUserRow; revokedSessions: number }>;
  revokeUserSessions(targetUserId: string): Promise<number>;
  listAuditLogs(query: {
    outcome?: 'all' | 'ok' | 'denied' | 'error';
    search?: string;
    limit: number;
  }): Promise<AdminAuditLogEntry[]>;
}
