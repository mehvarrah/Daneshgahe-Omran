import type { Pool } from 'pg';
import { withTransaction } from '../../db/pool.ts';
import { ApiHttpError } from '../../http/errors.ts';
import type { UserRole, UserStatus } from '../auth/types.ts';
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

function buildLast14UtcDays(now = new Date()): string[] {
  const days: string[] = [];
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (let i = 13; i >= 0; i -= 1) {
    days.push(new Date(base - i * 86_400_000).toISOString().slice(0, 10));
  }
  return days;
}

function mapAdminUserRow(row: Record<string, unknown>): AdminUserRow {
  const scoreSum = Number(row.exam_score_sum ?? 0);
  const maxSum = Number(row.exam_max_sum ?? 0);
  const avgExamScorePct = maxSum > 0 ? Math.round((scoreSum / maxSum) * 100) : null;
  const lastActiveRaw = row.last_active_at ? new Date(String(row.last_active_at)).toISOString() : null;

  return {
    id: String(row.id),
    email: String(row.email),
    displayName: String(row.display_name ?? ''),
    avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
    role: row.role as UserRole,
    status: row.status as UserStatus,
    emailVerified: Boolean(row.email_verified_at),
    activeFacultyId: row.active_faculty_id ? String(row.active_faculty_id) : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
    lastActiveAt: lastActiveRaw,
    activeSessionsCount: Number(row.active_sessions_count ?? 0),
    completedLessonsCount: Number(row.completed_lessons_count ?? 0),
    examsCount: Number(row.exams_count ?? 0),
    avgExamScorePct,
    journeyXp: Number(row.journey_xp ?? 0),
    journeyStreak: Number(row.journey_streak ?? 0),
    bookmarksCount: Number(row.bookmarks_count ?? 0),
    notesCount: Number(row.notes_count ?? 0),
    projectsCount: Number(row.projects_count ?? 0),
  };
}

const USER_METRICS_SELECT = `
  SELECT
    u.id,
    u.email,
    COALESCE(p.display_name, '') AS display_name,
    p.avatar_url,
    u.role,
    u.status,
    u.email_verified_at,
    p.active_faculty_id,
    u.created_at,
    u.updated_at,
    GREATEST(
      COALESCE((SELECT MAX(s.last_seen_at) FROM user_sessions s WHERE s.user_id = u.id), '-infinity'::timestamptz),
      COALESCE((SELECT MAX(lp.updated_at) FROM lesson_progress lp WHERE lp.user_id = u.id), '-infinity'::timestamptz),
      COALESCE((SELECT MAX(ea.attempted_at) FROM exam_attempts ea WHERE ea.user_id = u.id), '-infinity'::timestamptz),
      COALESCE((SELECT j.updated_at FROM journey_states j WHERE j.user_id = u.id), '-infinity'::timestamptz)
    ) AS last_active_raw,
    (SELECT COUNT(*)::int FROM user_sessions s WHERE s.user_id = u.id AND s.revoked_at IS NULL AND s.expires_at > NOW()) AS active_sessions_count,
    (SELECT COUNT(*)::int FROM lesson_progress lp WHERE lp.user_id = u.id AND lp.status = 'completed') AS completed_lessons_count,
    (SELECT COUNT(*)::int FROM exam_attempts ea WHERE ea.user_id = u.id) AS exams_count,
    (SELECT COALESCE(SUM(ea.score), 0)::float8 FROM exam_attempts ea WHERE ea.user_id = u.id) AS exam_score_sum,
    (SELECT COALESCE(SUM(GREATEST(ea.total, 1)), 0)::float8 FROM exam_attempts ea WHERE ea.user_id = u.id) AS exam_max_sum,
    COALESCE((SELECT (j.progress_json->>'xp')::int FROM journey_states j WHERE j.user_id = u.id AND (j.progress_json->>'xp') ~ '^[0-9]+$'), 0) AS journey_xp,
    COALESCE((SELECT (j.progress_json->>'streak')::int FROM journey_states j WHERE j.user_id = u.id AND (j.progress_json->>'streak') ~ '^[0-9]+$'), 0) AS journey_streak,
    (SELECT COUNT(*)::int FROM lesson_bookmarks lb WHERE lb.user_id = u.id AND lb.is_deleted = FALSE) AS bookmarks_count,
    (SELECT COUNT(*)::int FROM lesson_notes ln WHERE ln.user_id = u.id AND ln.is_deleted = FALSE) AS notes_count,
    (SELECT COUNT(*)::int FROM saved_projects sp WHERE sp.user_id = u.id AND sp.is_deleted = FALSE) AS projects_count
  FROM users u
  LEFT JOIN user_profiles p ON p.user_id = u.id
`;

