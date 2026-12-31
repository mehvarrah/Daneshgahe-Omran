import type { NotificationRecord } from './types.ts';

export type NotificationStreamEvent =
  | { type: 'notification:created'; notification: NotificationRecord }
  | { type: 'notification:updated'; notification: NotificationRecord }
  | { type: 'notification:deleted'; notificationId: string }
  | { type: 'notification:bulk_sync'; reason: 'mark_all_read' | 'clear_read' };

export type NotificationListener = (event: NotificationStreamEvent) => void;

const MAX_CONNECTIONS_PER_USER = 6;

/**
 * Real-time per-user pub/sub event bus powering Server-Sent Events (SSE)
 * for instant notification delivery across open devices/tabs.
 */
export class NotificationEventBus {
  private readonly listeners = new Map<string, Set<NotificationListener>>();

  subscribe(userId: string, listener: NotificationListener): (() => void) | null {
    let bucket = this.listeners.get(userId);
    if (!bucket) {
      bucket = new Set<NotificationListener>();
      this.listeners.set(userId, bucket);
    }
    if (bucket.size >= MAX_CONNECTIONS_PER_USER) {
      return null;
    }
    bucket.add(listener);
    return () => {
      const current = this.listeners.get(userId);
      if (!current) return;
      current.delete(listener);
      if (current.size === 0) {
        this.listeners.delete(userId);
      }
    };
  }

  publish(userId: string, event: NotificationStreamEvent): void {
    const bucket = this.listeners.get(userId);
    if (!bucket || bucket.size === 0) return;
    for (const fn of bucket) {
      try {
        fn(event);
      } catch {
        // Never allow a single broken subscriber to block other recipients
      }
    }
  }

  publishBatch(notifications: readonly NotificationRecord[]): void {
    for (const n of notifications) {
      this.publish(n.userId, { type: 'notification:created', notification: n });
    }
  }

  getSubscriberCount(userId?: string): number {
    if (userId) return this.listeners.get(userId)?.size ?? 0;
    let total = 0;
    for (const bucket of this.listeners.values()) total += bucket.size;
    return total;
  }
}
