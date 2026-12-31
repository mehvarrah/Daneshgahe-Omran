import crypto from 'node:crypto';
import type { Pool } from 'pg';
import { ApiHttpError } from '../../http/errors.ts';
import type {
  BroadcastBatchSummary,
  BroadcastInput,
  CreateNotificationInput,
  ListNotificationsQuery,
  NotificationCategory,
  NotificationListResult,
  NotificationPriority,
  NotificationRecord,
  NotificationsRepository,
} from './types.ts';

function mapNotificationRow(row: Record<string, unknown>): NotificationRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    category: row.category as NotificationCategory,
    priority: row.priority as NotificationPriority,
    titleFa: String(row.title_fa),
    titleEn: String(row.title_en ?? ''),
    bodyFa: String(row.body_fa),
    bodyEn: String(row.body_en ?? ''),
    actionRoute: row.action_route ? String(row.action_route) : null,
    actionLabelFa: row.action_label_fa ? String(row.action_label_fa) : null,
    actionLabelEn: row.action_label_en ? String(row.action_label_en) : null,
    dedupeKey: row.dedupe_key ? String(row.dedupe_key) : null,
    batchId: row.batch_id ? String(row.batch_id) : null,
    senderUserId: row.sender_user_id ? String(row.sender_user_id) : null,
    readAt: row.read_at ? new Date(String(row.read_at)).toISOString() : null,
    archivedAt: row.archived_at ? new Date(String(row.archived_at)).toISOString() : null,
    createdAt: new Date(String(row.created_at)).toISOString(),
  };
}