function normalizeLastActiveRow(row: Record<string, unknown>): Record<string, unknown> {
  const raw = row.last_active_raw;
  if (!raw || String(raw).includes('infinity')) {
    return { ...row, last_active_at: null };
  }
  return { ...row, last_active_at: raw };
}

export class PostgresAdminRepository implements AdminRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async countActiveAdmins(): Promise<number> {
    const res = await this.pool.query(
      `SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'admin' AND status = 'active'`
    );
    return Number(res.rows[0]?.cnt ?? 0);
  }

  async promoteToAdminAtomic(
    userId: string,
    allowEvenIfAdminExists: boolean
  ): Promise<AdminBootstrapResult> {
    return withTransaction(this.pool, async (client) => {
      // Advisory transaction lock guarantees atomic first-admin claim under concurrency
      await client.query(`SELECT pg_advisory_xact_lock(904271828)`);
      const targetRes = await client.query(
        `SELECT id, role, status FROM users WHERE id = $1 LIMIT 1`,
        [userId]
      );
      const target = targetRes.rows[0];
      if (!target || target.status !== 'active') {
        throw new ApiHttpError(404, 'NOT_FOUND', 'User account not found');
      }
      if (target.role === 'admin') {
        return { promoted: false, alreadyAdmin: true, lockedOut: false };
      }
      const adminCntRes = await client.query(
        `SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'admin' AND status = 'active'`
      );
      const activeAdmins = Number(adminCntRes.rows[0]?.cnt ?? 0);
      if (activeAdmins > 0 && !allowEvenIfAdminExists) {
        return { promoted: false, alreadyAdmin: false, lockedOut: true };
      }
      await client.query(
        `UPDATE users SET role = 'admin', updated_at = NOW() WHERE id = $1`,
        [userId]
      );
      return { promoted: true, alreadyAdmin: false, lockedOut: false };
    });
  }

  async getOverview(): Promise<AdminOverviewMetrics> {
    const days = buildLast14UtcDays();
    const dayIndex = new Map<string, AdminDailyTrendPoint>();
    for (const day of days) dayIndex.set(day, { day, signups: 0, exams: 0 });

    const [
      userCountsRes,
      sessionsRes,
      lessonsRes,
      examsRes,
      journeyRes,
      libraryRes,
      projectsRes,
      signupTrendRes,
      examTrendRes,
      facultyRes,
      recentUsersRes,
    ] = await Promise.all([
      this.pool.query(`
        SELECT
          COUNT(*)::int AS total_users,
          COUNT(*) FILTER (WHERE status = 'active')::int AS active_users,
          COUNT(*) FILTER (WHERE status = 'suspended')::int AS suspended_users,
          COUNT(*) FILTER (WHERE status = 'deleted')::int AS deleted_users,
          COUNT(*) FILTER (WHERE role = 'admin')::int AS admin_users,
          COUNT(*) FILTER (WHERE email_verified_at IS NOT NULL)::int AS verified_users
        FROM users
      `),
      this.pool.query(
        `SELECT COUNT(*)::int AS cnt FROM user_sessions WHERE revoked_at IS NULL AND expires_at > NOW()`
      ),
      this.pool.query(
        `SELECT COUNT(*)::int AS cnt FROM lesson_progress WHERE status = 'completed'`
      ),
      this.pool.query(`
        SELECT
          COUNT(*)::int AS cnt,
          COALESCE(SUM(score), 0)::float8 AS score_sum,
          COALESCE(SUM(GREATEST(total, 1)), 0)::float8 AS max_sum
        FROM exam_attempts
      `),
      this.pool.query(`
        SELECT COALESCE(SUM(CASE WHEN (progress_json->>'xp') ~ '^[0-9]+$' THEN (progress_json->>'xp')::int ELSE 0 END), 0)::int AS total_xp
        FROM journey_states
      `),
      this.pool.query(`
        SELECT (
          (SELECT COUNT(*)::int FROM lesson_bookmarks WHERE is_deleted = FALSE) +
          (SELECT COUNT(*)::int FROM lesson_notes WHERE is_deleted = FALSE)
        )::int AS cnt
      `),
      this.pool.query(`SELECT COUNT(*)::int AS cnt FROM saved_projects WHERE is_deleted = FALSE`),
      this.pool.query(`
        SELECT TO_CHAR(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS cnt
        FROM users
        WHERE created_at >= (NOW() AT TIME ZONE 'UTC')::date - INTERVAL '13 days'
        GROUP BY 1
      `),
      this.pool.query(`
        SELECT TO_CHAR(attempted_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day, COUNT(*)::int AS cnt
        FROM exam_attempts
        WHERE attempted_at >= (NOW() AT TIME ZONE 'UTC')::date - INTERVAL '13 days'
        GROUP BY 1
      `),
      this.pool.query(`
        SELECT
          faculty_id,
          COUNT(*)::int AS completed_lessons,
          COUNT(DISTINCT user_id)::int AS active_learners
        FROM lesson_progress
        WHERE status = 'completed'
        GROUP BY faculty_id
        ORDER BY completed_lessons DESC, active_learners DESC
      `),
      this.pool.query(`${USER_METRICS_SELECT} ORDER BY u.created_at DESC LIMIT 6`),
    ]);

    for (const r of signupTrendRes.rows) {
      const b = dayIndex.get(String(r.day));
      if (b) b.signups = Number(r.cnt ?? 0);
    }
    for (const r of examTrendRes.rows) {
      const b = dayIndex.get(String(r.day));
      if (b) b.exams = Number(r.cnt ?? 0);
    }

    const uc = userCountsRes.rows[0] ?? {};
    const totalUsers = Number(uc.total_users ?? 0);
    const adminUsers = Number(uc.admin_users ?? 0);
    const scoreSum = Number(examsRes.rows[0]?.score_sum ?? 0);
    const maxSum = Number(examsRes.rows[0]?.max_sum ?? 0);

    const facultyBreakdown: AdminFacultyMetric[] = facultyRes.rows.map((r) => ({
      facultyId: String(r.faculty_id),
      completedLessons: Number(r.completed_lessons ?? 0),
      activeLearners: Number(r.active_learners ?? 0),
    }));

    return {
      totals: {
        totalUsers,
        activeUsers: Number(uc.active_users ?? 0),
        suspendedUsers: Number(uc.suspended_users ?? 0),
        adminUsers,
        verifiedUsers: Number(uc.verified_users ?? 0),
        activeSessions: Number(sessionsRes.rows[0]?.cnt ?? 0),
        totalCompletedLessons: Number(lessonsRes.rows[0]?.cnt ?? 0),
        totalExamAttempts: Number(examsRes.rows[0]?.cnt ?? 0),
        avgExamScorePct: maxSum > 0 ? Math.round((scoreSum / maxSum) * 100) : null,
        totalJourneyXp: Number(journeyRes.rows[0]?.total_xp ?? 0),
        totalLibraryItems: Number(libraryRes.rows[0]?.cnt ?? 0),
        totalSavedProjects: Number(projectsRes.rows[0]?.cnt ?? 0),
      },
      dailyTrend14d: days.map((d) => dayIndex.get(d)!),
      facultyBreakdown,
      roleDistribution: {
        student: Math.max(0, totalUsers - adminUsers),
        admin: adminUsers,
      },
      statusDistribution: {
        active: Number(uc.active_users ?? 0),
        suspended: Number(uc.suspended_users ?? 0),
        deleted: Number(uc.deleted_users ?? 0),
      },
      recentUsers: recentUsersRes.rows.map((r) => mapAdminUserRow(normalizeLastActiveRow(r))),
    };
  }

  async listUsers(query: AdminUserListQuery): Promise<{ users: AdminUserRow[]; total: number }> {
    const where: string[] = [];
    const params: unknown[] = [];
    let idx = 1;

    if (query.search && query.search.trim()) {
      params.push(`%${query.search.trim().toLowerCase()}%`);
      where.push(`(LOWER(u.email) LIKE $${idx} OR LOWER(COALESCE(p.display_name, '')) LIKE $${idx})`);
      idx += 1;
    }
    if (query.role && query.role !== 'all') {
      params.push(query.role);
      where.push(`u.role = $${idx}`);
      idx += 1;
    }
    if (query.status && query.status !== 'all') {
      params.push(query.status);
      where.push(`u.status = $${idx}`);
      idx += 1;
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const orderByMap: Record<NonNullable<AdminUserListQuery['sort']>, string> = {
      newest: 'u.created_at DESC',
      oldest: 'u.created_at ASC',
      xp: 'journey_xp DESC, completed_lessons_count DESC',
      lessons: 'completed_lessons_count DESC, journey_xp DESC',
      email: 'u.email ASC',
    };
    const orderSql = orderByMap[query.sort ?? 'newest'] ?? 'u.created_at DESC';

    const countRes = await this.pool.query(
      `SELECT COUNT(*)::int AS cnt FROM users u LEFT JOIN user_profiles p ON p.user_id = u.id ${whereSql}`,
      params
    );
    const total = Number(countRes.rows[0]?.cnt ?? 0);

    const listParams = [...params, query.limit, query.offset];
    const rowsRes = await this.pool.query(
      `${USER_METRICS_SELECT} ${whereSql} ORDER BY ${orderSql} LIMIT $${idx} OFFSET $${idx + 1}`,
      listParams
    );

    return {
      users: rowsRes.rows.map((r) => mapAdminUserRow(normalizeLastActiveRow(r))),
      total,
    };
  }

  async updateUser(
    actorUserId: string,
    targetUserId: string,
    patch: AdminUserUpdatePatch
  ): Promise<{ user: AdminUserRow; revokedSessions: number }> {
    let revokedSessions = 0;
    await withTransaction(this.pool, async (client) => {
      const targetRes = await client.query(
        `SELECT id, role, status, email_verified_at FROM users WHERE id = $1 FOR UPDATE`,
        [targetUserId]
      );
      const target = targetRes.rows[0];
      if (!target || target.status === 'deleted') {
        throw new ApiHttpError(404, 'NOT_FOUND', 'User account not found');
      }

      if (actorUserId === targetUserId) {
        if (patch.role !== undefined && patch.role !== target.role) {
          throw new ApiHttpError(409, 'CONFLICT', 'You cannot change your own administrator role');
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
        const cntRes = await client.query(
          `SELECT COUNT(*)::int AS cnt FROM users WHERE role = 'admin' AND status = 'active'`
        );
        if (Number(cntRes.rows[0]?.cnt ?? 0) <= 1) {
          throw new ApiHttpError(
            409,
            'CONFLICT',
            'Cannot demote or suspend the last active administrator'
          );
        }
      }

      const sets: string[] = [];
      const vals: unknown[] = [targetUserId];
      let pIdx = 2;
      if (patch.role !== undefined) {
        sets.push(`role = $${pIdx}`);
        vals.push(patch.role);
        pIdx += 1;
      }
      if (patch.status !== undefined) {
        sets.push(`status = $${pIdx}`);
        vals.push(patch.status);
        pIdx += 1;
      }
      if (patch.emailVerified !== undefined) {
        sets.push(
          patch.emailVerified
            ? `email_verified_at = COALESCE(email_verified_at, NOW())`
            : `email_verified_at = NULL`
        );
      }
      if (sets.length > 0) {
        sets.push(`updated_at = NOW()`);
        await client.query(`UPDATE users SET ${sets.join(', ')} WHERE id = $1`, vals);
      }

      if (patch.displayName !== undefined) {
        await client.query(
          `INSERT INTO user_profiles (user_id, display_name, updated_at)
           VALUES ($1, $2, NOW())
           ON CONFLICT (user_id) DO UPDATE SET display_name = EXCLUDED.display_name, updated_at = NOW()`,
          [targetUserId, patch.displayName]
        );
      }

      if (patch.status === 'suspended') {
        const rev = await client.query(
          `UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`,
          [targetUserId]
        );
        revokedSessions = rev.rowCount ?? 0;
      }
    });

    const refreshed = await this.pool.query(`${USER_METRICS_SELECT} WHERE u.id = $1 LIMIT 1`, [
      targetUserId,
    ]);
    if (!refreshed.rows[0]) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'User account not found after update');
    }
    return {
      user: mapAdminUserRow(normalizeLastActiveRow(refreshed.rows[0])),
      revokedSessions,
    };
  }

  async revokeUserSessions(targetUserId: string): Promise<number> {
    const exists = await this.pool.query(`SELECT id FROM users WHERE id = $1 LIMIT 1`, [
      targetUserId,
    ]);
    if (!exists.rows[0]) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'User account not found');
    }
    const res = await this.pool.query(
      `UPDATE user_sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`,
      [targetUserId]
    );
    return res.rowCount ?? 0;
  }

  async listAuditLogs(query: {
    outcome?: 'all' | 'ok' | 'denied' | 'error';
    search?: string;
    limit: number;
  }): Promise<AdminAuditLogEntry[]> {
    const where: string[] = [];
    const params: unknown[] = [];
    let idx = 1;
    if (query.outcome && query.outcome !== 'all') {
      params.push(query.outcome);
      where.push(`a.outcome = $${idx}`);
      idx += 1;
    }
    if (query.search && query.search.trim()) {
      params.push(`%${query.search.trim().toLowerCase()}%`);
      where.push(`(LOWER(a.action) LIKE $${idx} OR LOWER(COALESCE(u.email, '')) LIKE $${idx})`);
      idx += 1;
    }
    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    params.push(query.limit);
    const res = await this.pool.query(
      `SELECT a.id, a.actor_user_id, u.email AS actor_email, a.action, a.outcome, a.metadata_redacted, a.created_at
       FROM audit_logs a
       LEFT JOIN users u ON u.id = a.actor_user_id
       ${whereSql}
       ORDER BY a.created_at DESC
       LIMIT $${idx}`,
      params
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      actorUserId: r.actor_user_id ? String(r.actor_user_id) : null,
      actorEmail: r.actor_email ? String(r.actor_email) : null,
      action: String(r.action),
      outcome: r.outcome as 'ok' | 'denied' | 'error',
      metadataRedacted:
        r.metadata_redacted && typeof r.metadata_redacted === 'object'
          ? (r.metadata_redacted as Record<string, string | number | boolean | null>)
          : {},
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
}
