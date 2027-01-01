import type { InMemoryAuthRepository } from '../auth/memory_repo.ts';
import type { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import type { InMemoryLibraryRepository } from '../library/memory_repo.ts';
import type { InMemoryProjectsRepository } from '../projects/memory_repo.ts';
import type { InMemoryImportsRepository } from '../imports/memory_repo.ts';
import type { InMemoryJourneyRepository } from '../journey/memory_repo.ts';
import type { InMemoryNotificationsRepository } from '../notifications/memory_repo.ts';
import type { InMemorySyncRepository } from '../sync/memory_repo.ts';
import {
  DATA_RETENTION_POLICY,
  type AccountExportDocument,
  type DeleteAccountResult,
  type DeletedAccountTombstone,
  type PrivacyRepository,
} from './types.ts';

export interface InMemoryPrivacyDeps {
  authRepo: InMemoryAuthRepository;
  learningRepo?: InMemoryLearningRepository;
  libraryRepo?: InMemoryLibraryRepository;
  projectsRepo?: InMemoryProjectsRepository;
  importsRepo?: InMemoryImportsRepository;
  journeyRepo?: InMemoryJourneyRepository;
  syncRepo?: InMemorySyncRepository;
  notificationsRepo?: InMemoryNotificationsRepository;
}

/**
 * Deterministic in-memory PrivacyRepository strictly for automated unit/HTTP tests.
 * Mirrors PostgresPrivacyRepository export allowlisting, cascading deletion, and tombstones.
 */
export class InMemoryPrivacyRepository implements PrivacyRepository {
  private readonly authRepo: InMemoryAuthRepository;
  private readonly learningRepo?: InMemoryLearningRepository;
  private readonly libraryRepo?: InMemoryLibraryRepository;
  private readonly projectsRepo?: InMemoryProjectsRepository;
  private readonly importsRepo?: InMemoryImportsRepository;
  private readonly journeyRepo?: InMemoryJourneyRepository;
  private readonly syncRepo?: InMemorySyncRepository;
  private readonly notificationsRepo?: InMemoryNotificationsRepository;
  readonly tombstones = new Map<string, DeletedAccountTombstone>();

  constructor(deps: InMemoryPrivacyDeps) {
    this.authRepo = deps.authRepo;
    this.learningRepo = deps.learningRepo;
    this.libraryRepo = deps.libraryRepo;
    this.projectsRepo = deps.projectsRepo;
    this.importsRepo = deps.importsRepo;
    this.journeyRepo = deps.journeyRepo;
    this.syncRepo = deps.syncRepo;
    this.notificationsRepo = deps.notificationsRepo;
  }

  async buildUserExport(userId: string): Promise<AccountExportDocument | null> {
    const user = await this.authRepo.findUserById(userId);
    if (!user || user.status !== 'active') return null;

    const profile = (await this.authRepo.getProfile(userId)) ?? {
      userId,
      displayName: '',
      avatarUrl: null,
      preferredLang: 'fa' as const,
      preferredTheme: 'light' as const,
      activeFacultyId: null,
      updatedAt: user.updatedAt,
    };

    const progressRows = this.learningRepo ? await this.learningRepo.listProgress(userId) : [];
    const studyPositions = this.learningRepo
      ? Array.from(this.learningRepo.positions.values())
          .filter((p) => p.userId === userId)
          .sort((a, b) => b.lastStudiedAt.getTime() - a.lastStudiedAt.getTime())
      : [];
    const bookmarks = this.libraryRepo ? await this.libraryRepo.listActiveBookmarks(userId) : [];
    const notes = this.libraryRepo ? await this.libraryRepo.listActiveNotes(userId) : [];
    const flashcards = this.learningRepo
      ? await this.learningRepo.listFlashcardReviews(userId)
      : [];
    const exams = this.learningRepo ? await this.learningRepo.listExamAttempts(userId, 500) : [];

    const projectSummaries = this.projectsRepo
      ? await this.projectsRepo.listProjects(userId, { limit: 100 })
      : [];
    const savedProjects: AccountExportDocument['savedProjects'] = [];
    if (this.projectsRepo) {
      for (const item of projectSummaries) {
        const full = await this.projectsRepo.getProjectById(userId, item.id);
        if (full) {
          savedProjects.push({
            id: full.id,
            projectKind: full.projectKind,
            title: full.title,
            schemaVersion: full.schemaVersion,
            sizeBytes: full.sizeBytes,
            version: full.version,
            updatedAt: full.updatedAt,
            payload: full.payload,
          });
        }
      }
    }

    const journey = this.journeyRepo ? await this.journeyRepo.getState(userId) : null;

    const completedLessons = progressRows.filter(
      (r) => r.status === 'completed' && r.contentKind === 'lesson'
    ).length;
    const completedModules = progressRows.filter(
      (r) => r.status === 'completed' && r.contentKind === 'module'
    ).length;

    return {
      schemaVersion: 1,
      exportFormat: 'daneshgahe_omran_account_export_v1',
      exportedAt: new Date().toISOString(),
      account: {
        email: user.email,
        emailVerified: Boolean(user.emailVerifiedAt),
        role: user.role,
        createdAt: user.createdAt.toISOString(),
      },
      profile: {
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl ?? null,
        preferredLang: profile.preferredLang,
        preferredTheme: profile.preferredTheme,
        activeFacultyId: profile.activeFacultyId,
        updatedAt: profile.updatedAt.toISOString(),
      },
      progress: progressRows.map((p) => ({
        contentKind: p.contentKind,
        contentId: p.contentId,
        facultyId: p.facultyId,
        status: p.status,
        completionSource: p.completionSource,
        completedAt: p.completedAt ? p.completedAt.toISOString() : null,
        updatedAt: p.updatedAt.toISOString(),
      })),
      studyPositions: studyPositions.map((p) => ({
        contentId: p.contentId,
        facultyId: p.facultyId,
        sectionKey: p.sectionKey,
        sectionIndex: p.sectionIndex,
        sectionTotal: p.sectionTotal,
        readerProgressPct: p.readerProgressPct,
        mediaPositionSec: p.mediaPositionSec,
        lastStudiedAt: p.lastStudiedAt.toISOString(),
      })),
      bookmarks: bookmarks.map((b) => ({
        contentKind: b.contentKind,
        contentId: b.contentId,
        anchorId: b.anchorId,
        label: b.label,
        updatedAt: b.updatedAt.toISOString(),
      })),
      notes: notes.map((n) => ({
        contentId: n.contentId,
        body: n.body,
        isConflictCopy: n.conflictParentId !== null,
        version: n.version,
        updatedAt: n.updatedAt.toISOString(),
      })),
      flashcardReviews: flashcards.map((f) => ({
        deckId: f.deckId,
        cardId: f.cardId,
        easeFactor: f.easeFactor,
        intervalDays: f.intervalDays,
        repetitions: f.repetitions,
        lapses: f.lapses,
        nextReviewAt: f.nextReviewAt.toISOString(),
        lastReviewedAt: f.lastReviewedAt ? f.lastReviewedAt.toISOString() : null,
      })),
      examAttempts: exams.map((e) => ({
        examKind: e.examKind,
        examId: e.examId,
        source: e.source,
        score: e.score,
        total: e.total,
        wrongQuestionIds: [...e.wrongQuestionIds],
        attemptedAt: e.attemptedAt.toISOString(),
      })),
      savedProjects,
      journeyState: journey
        ? {
            serverSeq: journey.serverSeq,
            updatedAt: journey.updatedAt,
            progress: journey.progress as unknown as Record<string, unknown>,
          }
        : null,
      counts: {
        completedLessons,
        completedModules,
        studyPositions: studyPositions.length,
        bookmarks: bookmarks.length,
        notes: notes.length,
        flashcardReviews: flashcards.length,
        examAttempts: exams.length,
        savedProjects: savedProjects.length,
      },
      retentionPolicy: DATA_RETENTION_POLICY,
    };
  }

  async deleteAccountAndRecordTombstone(input: {
    userId: string;
    normalizedEmail: string;
    userIdHash: Buffer;
    emailHash: Buffer;
  }): Promise<DeleteAccountResult> {
    const nowIso = new Date().toISOString();
    const userIdHashHex = input.userIdHash.toString('hex');
    const emailHashHex = input.emailHash.toString('hex');

    const existed = await this.authRepo.purgeUserAccount(input.userId);
    if (!existed) {
      return { deleted: false, tombstoneRecorded: false, deletedAt: nowIso };
    }

    // Cascade purge across in-memory domain repositories
    if (this.learningRepo) {
      for (const [k, v] of this.learningRepo.progress.entries()) {
        if (v.userId === input.userId) this.learningRepo.progress.delete(k);
      }
      for (const [k, v] of this.learningRepo.positions.entries()) {
        if (v.userId === input.userId) this.learningRepo.positions.delete(k);
      }
      for (const [k, v] of this.learningRepo.flashcardReviews.entries()) {
        if (v.userId === input.userId) this.learningRepo.flashcardReviews.delete(k);
      }
      for (const [k, v] of this.learningRepo.examAttempts.entries()) {
        if (v.userId === input.userId) this.learningRepo.examAttempts.delete(k);
      }
    }
    if (this.libraryRepo) {
      for (const [k, v] of this.libraryRepo.bookmarks.entries()) {
        if (v.userId === input.userId) this.libraryRepo.bookmarks.delete(k);
      }
      for (const [k, v] of this.libraryRepo.notes.entries()) {
        if (v.userId === input.userId) this.libraryRepo.notes.delete(k);
      }
    }
    if (this.projectsRepo) {
      await this.projectsRepo.purgeUserProjects(input.userId);
    }
    this.importsRepo?.purgeUser(input.userId);
    this.journeyRepo?.purgeUser(input.userId);
    this.syncRepo?.purgeUser(input.userId);
    this.notificationsRepo?.purgeUser(input.userId);

    this.tombstones.set(userIdHashHex, {
      userIdHashHex,
      emailHashHex,
      deletedAt: nowIso,
    });

    await this.authRepo.writeAuditLog({
      actorUserId: null,
      action: 'account.deleted',
      outcome: 'ok',
      metadataRedacted: {
        userIdHashPrefix: userIdHashHex.slice(0, 12),
      },
    });

    return { deleted: true, tombstoneRecorded: true, deletedAt: nowIso };
  }

  async findTombstoneByUserIdHash(userIdHash: Buffer): Promise<DeletedAccountTombstone | null> {
    const found = this.tombstones.get(userIdHash.toString('hex'));
    return found ? { ...found } : null;
  }

  async findTombstoneByEmailHash(emailHash: Buffer): Promise<DeletedAccountTombstone | null> {
    const target = emailHash.toString('hex');
    for (const item of this.tombstones.values()) {
      if (item.emailHashHex === target) return { ...item };
    }
    return null;
  }

  exportSnapshot(): Array<[string, DeletedAccountTombstone]> {
    return Array.from(this.tombstones.entries());
  }

  importSnapshot(entries: Array<[string, DeletedAccountTombstone]> | undefined): void {
    this.tombstones.clear();
    for (const [k, v] of entries ?? []) this.tombstones.set(k, v);
  }
}
