import crypto from 'node:crypto';
import { ApiHttpError } from '../../http/errors.ts';
import type { InMemoryAuthRepository } from '../auth/memory_repo.ts';
import type {
  BroadcastBatchSummary,
  BroadcastInput,
  CreateNotificationInput,
  ListNotificationsQuery,
  NotificationCategory,
  NotificationListResult,
  NotificationRecord,
  NotificationsRepository,
} from './types.ts';

function normalizePersianSearch(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ');
}

export interface NotificationsSnapshot {
  records: NotificationRecord[];
}

export class InMemoryNotificationsRepository implements NotificationsRepository {
  private readonly authRepo: InMemoryAuthRepository;
  private readonly records = new Map<string, NotificationRecord>();
  private readonly dedupeIndex = new Map<string, string>();

  constructor(deps: { authRepo: InMemoryAuthRepository }) {
    this.authRepo = deps.authRepo;
  }

  exportSnapshot(): NotificationsSnapshot {
    return {
      records: Array.from(this.records.values()).map((r) => ({ ...r })),
    };
  }

  importSnapshot(snapshot: NotificationsSnapshot | undefined | null): void {
    this.records.clear();
    this.dedupeIndex.clear();
    if (!snapshot || !Array.isArray(snapshot.records)) return;
    for (const raw of snapshot.records) {
      if (!raw || typeof raw.id !== 'string' || typeof raw.userId !== 'string') continue;
      const copy: NotificationRecord = {
        id: raw.id,
        userId: raw.userId,
        category: raw.category,
        priority: raw.priority ?? 'normal',
        titleFa: String(raw.titleFa ?? ''),
        titleEn: String(raw.titleEn ?? ''),
        bodyFa: String(raw.bodyFa ?? ''),
        bodyEn: String(raw.bodyEn ?? ''),
        actionRoute: raw.actionRoute ?? null,
        actionLabelFa: raw.actionLabelFa ?? null,
        actionLabelEn: raw.actionLabelEn ?? null,
        dedupeKey: raw.dedupeKey ?? null,
        batchId: raw.batchId ?? null,
        senderUserId: raw.senderUserId ?? null,
        readAt: raw.readAt ?? null,
        archivedAt: raw.archivedAt ?? null,
        createdAt: raw.createdAt ?? new Date().toISOString(),
      };
      this.records.set(copy.id, copy);
      if (copy.dedupeKey) {
        this.dedupeIndex.set(`${copy.userId}:${copy.dedupeKey}`, copy.id);
      }
    }
  }

  async createForUser(
    input: CreateNotificationInput
  ): Promise<{ notification: NotificationRecord; created: boolean }> {
    const dedupeComposite = input.dedupeKey ? `${input.userId}:${input.dedupeKey}` : null;
    if (dedupeComposite) {
      const existingId = this.dedupeIndex.get(dedupeComposite);
      if (existingId) {
        const existing = this.records.get(existingId);
        if (existing) {
          return { notification: { ...existing }, created: false };
        }
      }
    }

    const record: NotificationRecord = {
      id: crypto.randomUUID(),
      userId: input.userId,
      category: input.category,
      priority: input.priority ?? 'normal',
      titleFa: input.titleFa.trim(),
      titleEn: (input.titleEn ?? '').trim(),
      bodyFa: input.bodyFa.trim(),
      bodyEn: (input.bodyEn ?? '').trim(),
      actionRoute: input.actionRoute ?? null,
      actionLabelFa: input.actionLabelFa ?? null,
      actionLabelEn: input.actionLabelEn ?? null,
      dedupeKey: input.dedupeKey ?? null,
      batchId: input.batchId ?? null,
      senderUserId: input.senderUserId ?? null,
      readAt: null,
      archivedAt: null,
      createdAt: new Date().toISOString(),
    };
    this.records.set(record.id, record);
    if (dedupeComposite) {
      this.dedupeIndex.set(dedupeComposite, record.id);
    }
    return { notification: { ...record }, created: true };
  }

  async broadcast(input: BroadcastInput): Promise<{
    batchId: string;
    recipientCount: number;
    notifications: NotificationRecord[];
  }> {
    const allUsers = this.authRepo.listAllUsersForAdmin();
    let targets = allUsers.filter((u) => u.status === 'active');

    if (input.audience === 'students') {
      targets = targets.filter((u) => u.role === 'student');
    } else if (input.audience === 'admins') {
      targets = targets.filter((u) => u.role === 'admin');
    } else if (input.audience === 'user') {
      if (!input.targetUserId) {
        throw new ApiHttpError(400, 'VALIDATION_ERROR', 'Target user ID is required for single-user notifications');
      }
      const found = targets.find((u) => u.id === input.targetUserId);
      if (!found) {
        throw new ApiHttpError(404, 'NOT_FOUND', 'Target active user account not found');
      }
      targets = [found];
    }

    const batchId = crypto.randomUUID();
    const created: NotificationRecord[] = [];
    for (const user of targets) {
      const res = await this.createForUser({
        userId: user.id,
        category: input.category,
        priority: input.priority,
        titleFa: input.titleFa,
        titleEn: input.titleEn,
        bodyFa: input.bodyFa,
        bodyEn: input.bodyEn,
        actionRoute: input.actionRoute ?? null,
        actionLabelFa: input.actionLabelFa ?? null,
        actionLabelEn: input.actionLabelEn ?? null,
        batchId,
        senderUserId: input.senderUserId,
      });
      created.push(res.notification);
    }

    return {
      batchId,
      recipientCount: created.length,
      notifications: created,
    };
  }

