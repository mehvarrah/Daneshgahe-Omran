import type { NotificationEventBus } from './event_bus.ts';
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

export class NotificationsService {
  readonly repo: NotificationsRepository;
  readonly bus: NotificationEventBus;

  constructor(deps: { repo: NotificationsRepository; bus: NotificationEventBus }) {
    this.repo = deps.repo;
    this.bus = deps.bus;
  }

  async sendToUser(input: CreateNotificationInput): Promise<NotificationRecord> {
    const res = await this.repo.createForUser(input);
    if (res.created) {
      this.bus.publish(input.userId, {
        type: 'notification:created',
        notification: res.notification,
      });
    }
    return res.notification;
  }

  async broadcast(input: BroadcastInput): Promise<{
    batchId: string;
    recipientCount: number;
  }> {
    const res = await this.repo.broadcast(input);
    this.bus.publishBatch(res.notifications);
    return {
      batchId: res.batchId,
      recipientCount: res.recipientCount,
    };
  }

  listForUser(userId: string, query: ListNotificationsQuery): Promise<NotificationListResult> {
    return this.repo.listForUser(userId, query);
  }

  countUnread(userId: string): Promise<number> {
    return this.repo.countUnread(userId);
  }

  async updateForUser(
    userId: string,
    notificationId: string,
    patch: { read?: boolean; archived?: boolean }
  ): Promise<NotificationRecord | null> {
    const updated = await this.repo.updateForUser(userId, notificationId, patch);
    if (updated) {
      this.bus.publish(userId, {
        type: 'notification:updated',
        notification: updated,
      });
    }
    return updated;
  }

  async markAllReadForUser(userId: string, category?: NotificationCategory): Promise<number> {
    const count = await this.repo.markAllReadForUser(userId, category);
    if (count > 0) {
      this.bus.publish(userId, {
        type: 'notification:bulk_sync',
        reason: 'mark_all_read',
      });
    }
    return count;
  }

  async deleteForUser(userId: string, notificationId: string): Promise<boolean> {
    const deleted = await this.repo.deleteForUser(userId, notificationId);
    if (deleted) {
      this.bus.publish(userId, {
        type: 'notification:deleted',
        notificationId,
      });
    }
    return deleted;
  }

  async clearReadForUser(userId: string): Promise<number> {
    const count = await this.repo.clearReadForUser(userId);
    if (count > 0) {
      this.bus.publish(userId, {
        type: 'notification:bulk_sync',
        reason: 'clear_read',
      });
    }
    return count;
  }

  listBroadcastBatches(limit: number): Promise<BroadcastBatchSummary[]> {
    return this.repo.listBroadcastBatches(limit);
  }

  /**
   * Automatic welcome notification on first sign-up (idempotent via dedupeKey).
   */
  async notifyWelcome(userId: string, displayName?: string): Promise<void> {
    const greeting = displayName?.trim() ? `${displayName.trim()} عزیز، ` : '';
    await this.sendToUser({
      userId,
      category: 'system',
      priority: 'normal',
      titleFa: 'به دانشگاه عمران خوش آمدید',
      titleEn: 'Welcome to Civil Engineering University',
      bodyFa: `${greeting}حساب کاربری شما آماده است. پیشرفت درس‌ها، آزمون‌ها، مسیر یادگیری و پروژه‌های سازه‌ای شما از این پس به‌صورت خودکار ذخیره می‌شوند.`,
      bodyEn:
        'Your university account is ready. Lessons, exams, learning journey progress, and structural projects now sync automatically.',
      actionRoute: '#/journey',
      actionLabelFa: 'شروع مسیر یادگیری',
      actionLabelEn: 'Start Learning Journey',
      dedupeKey: 'welcome_v1',
    });
  }

  /**
   * Automatic high-priority security notification whenever a password is changed.
   */
  async notifyPasswordChanged(userId: string, revokedSessionsCount: number): Promise<void> {
    await this.sendToUser({
      userId,
      category: 'security',
      priority: 'high',
      titleFa: 'رمز عبور حساب شما تغییر کرد',
      titleEn: 'Your account password was changed',
      bodyFa: `رمز عبور حساب شما با موفقیت به‌روزرسانی شد و ${revokedSessionsCount.toLocaleString('fa-IR')} نشست فعال دیگر قطع شد. اگر این تغییر توسط شما نبوده، فوراً رمز عبور را عوض کنید.`,
      bodyEn: `Your password was updated and ${revokedSessionsCount} other active session(s) were revoked. If you did not perform this change, reset your password immediately.`,
      actionRoute: '#/dashboard',
      actionLabelFa: 'بررسی نشست‌ها',
      actionLabelEn: 'Review Sessions',
    });
  }