export class PostgresNotificationsRepository implements NotificationsRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async createForUser(
    input: CreateNotificationInput
  ): Promise<{ notification: NotificationRecord; created: boolean }> {
    if (input.dedupeKey) {
      const existing = await this.pool.query(
        `SELECT * FROM user_notifications WHERE user_id = $1 AND dedupe_key = $2 LIMIT 1`,
        [input.userId, input.dedupeKey]
      );
      if (existing.rows[0]) {
        return { notification: mapNotificationRow(existing.rows[0]), created: false };
      }
    }

    const res = await this.pool.query(
      `INSERT INTO user_notifications (
        user_id, category, priority, title_fa, title_en, body_fa, body_en,
        action_route, action_label_fa, action_label_en, dedupe_key, batch_id, sender_user_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      ON CONFLICT (user_id, dedupe_key) WHERE dedupe_key IS NOT NULL DO NOTHING
      RETURNING *`,
      [
        input.userId,
        input.category,
        input.priority ?? 'normal',
        input.titleFa.trim(),
        (input.titleEn ?? '').trim(),
        input.bodyFa.trim(),
        (input.bodyEn ?? '').trim(),
        input.actionRoute ?? null,
        input.actionLabelFa ?? null,
        input.actionLabelEn ?? null,
        input.dedupeKey ?? null,
        input.batchId ?? null,
        input.senderUserId ?? null,
      ]
    );

    if (res.rows[0]) {
      return { notification: mapNotificationRow(res.rows[0]), created: true };
    }

    // Conflict raced with another writer on the same dedupe_key
    const fallback = await this.pool.query(
      `SELECT * FROM user_notifications WHERE user_id = $1 AND dedupe_key = $2 LIMIT 1`,
      [input.userId, input.dedupeKey]
    );
    if (!fallback.rows[0]) {
      throw new ApiHttpError(500, 'INTERNAL_ERROR', 'Failed to persist notification');
    }
    return { notification: mapNotificationRow(fallback.rows[0]), created: false };
  }

  async broadcast(input: BroadcastInput): Promise<{
    batchId: string;
    recipientCount: number;
    notifications: NotificationRecord[];
  }> {
    let targetQuery = `SELECT id FROM users WHERE status = 'active'`;
    const targetParams: unknown[] = [];
    if (input.audience === 'students') {
      targetQuery += ` AND role = 'student'`;
    } else if (input.audience === 'admins') {
      targetQuery += ` AND role = 'admin'`;
    } else if (input.audience === 'user') {
      if (!input.targetUserId) {
        throw new ApiHttpError(400, 'VALIDATION_ERROR', 'Target user ID is required');
      }
      targetQuery += ` AND id = $1`;
      targetParams.push(input.targetUserId);
    }

    const targetsRes = await this.pool.query(targetQuery, targetParams);
    const targetIds = targetsRes.rows.map((r) => String(r.id));
    if (input.audience === 'user' && targetIds.length === 0) {
      throw new ApiHttpError(404, 'NOT_FOUND', 'Target active user account not found');
    }

    const batchId = crypto.randomUUID();
    if (targetIds.length === 0) {
      return { batchId, recipientCount: 0, notifications: [] };
    }

    const inserted = await this.pool.query(
      `INSERT INTO user_notifications (
        user_id, category, priority, title_fa, title_en, body_fa, body_en,
        action_route, action_label_fa, action_label_en, batch_id, sender_user_id
      )
      SELECT
        uid, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12
      FROM UNNEST($1::uuid[]) AS uid
      RETURNING *`,
      [
        targetIds,
        input.category,
        input.priority,
        input.titleFa.trim(),
        (input.titleEn ?? '').trim(),
        input.bodyFa.trim(),
        (input.bodyEn ?? '').trim(),
        input.actionRoute ?? null,
        input.actionLabelFa ?? null,
        input.actionLabelEn ?? null,
        batchId,
        input.senderUserId,
      ]
    );

    const notifications = inserted.rows.map(mapNotificationRow);
    return {
      batchId,
      recipientCount: notifications.length,
      notifications,
    };
  }

  async countUnread(userId: string): Promise<number> {
    const res = await this.pool.query(
      `SELECT COUNT(*)::int AS cnt FROM user_notifications
       WHERE user_id = $1 AND read_at IS NULL AND archived_at IS NULL`,
      [userId]
    );
    return Number(res.rows[0]?.cnt ?? 0);
  }

  async listForUser(userId: string, query: ListNotificationsQuery): Promise<NotificationListResult> {
    const where: string[] = ['user_id = $1'];
    const params: unknown[] = [userId];
    let idx = 2;

    const status = query.status ?? 'all';
    if (status === 'archived') {
      where.push('archived_at IS NOT NULL');
    } else if (status === 'unread') {
      where.push('read_at IS NULL AND archived_at IS NULL');
    } else {
      where.push('archived_at IS NULL');
    }

    if (query.category && query.category !== 'all') {
      params.push(query.category);
      where.push(`category = $${idx}`);
      idx += 1;
    }

    if (query.search && query.search.trim()) {
      params.push(`%${query.search.trim().toLowerCase()}%`);
      where.push(
        `(LOWER(title_fa) LIKE $${idx} OR LOWER(title_en) LIKE $${idx} OR LOWER(body_fa) LIKE $${idx} OR LOWER(body_en) LIKE $${idx})`
      );
      idx += 1;
    }

    const whereSql = `WHERE ${where.join(' AND ')}`;
    const [countRes, unreadCount, rowsRes] = await Promise.all([
      this.pool.query(`SELECT COUNT(*)::int AS cnt FROM user_notifications ${whereSql}`, params),
      this.countUnread(userId),
      this.pool.query(
        `SELECT * FROM user_notifications ${whereSql} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
        [...params, query.limit, query.offset]
      ),
    ]);

    return {
      notifications: rowsRes.rows.map(mapNotificationRow),
      total: Number(countRes.rows[0]?.cnt ?? 0),
      unreadCount,
    };
  }

  async updateForUser(
    userId: string,
    notificationId: string,
    patch: { read?: boolean; archived?: boolean }
  ): Promise<NotificationRecord | null> {
    const sets: string[] = [];
    if (patch.read !== undefined) {
      sets.push(patch.read ? `read_at = COALESCE(read_at, NOW())` : `read_at = NULL`);
    }
    if (patch.archived !== undefined) {
      if (patch.archived) {
        sets.push(`archived_at = COALESCE(archived_at, NOW())`);
        if (patch.read === undefined) {
          sets.push(`read_at = COALESCE(read_at, NOW())`);
        }
      } else {
        sets.push(`archived_at = NULL`);
      }
    }
    if (sets.length === 0) return null;

    const res = await this.pool.query(
      `UPDATE user_notifications SET ${sets.join(', ')}
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [notificationId, userId]
    );
    return res.rows[0] ? mapNotificationRow(res.rows[0]) : null;
  }

  async markAllReadForUser(userId: string, category?: NotificationCategory): Promise<number> {
    const params: unknown[] = [userId];
    let sql = `UPDATE user_notifications SET read_at = NOW()
               WHERE user_id = $1 AND read_at IS NULL AND archived_at IS NULL`;
    if (category) {
      params.push(category);
      sql += ` AND category = $2`;
    }
    const res = await this.pool.query(sql, params);
    return res.rowCount ?? 0;
  }

  async deleteForUser(userId: string, notificationId: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM user_notifications WHERE id = $1 AND user_id = $2`,
      [notificationId, userId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async clearReadForUser(userId: string): Promise<number> {
    const res = await this.pool.query(
      `DELETE FROM user_notifications WHERE user_id = $1 AND (read_at IS NOT NULL OR archived_at IS NOT NULL)`,
      [userId]
    );
    return res.rowCount ?? 0;
  }

  async listBroadcastBatches(limit: number): Promise<BroadcastBatchSummary[]> {
    const res = await this.pool.query(
      `SELECT
        n.batch_id,
        (ARRAY_AGG(n.category ORDER BY n.created_at ASC))[1] AS category,
        (ARRAY_AGG(n.priority ORDER BY n.created_at ASC))[1] AS priority,
        (ARRAY_AGG(n.title_fa ORDER BY n.created_at ASC))[1] AS title_fa,
        (ARRAY_AGG(n.title_en ORDER BY n.created_at ASC))[1] AS title_en,
        (ARRAY_AGG(n.body_fa ORDER BY n.created_at ASC))[1] AS body_fa,
        COUNT(*)::int AS recipient_count,
        COUNT(*) FILTER (WHERE n.read_at IS NOT NULL)::int AS read_count,
        MAX(u.email) AS sender_email,
        MIN(n.created_at) AS created_at
      FROM user_notifications n
      LEFT JOIN users u ON u.id = n.sender_user_id
      WHERE n.batch_id IS NOT NULL
      GROUP BY n.batch_id
      ORDER BY MIN(n.created_at) DESC
      LIMIT $1`,
      [limit]
    );

    return res.rows.map((r) => ({
      batchId: String(r.batch_id),
      category: r.category as NotificationCategory,
      priority: r.priority as NotificationPriority,
      titleFa: String(r.title_fa),
      titleEn: String(r.title_en ?? ''),
      bodyFa: String(r.body_fa),
      recipientCount: Number(r.recipient_count ?? 0),
      readCount: Number(r.read_count ?? 0),
      senderEmail: r.sender_email ? String(r.sender_email) : null,
      createdAt: new Date(String(r.created_at)).toISOString(),
    }));
  }
}