  async countUnread(userId: string): Promise<number> {
    let count = 0;
    for (const rec of this.records.values()) {
      if (rec.userId === userId && rec.readAt === null && rec.archivedAt === null) {
        count += 1;
      }
    }
    return count;
  }

  async listForUser(userId: string, query: ListNotificationsQuery): Promise<NotificationListResult> {
    let unreadCount = 0;
    const mine: NotificationRecord[] = [];
    for (const rec of this.records.values()) {
      if (rec.userId !== userId) continue;
      if (rec.readAt === null && rec.archivedAt === null) unreadCount += 1;
      mine.push(rec);
    }

    const status = query.status ?? 'all';
    const category = query.category ?? 'all';
    const searchNorm = query.search ? normalizePersianSearch(query.search) : '';

    const filtered = mine.filter((rec) => {
      if (status === 'archived') {
        if (rec.archivedAt === null) return false;
      } else if (status === 'unread') {
        if (rec.readAt !== null || rec.archivedAt !== null) return false;
      } else {
        // 'all' inbox excludes archived items
        if (rec.archivedAt !== null) return false;
      }
      if (category !== 'all' && rec.category !== category) return false;
      if (searchNorm) {
        const hay = normalizePersianSearch(
          `${rec.titleFa} ${rec.titleEn} ${rec.bodyFa} ${rec.bodyEn}`
        );
        if (!hay.includes(searchNorm)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

    const total = filtered.length;
    const page = filtered.slice(query.offset, query.offset + query.limit).map((r) => ({ ...r }));
    return {
      notifications: page,
      total,
      unreadCount,
    };
  }

  async updateForUser(
    userId: string,
    notificationId: string,
    patch: { read?: boolean; archived?: boolean }
  ): Promise<NotificationRecord | null> {
    const rec = this.records.get(notificationId);
    if (!rec || rec.userId !== userId) return null;
    const nowIso = new Date().toISOString();
    if (patch.read !== undefined) {
      rec.readAt = patch.read ? rec.readAt ?? nowIso : null;
    }
    if (patch.archived !== undefined) {
      rec.archivedAt = patch.archived ? rec.archivedAt ?? nowIso : null;
      if (patch.archived && !rec.readAt) {
        rec.readAt = nowIso;
      }
    }
    return { ...rec };
  }

  async markAllReadForUser(userId: string, category?: NotificationCategory): Promise<number> {
    const nowIso = new Date().toISOString();
    let count = 0;
    for (const rec of this.records.values()) {
      if (rec.userId !== userId) continue;
      if (rec.archivedAt !== null || rec.readAt !== null) continue;
      if (category && rec.category !== category) continue;
      rec.readAt = nowIso;
      count += 1;
    }
    return count;
  }

  async deleteForUser(userId: string, notificationId: string): Promise<boolean> {
    const rec = this.records.get(notificationId);
    if (!rec || rec.userId !== userId) return false;
    this.records.delete(notificationId);
    if (rec.dedupeKey) {
      this.dedupeIndex.delete(`${rec.userId}:${rec.dedupeKey}`);
    }
    return true;
  }

  async clearReadForUser(userId: string): Promise<number> {
    let deleted = 0;
    for (const [id, rec] of this.records.entries()) {
      if (rec.userId !== userId) continue;
      if (rec.readAt === null && rec.archivedAt === null) continue;
      this.records.delete(id);
      if (rec.dedupeKey) {
        this.dedupeIndex.delete(`${rec.userId}:${rec.dedupeKey}`);
      }
      deleted += 1;
    }
    return deleted;
  }

  purgeUser(userId: string): void {
    for (const [id, rec] of this.records.entries()) {
      if (rec.userId === userId) {
        this.records.delete(id);
        if (rec.dedupeKey) {
          this.dedupeIndex.delete(`${rec.userId}:${rec.dedupeKey}`);
        }
      } else if (rec.senderUserId === userId) {
        rec.senderUserId = null;
      }
    }
  }

  async listBroadcastBatches(limit: number): Promise<BroadcastBatchSummary[]> {
    const usersById = new Map(
      this.authRepo.listAllUsersForAdmin().map((u) => [u.id, u.email])
    );
    const byBatch = new Map<
      string,
      {
        sample: NotificationRecord;
        recipientCount: number;
        readCount: number;
      }
    >();

    for (const rec of this.records.values()) {
      if (!rec.batchId) continue;
      const existing = byBatch.get(rec.batchId);
      if (!existing) {
        byBatch.set(rec.batchId, {
          sample: rec,
          recipientCount: 1,
          readCount: rec.readAt ? 1 : 0,
        });
      } else {
        existing.recipientCount += 1;
        if (rec.readAt) existing.readCount += 1;
      }
    }

    const list: BroadcastBatchSummary[] = Array.from(byBatch.entries()).map(
      ([batchId, entry]) => ({
        batchId,
        category: entry.sample.category,
        priority: entry.sample.priority,
        titleFa: entry.sample.titleFa,
        titleEn: entry.sample.titleEn,
        bodyFa: entry.sample.bodyFa,
        recipientCount: entry.recipientCount,
        readCount: entry.readCount,
        senderEmail: entry.sample.senderUserId
          ? usersById.get(entry.sample.senderUserId) ?? null
          : null,
        createdAt: entry.sample.createdAt,
      })
    );

    list.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return list.slice(0, limit);
  }
}