  /**
   * Automatic exam milestone notification when an exam attempt is saved.
   */
  async notifyExamRecorded(input: {
    userId: string;
    examId: string;
    score: number;
    total: number;
  }): Promise<void> {
    const pct = input.total > 0 ? Math.round((input.score / input.total) * 100) : 0;
    const isStrong = pct >= 80;
    await this.sendToUser({
      userId: input.userId,
      category: 'exam',
      priority: isStrong ? 'normal' : 'low',
      titleFa: isStrong
        ? `نتیجهٔ درخشان در آزمون (${pct.toLocaleString('fa-IR')}٪)`
        : `نتیجهٔ آزمون ثبت شد (${pct.toLocaleString('fa-IR')}٪)`,
      titleEn: isStrong
        ? `Strong Exam Result (${pct}%)`
        : `Exam Result Recorded (${pct}%)`,
      bodyFa: `آزمون «${input.examId}» با نمرهٔ ${input.score.toLocaleString('fa-IR')} از ${input.total.toLocaleString('fa-IR')} در کارنامهٔ تحلیلی شما ثبت شد.`,
      bodyEn: `Exam "${input.examId}" (${input.score}/${input.total}) has been saved to your analytics report.`,
      actionRoute: '#/dashboard',
      actionLabelFa: 'مشاهدهٔ نمودار پیشرفت',
      actionLabelEn: 'View Progress Chart',
    });
  }

  /**
   * Automatic notification when an administrator updates a user's role or verification status.
   */
  async notifyAdminAccountUpdated(input: {
    userId: string;
    roleChangedTo?: 'student' | 'admin';
    verifiedChangedTo?: boolean;
    statusChangedTo?: 'active' | 'suspended';
  }): Promise<void> {
    if (input.roleChangedTo === 'admin') {
      await this.sendToUser({
        userId: input.userId,
        category: 'security',
        priority: 'high',
        titleFa: 'دسترسی مدیر دانشگاه فعال شد',
        titleEn: 'University Admin Access Granted',
        bodyFa: 'نقش حساب کاربری شما به «مدیر دانشگاه» ارتقا یافت. اکنون به پنل مدیریت دسترسی دارید.',
        bodyEn: 'Your account role was promoted to University Admin. You now have access to the Admin Console.',
        actionRoute: '#/dashboard',
        actionLabelFa: 'باز کردن پنل مدیریت',
        actionLabelEn: 'Open Admin Console',
      });
    } else if (input.roleChangedTo === 'student') {
      await this.sendToUser({
        userId: input.userId,
        category: 'security',
        priority: 'normal',
        titleFa: 'تغییر سطح دسترسی حساب',
        titleEn: 'Account Role Updated',
        bodyFa: 'نقش حساب کاربری شما توسط مدیر سامانه به «دانشجو» تغییر یافت.',
        bodyEn: 'Your account role was updated to Student by a university administrator.',
      });
    } else if (input.verifiedChangedTo === true) {
      await this.sendToUser({
        userId: input.userId,
        category: 'system',
        priority: 'normal',
        titleFa: 'نشانی ایمیل حساب شما تأیید شد',
        titleEn: 'Your Account Email Was Verified',
        bodyFa: 'تأیید هویت ایمیل شما توسط مدیریت دانشگاه تکمیل شد.',
        bodyEn: 'Your email verification was completed by university administration.',
      });
    } else if (input.statusChangedTo === 'active') {
      await this.sendToUser({
        userId: input.userId,
        category: 'security',
        priority: 'normal',
        titleFa: 'حساب کاربری شما مجدداً فعال شد',
        titleEn: 'Your Account Was Reactivated',
        bodyFa: 'دسترسی حساب شما توسط مدیر دانشگاه دوباره فعال شد.',
        bodyEn: 'Your university account has been reactivated by an administrator.',
      });
    }
  }

