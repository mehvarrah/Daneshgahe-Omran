import { ApiHttpError } from '../../http/errors.ts';
import type { InMemoryAuthRepository } from '../auth/memory_repo.ts';
import type { InMemoryJourneyRepository } from '../journey/memory_repo.ts';
import type { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import type { InMemoryLibraryRepository } from '../library/memory_repo.ts';
import type { InMemoryProjectsRepository } from '../projects/memory_repo.ts';
import type {
  AdminAuditLogEntry,
  AdminBootstrapResult,
  AdminDailyTrendPoint,
  AdminFacultyMetric,
  AdminOverviewMetrics,
  AdminRepository,
  AdminUserListQuery,
  AdminUserRow,
  AdminUserUpdatePatch,
} from './types.ts';

function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function buildLast14UtcDays(now = new Date()): string[] {
  const days: string[] = [];
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (let i = 13; i >= 0; i -= 1) {
    days.push(new Date(base - i * 86_400_000).toISOString().slice(0, 10));
  }
  return days;
}

export class InMemoryAdminRepository implements AdminRepository {
  private readonly authRepo: InMemoryAuthRepository;
  private readonly learningRepo?: InMemoryLearningRepository;
  private readonly journeyRepo?: InMemoryJourneyRepository;
  private readonly libraryRepo?: InMemoryLibraryRepository;
  private readonly projectsRepo?: InMemoryProjectsRepository;

  constructor(deps: {
    authRepo: InMemoryAuthRepository;
    learningRepo?: InMemoryLearningRepository;
    journeyRepo?: InMemoryJourneyRepository;
    libraryRepo?: InMemoryLibraryRepository;
    projectsRepo?: InMemoryProjectsRepository;
  }) {
    this.authRepo = deps.authRepo;
    this.learningRepo = deps.learningRepo;
    this.journeyRepo = deps.journeyRepo;
    this.libraryRepo = deps.libraryRepo;
    this.projectsRepo = deps.projectsRepo;
  }

  async countActiveAdmins(): Promise<number> {
    return this.authRepo
      .listAllUsersForAdmin()
      .filter((u) => u.role === 'admin' && u.status === 'active').length;
  }

  async promoteToAdminAtomic(
    userId: string,
    allowEvenIfAdminExists: boolean
  ): Promise<AdminBootstrapResult> {
    const target = await this.authRepo.findUserById(userId);
    if (!target || target.status !== 'active') {
      throw new ApiHttpError(404, 'NOT_FOUND', 'User account not found');
    }
    if (target.role === 'admin') {
      return { promoted: false, alreadyAdmin: true, lockedOut: false };
    }
    const activeAdmins = await this.countActiveAdmins();
    if (activeAdmins > 0 && !allowEvenIfAdminExists) {
      return { promoted: false, alreadyAdmin: false, lockedOut: true };
    }
    this.authRepo.updateUserAdminRecord(userId, { role: 'admin' });
    return { promoted: true, alreadyAdmin: false, lockedOut: false };
  }

  private buildAllUserRows(): AdminUserRow[] {
    const users = this.authRepo.listAllUsersForAdmin();
    const profiles = this.authRepo.listAllProfilesForAdmin();
    const sessions = this.authRepo.listAllSessionsForAdmin();
    const nowMs = Date.now();

    const activeSessionsByUser = new Map<string, number>();
    const lastSeenByUser = new Map<string, number>();
    for (const s of sessions) {
      const seenMs = s.lastSeenAt.getTime();
      const prev = lastSeenByUser.get(s.userId) ?? 0;
      if (seenMs > prev) lastSeenByUser.set(s.userId, seenMs);
      if (s.revokedAt === null && s.expiresAt.getTime() > nowMs) {
        activeSessionsByUser.set(s.userId, (activeSessionsByUser.get(s.userId) ?? 0) + 1);
      }
    }

    const completedByUser = new Map<string, number>();
    const examsByUser = new Map<string, { count: number; scoreSum: number; maxSum: number }>();
    if (this.learningRepo) {
      for (const rec of this.learningRepo.progress.values()) {
        if (rec.status === 'completed') {
          completedByUser.set(rec.userId, (completedByUser.get(rec.userId) ?? 0) + 1);
        }
        const upd = rec.updatedAt.getTime();
        if (upd > (lastSeenByUser.get(rec.userId) ?? 0)) lastSeenByUser.set(rec.userId, upd);
      }
      for (const ex of this.learningRepo.examAttempts.values()) {
        const cur = examsByUser.get(ex.userId) ?? { count: 0, scoreSum: 0, maxSum: 0 };
        cur.count += 1;
        cur.scoreSum += ex.score;
        cur.maxSum += Math.max(1, ex.total);
        examsByUser.set(ex.userId, cur);
        const sub = ex.attemptedAt.getTime();
        if (sub > (lastSeenByUser.get(ex.userId) ?? 0)) lastSeenByUser.set(ex.userId, sub);
      }
    }

    const journeySnap = this.journeyRepo ? this.journeyRepo.exportSnapshot().users : {};
    const bookmarksByUser = new Map<string, number>();
    const notesByUser = new Map<string, number>();
    if (this.libraryRepo) {
      for (const bm of this.libraryRepo.bookmarks.values()) {
        if (!bm.isDeleted) {
          bookmarksByUser.set(bm.userId, (bookmarksByUser.get(bm.userId) ?? 0) + 1);
        }
      }
      for (const nt of this.libraryRepo.notes.values()) {
        if (!nt.isDeleted) {
          notesByUser.set(nt.userId, (notesByUser.get(nt.userId) ?? 0) + 1);
        }
      }
    }

    const projectsByUser = new Map<string, number>();
    if (this.projectsRepo) {
      for (const [, row] of this.projectsRepo.exportSnapshot()) {
        if (!row.isDeleted) {
          projectsByUser.set(row.userId, (projectsByUser.get(row.userId) ?? 0) + 1);
        }
      }
    }

    return users.map((u) => {
      const prof = profiles.get(u.id);
      const ex = examsByUser.get(u.id);
      const jRow = journeySnap[u.id];
      const jProgress = (jRow?.progress ?? {}) as { xp?: unknown; streak?: unknown };
      const journeyXp = typeof jProgress.xp === 'number' && Number.isFinite(jProgress.xp) ? jProgress.xp : 0;
      const journeyStreak =
        typeof jProgress.streak === 'number' && Number.isFinite(jProgress.streak) ? jProgress.streak : 0;
      const jUpdMs = jRow?.updatedAt ? Date.parse(jRow.updatedAt) : 0;
      const lastMs = Math.max(lastSeenByUser.get(u.id) ?? 0, Number.isFinite(jUpdMs) ? jUpdMs : 0);

      return {
        id: u.id,
        email: u.email,
        displayName: prof?.displayName ?? '',
        avatarUrl: prof?.avatarUrl ?? null,
        role: u.role,
        status: u.status,
        emailVerified: Boolean(u.emailVerifiedAt),
        activeFacultyId: prof?.activeFacultyId ?? null,
        createdAt: u.createdAt.toISOString(),
        updatedAt: u.updatedAt.toISOString(),
        lastActiveAt: lastMs > 0 ? new Date(lastMs).toISOString() : null,
        activeSessionsCount: activeSessionsByUser.get(u.id) ?? 0,
        completedLessonsCount: completedByUser.get(u.id) ?? 0,
        examsCount: ex?.count ?? 0,
        avgExamScorePct:
          ex && ex.maxSum > 0 ? Math.round((ex.scoreSum / ex.maxSum) * 100) : null,
        journeyXp,
        journeyStreak,
        bookmarksCount: bookmarksByUser.get(u.id) ?? 0,
        notesCount: notesByUser.get(u.id) ?? 0,
        projectsCount: projectsByUser.get(u.id) ?? 0,
      };
    });
  }

  async getOverview(): Promise<AdminOverviewMetrics> {
    const rows = this.buildAllUserRows();
    const days = buildLast14UtcDays();
    const dayIndex = new Map<string, AdminDailyTrendPoint>();
    for (const day of days) {
      dayIndex.set(day, { day, signups: 0, exams: 0 });
    }

    let activeUsers = 0;
    let suspendedUsers = 0;
    let deletedUsers = 0;
    let adminUsers = 0;
    let verifiedUsers = 0;
    let activeSessions = 0;
    let totalCompletedLessons = 0;
    let totalJourneyXp = 0;
    let totalLibraryItems = 0;
    let totalSavedProjects = 0;

    for (const row of rows) {
      if (row.status === 'active') activeUsers += 1;
      else if (row.status === 'suspended') suspendedUsers += 1;
      else deletedUsers += 1;
      if (row.role === 'admin') adminUsers += 1;
      if (row.emailVerified) verifiedUsers += 1;
      activeSessions += row.activeSessionsCount;
      totalCompletedLessons += row.completedLessonsCount;
      totalJourneyXp += row.journeyXp;
      totalLibraryItems += row.bookmarksCount + row.notesCount;
      totalSavedProjects += row.projectsCount;

      const signupDay = row.createdAt.slice(0, 10);
      const bucket = dayIndex.get(signupDay);
      if (bucket) bucket.signups += 1;
    }

    let totalExamAttempts = 0;
    let examScoreSum = 0;
    let examMaxSum = 0;
    const facultyMap = new Map<string, { completedLessons: number; learners: Set<string> }>();

    if (this.learningRepo) {
      for (const rec of this.learningRepo.progress.values()) {
        if (rec.status === 'completed') {
          const cur = facultyMap.get(rec.facultyId) ?? { completedLessons: 0, learners: new Set<string>() };
          cur.completedLessons += 1;
          cur.learners.add(rec.userId);
          facultyMap.set(rec.facultyId, cur);
        }
      }
      for (const ex of this.learningRepo.examAttempts.values()) {
        totalExamAttempts += 1;
        examScoreSum += ex.score;
        examMaxSum += Math.max(1, ex.total);
        const dayKey = utcDayKey(ex.attemptedAt);
        const bucket = dayIndex.get(dayKey);
        if (bucket) bucket.exams += 1;
      }
    }

    // Also include active focus faculties from user profiles so faculty breakdown reflects user focus even early on
    for (const row of rows) {
      if (row.activeFacultyId) {
        const cur = facultyMap.get(row.activeFacultyId) ?? {
          completedLessons: 0,
          learners: new Set<string>(),
        };
        cur.learners.add(row.id);
        facultyMap.set(row.activeFacultyId, cur);
      }
    }

    const facultyBreakdown: AdminFacultyMetric[] = [...facultyMap.entries()]
      .map(([facultyId, v]) => ({
        facultyId,
        completedLessons: v.completedLessons,
        activeLearners: v.learners.size,
      }))
      .sort((a, b) => b.completedLessons - a.completedLessons || b.activeLearners - a.activeLearners);

    const recentUsers = [...rows]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6);

    return {
      totals: {
        totalUsers: rows.length,
        activeUsers,
        suspendedUsers,
        adminUsers,
        verifiedUsers,
        activeSessions,
        totalCompletedLessons,
        totalExamAttempts,
        avgExamScorePct: examMaxSum > 0 ? Math.round((examScoreSum / examMaxSum) * 100) : null,
        totalJourneyXp,
        totalLibraryItems,
        totalSavedProjects,
      },
      dailyTrend14d: days.map((d) => dayIndex.get(d)!),
      facultyBreakdown,
      roleDistribution: {
        student: Math.max(0, rows.length - adminUsers),
        admin: adminUsers,
      },
      statusDistribution: {
        active: activeUsers,
        suspended: suspendedUsers,
        deleted: deletedUsers,
      },
      recentUsers,
    };
  }

  async listUsers(query: AdminUserListQuery): Promise<{ users: AdminUserRow[]; total: number }> {
    let rows = this.buildAllUserRows();
    const search = query.search?.trim().toLowerCase();
    if (search) {
      rows = rows.filter(
        (u) =>
          u.email.toLowerCase().includes(search) ||
          u.displayName.toLowerCase().includes(search) ||
          u.id.toLowerCase().includes(search)
      );
    }
    if (query.role && query.role !== 'all') {
      rows = rows.filter((u) => u.role === query.role);
    }
    if (query.status && query.status !== 'all') {
      rows = rows.filter((u) => u.status === query.status);
    }

    switch (query.sort) {
      case 'oldest':
        rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        break;
      case 'xp':
        rows.sort((a, b) => b.journeyXp - a.journeyXp || b.completedLessonsCount - a.completedLessonsCount);
        break;
      case 'lessons':
        rows.sort((a, b) => b.completedLessonsCount - a.completedLessonsCount || b.journeyXp - a.journeyXp);
        break;
      case 'email':
        rows.sort((a, b) => a.email.localeCompare(b.email));
        break;
      case 'newest':
      default:
        rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
    }

    const total = rows.length;
    const paged = rows.slice(query.offset, query.offset + query.limit);
    return { users: paged, total };
  }

  async updateUser(
    actorUserId: string,
    targetUserId: string,
    patch: AdminUserUpdatePatch
  ): Promise<{ user: AdminUserRow; revokedSessions: number }> {
    const target = await this.authRepo.findUserById(targetUserId);
    if (!target || target.status === 'deleted') {
      throw new ApiHttpError(404, 'NOT_FOUND', 'User account not found');
    }

    if (actorUserId === targetUserId) {
      if (patch.role !== undefined && patch.role !== target.role) {
        throw new ApiHttpError(
          409,
          'CONFLICT',
          'You cannot change your own administrator role'
        );
      }
      if (patch.status !== undefined && patch.status !== target.status) {
        throw new ApiHttpError(
          409,
          'CONFLICT',
          'You cannot suspend or change the status of your own account'
        );
      }
    }

    const losingAdminPrivilege =
      target.role === 'admin' &&
      target.status === 'active' &&
      ((patch.role !== undefined && patch.role !== 'admin') ||
        (patch.status !== undefined && patch.status !== 'active'));

    if (losingAdminPrivilege) {
      const activeAdmins = await this.countActiveAdmins();
      if (activeAdmins <= 1) {
        throw new ApiHttpError(
          409,
          'CONFLICT',
          'Cannot demote or suspend the last active administrator'
        );
      }
    }

    const userPatch: {
      role?: AdminUserUpdatePatch['role'];
      status?: AdminUserUpdatePatch['status'];
      emailVerifiedAt?: Date | null;
    } = {};
    if (patch.role !== undefined) userPatch.role = patch.role;
    if (patch.status !== undefined) userPatch.status = patch.status;
    if (patch.emailVerified !== undefined) {
      userPatch.emailVerifiedAt = patch.emailVerified ? target.emailVerifiedAt ?? new Date() : null;
    }

    if (Object.keys(userPatch).length > 0) {
      this.authRepo.updateUserAdminRecord(targetUserId, userPatch);
    }
    if (patch.displayName !== undefined) {
      await this.authRepo.updateProfile(targetUserId, { displayName: patch.displayName });
    }

    let revokedSessions = 0;
    if (patch.status === 'suspended') {
      revokedSessions = await this.authRepo.revokeAllSessionsForUser(targetUserId);
    }

    const refreshed = this.buildAllUserRows().find((r) => r.id === targetUserId);
    if (!refreshed) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'User account not found after update');
    }
    return { user: refreshed, revokedSessions };
  }

  async revokeUserSessions(targetUserId: string): Promise<number> {
    const target = await this.authRepo.findUserById(targetUserId);
    if (!target) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'User account not found');
    }
    return this.authRepo.revokeAllSessionsForUser(targetUserId);
  }

  async listAuditLogs(query: {
    outcome?: 'all' | 'ok' | 'denied' | 'error';
    search?: string;
    limit: number;
  }): Promise<AdminAuditLogEntry[]> {
    const users = this.authRepo.listAllUsersForAdmin();
    const emailById = new Map(users.map((u) => [u.id, u.email]));
    const search = query.search?.trim().toLowerCase();

    const mapped = this.authRepo.auditLogs
      .map((entry, idx) => ({
        id: `audit_${idx + 1}_${entry.createdAt.getTime()}`,
        actorUserId: entry.actorUserId,
        actorEmail: entry.actorUserId ? (emailById.get(entry.actorUserId) ?? null) : null,
        action: entry.action,
        outcome: entry.outcome,
        metadataRedacted: { ...entry.metadataRedacted },
        createdAt: entry.createdAt.toISOString(),
      }))
      .reverse();

    const filtered = mapped.filter((item) => {
      if (query.outcome && query.outcome !== 'all' && item.outcome !== query.outcome) {
        return false;
      }
      if (search) {
        const hay = `${item.action} ${item.actorEmail ?? ''} ${item.outcome}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    return filtered.slice(0, query.limit);
  }
}
