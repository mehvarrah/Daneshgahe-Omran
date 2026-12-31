export type NotificationCategory =
  | 'announcement'
  | 'academic'
  | 'exam'
  | 'security'
  | 'system';

export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export type NotificationStatusFilter = 'all' | 'unread' | 'archived';

export type BroadcastAudience = 'all' | 'students' | 'admins' | 'user';

export interface NotificationRecord {
  id: string;
  userId: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
  actionRoute: string | null;
  actionLabelFa: string | null;
  actionLabelEn: string | null;
  dedupeKey: string | null;
  batchId: string | null;
  senderUserId: string | null;
  readAt: string | null;
  archivedAt: string | null;
  createdAt: string;
}

export interface CreateNotificationInput {
  userId: string;
  category: NotificationCategory;
  priority?: NotificationPriority;
  titleFa: string;
  titleEn?: string;
  bodyFa: string;
  bodyEn?: string;
  actionRoute?: string | null;
  actionLabelFa?: string | null;
  actionLabelEn?: string | null;
  dedupeKey?: string | null;
  batchId?: string | null;
  senderUserId?: string | null;
}

export interface ListNotificationsQuery {
  category?: 'all' | NotificationCategory;
  status?: NotificationStatusFilter;
  search?: string;
  limit: number;
  offset: number;
}

export interface NotificationListResult {
  notifications: NotificationRecord[];
  total: number;
  unreadCount: number;
}

export interface BroadcastInput {
  senderUserId: string;
  audience: BroadcastAudience;
  targetUserId?: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  titleFa: string;
  titleEn?: string;
  bodyFa: string;
  bodyEn?: string;
  actionRoute?: string | null;
  actionLabelFa?: string | null;
  actionLabelEn?: string | null;
}

export interface BroadcastBatchSummary {
  batchId: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  recipientCount: number;
  readCount: number;
  senderEmail: string | null;
  createdAt: string;
}

export interface NotificationsRepository {
  createForUser(input: CreateNotificationInput): Promise<{
    notification: NotificationRecord;
    created: boolean;
  }>;
  broadcast(input: BroadcastInput): Promise<{
    batchId: string;
    recipientCount: number;
    notifications: NotificationRecord[];
  }>;
  listForUser(userId: string, query: ListNotificationsQuery): Promise<NotificationListResult>;
  countUnread(userId: string): Promise<number>;
  updateForUser(
    userId: string,
    notificationId: string,
    patch: { read?: boolean; archived?: boolean }
  ): Promise<NotificationRecord | null>;
  markAllReadForUser(userId: string, category?: NotificationCategory): Promise<number>;
  deleteForUser(userId: string, notificationId: string): Promise<boolean>;
  clearReadForUser(userId: string): Promise<number>;
  listBroadcastBatches(limit: number): Promise<BroadcastBatchSummary[]>;
}

/**
 * Strictly allows only safe in-app SPA routes (starting with `#/` or `/`, never `//`, `javascript:`, `data:`, or external hosts).
 */
export function isSafeInternalActionRoute(route: string | null | undefined): boolean {
  if (route === null || route === undefined || route === '') return true;
  const trimmed = route.trim();
  if (trimmed.length > 200) return false;
  if (/[\r\n\0]/.test(trimmed)) return false;
  if (trimmed.startsWith('//')) return false;
  if (trimmed.startsWith('#/')) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('/\\')) return true;
  return false;
}