  /**
   * Deduplicated milestone notification when a student reaches lesson completion milestones.
   */
  async notifyLessonCompletedMilestone(input: {
    userId: string;
    completedCount: number;
    facultyId?: string;
  }): Promise<void> {
    const milestones = [1, 5, 10, 25, 50, 100, 200, 434];
    const hit = milestones.find((m) => m === input.completedCount);
    if (!hit) return;
    await this.sendToUser({
      userId: input.userId,
      category: 'academic',
      priority: hit >= 25 ? 'high' : 'normal',
      titleFa:
        hit === 1
          ? 'اولین درس دانشگاهی شما تکمیل شد!'
          : `نقطهٔ عطف تحصیلی: ${hit.toLocaleString('fa-IR')} درس تکمیل شد`,
      titleEn:
        hit === 1
          ? 'First University Lesson Completed!'
          : `Academic Milestone: ${hit} Lessons Completed`,
      bodyFa: `تبریک! تا امروز ${hit.toLocaleString('fa-IR')} درس از دانشکده‌های مهندسی عمران را با موفقیت به پایان رسانده‌اید. نمودار پیشرفت شما در میز مطالعه به‌روزرسانی شد.`,
      bodyEn: `Congratulations! You have completed ${hit} Civil Engineering lessons. Your progress chart has been updated.`,
      actionRoute: input.facultyId ? `#/faculties/${input.facultyId}` : '#/dashboard',
      actionLabelFa: 'ادامهٔ مسیر درسی',
      actionLabelEn: 'Continue Learning',
      dedupeKey: `lesson_milestone_${hit}`,
    });
  }

  /**
   * Deduplicated milestone notifications for Learning Journey XP & streak achievements.
   */
  async notifyJourneyMilestones(input: {
    userId: string;
    xp: number;
    streak: number;
  }): Promise<void> {
    const xpMilestones = [100, 500, 1000, 2500, 5000, 10000];
    for (const m of xpMilestones) {
      if (input.xp >= m) {
        await this.sendToUser({
          userId: input.userId,
          category: 'academic',
          priority: m >= 1000 ? 'high' : 'normal',
          titleFa: `دستاورد مسیر یادگیری: عبور از ${m.toLocaleString('fa-IR')} XP`,
          titleEn: `Journey Achievement: ${m.toLocaleString('en-US')} XP Reached`,
          bodyFa: `مجموع امتیاز مسیر یادگیری شما به ${input.xp.toLocaleString('fa-IR')} XP رسید! به نقشهٔ شهر مهندسی و جوایز خود سر بزنید.`,
          bodyEn: `Your Learning Journey XP reached ${input.xp.toLocaleString('en-US')}! Check your engineering city and rewards.`,
          actionRoute: '#/journey',
          actionLabelFa: 'مشاهدهٔ مسیر یادگیری',
          actionLabelEn: 'Open Learning Journey',
          dedupeKey: `journey_xp_${m}`,
        });
      }
    }

    const streakMilestones = [3, 7, 14, 30, 60];
    for (const s of streakMilestones) {
      if (input.streak >= s) {
        await this.sendToUser({
          userId: input.userId,
          category: 'academic',
          priority: s >= 7 ? 'high' : 'normal',
          titleFa: `زنجیرهٔ مطالعهٔ ${s.toLocaleString('fa-IR')} روزه!`,
          titleEn: `${s}-Day Study Streak!`,
          bodyFa: `${s.toLocaleString('fa-IR')} روز پیاپی مطالعه در دانشگاه عمران ثبت شد. استمرار شما بهترین کلید موفقیت در مهندسی عمران است.`,
          bodyEn: `You have maintained a ${s}-day consecutive study streak at Civil Engineering University.`,
          actionRoute: '#/journey',
          actionLabelFa: 'حفظ زنجیرهٔ امروز',
          actionLabelEn: 'Keep Streak Going',
          dedupeKey: `journey_streak_${s}`,
        });
      }
    }
  }

  /**
   * Confirmation notification when a student saves an engineering lab/simulation project.
   */
  async notifyProjectSaved(input: {
    userId: string;
    projectKind: 'frame2d' | 'soil_lab' | 'fac11_capstone';
    title: string;
  }): Promise<void> {
    const kindLabelFa =
      input.projectKind === 'frame2d'
        ? 'تحلیلگر قاب دوبعدی (Frame 2D)'
        : input.projectKind === 'soil_lab'
          ? 'آزمایشگاه مکانیک خاک'
          : 'پروژهٔ جامع مهندسی';
    const kindLabelEn =
      input.projectKind === 'frame2d'
        ? 'Frame 2D Analyzer'
        : input.projectKind === 'soil_lab'
          ? 'Soil Mechanics Lab'
          : 'Capstone Engineering Project';
    await this.sendToUser({
      userId: input.userId,
      category: 'academic',
      priority: 'low',
      titleFa: `پروژهٔ جدید در ${kindLabelFa} ذخیره شد`,
      titleEn: `New ${kindLabelEn} Project Saved`,
      bodyFa: `مدل «${input.title}» با موفقیت روی حساب شما ثبت شد و از هر دستگاهی قابل بازگشایی است.`,
      bodyEn: `Model "${input.title}" is safely saved to your account and available across all devices.`,
      actionRoute: '#/dashboard',
      actionLabelFa: 'مشاهدهٔ پروژه‌ها',
      actionLabelEn: 'View Projects',
    });
  }
}
