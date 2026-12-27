import crypto from 'node:crypto';
import type { InMemoryLearningRepository } from '../learning/memory_repo.ts';
import type { InMemoryLibraryRepository } from '../library/memory_repo.ts';
import type {
  ImportBatchRecord,
  ImportCategorySelection,
  ImportCommitSummary,
  ImportRollbackManifest,
  ImportRollbackResult,
  ImportsRepository,
  NormalizedImportPlan,
} from './types.ts';

export interface InMemoryExamAttempt {
  id: string;
  userId: string;
  examKind: string;
  examId: string;
  source: 'live_attempt' | 'local_import';
  score: number;
  total: number;
  fingerprint: string;
  attemptedAt: Date;
}

export interface InMemoryFlashcardReview {
  id: string;
  userId: string;
  deckId: string;
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: Date;
  version: number;
}

/**
 * Deterministic transactional in-memory ImportsRepository strictly for unit/HTTP tests.
 * Uses full snapshot-and-restore on failure to verify atomic mid-import rollback semantics.
 */
export class InMemoryImportsRepository implements ImportsRepository {
  readonly batches = new Map<string, ImportBatchRecord>();
  readonly examAttempts = new Map<string, InMemoryExamAttempt>();
  readonly flashcards = new Map<string, InMemoryFlashcardReview>();

  /** Optional test hook to simulate a mid-transaction DB failure (verifies atomic rollback). */
  failAfterStep?: number;

  private readonly learningRepo: InMemoryLearningRepository;
  private readonly libraryRepo: InMemoryLibraryRepository;

  constructor(deps: {
    learningRepo: InMemoryLearningRepository;
    libraryRepo: InMemoryLibraryRepository;
  }) {
    this.learningRepo = deps.learningRepo;
    this.libraryRepo = deps.libraryRepo;
  }

  async findCommittedBatchBySha(
    userId: string,
    payloadSha256: string
  ): Promise<ImportBatchRecord | null> {
    const matches = [...this.batches.values()]
      .filter(
        (b) =>
          b.userId === userId &&
          b.payloadSha256 === payloadSha256 &&
          b.status === 'committed'
      )
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return matches[0] ?? null;
  }

  async listBatches(userId: string, limit = 15): Promise<ImportBatchRecord[]> {
    return [...this.batches.values()]
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, Math.max(1, Math.min(50, limit)));
  }

  async commitImport(
    userId: string,
    plan: NormalizedImportPlan,
    categories: ImportCategorySelection
  ): Promise<{ batch: ImportBatchRecord; summary: ImportCommitSummary }> {
    // Capture transactional snapshots so any mid-import exception leaves ZERO partial records
    const snapProgress = new Map(this.learningRepo.progress);
    const snapPositions = new Map(this.learningRepo.positions);
    const snapBookmarks = new Map(this.libraryRepo.bookmarks);
    const snapNotes = new Map(this.libraryRepo.notes);
    const snapExams = new Map(this.examAttempts);
    const snapFlashcards = new Map(this.flashcards);
    const snapBatches = new Map(this.batches);

    let stepCounter = 0;
    const checkFail = () => {
      stepCounter += 1;
      if (this.failAfterStep !== undefined && stepCounter >= this.failAfterStep) {
        throw new Error('simulated mid-import database failure');
      }
    };

    try {
      const manifest: ImportRollbackManifest = {
        progressCreated: [],
        bookmarksCreated: [],
        notesCreated: [],
        positionsCreated: [],
        examAttemptIds: [],
        flashcardIds: [],
      };
      const imported = {
        progress: 0,
        bookmarks: 0,
        notes: 0,
        noteConflictCopies: 0,
        positions: 0,
        exams: 0,
        flashcards: 0,
      };
      let skippedDuplicates = 0;

      if (categories.progress) {
        for (const item of plan.progress) {
          checkFail();
          const key = `${userId}:${item.contentKind}:${item.contentId}`;
          const existing = this.learningRepo.progress.get(key);
          if (existing && existing.status === 'completed') {
            skippedDuplicates += 1;
            continue;
          }
          const saved = await this.learningRepo.upsertProgress(userId, {
            contentKind: item.contentKind,
            contentId: item.contentId,
            facultyId: item.facultyId,
            status: 'completed',
            completionSource: existing?.completionSource === 'explicit_user' ? 'explicit_user' : 'local_import',
          });
          imported.progress += 1;
          manifest.progressCreated.push({
            contentKind: item.contentKind,
            contentId: item.contentId,
            expectedVersion: saved.version,
          });
        }
      }

      if (categories.bookmarks) {
        for (const item of plan.bookmarks) {
          checkFail();
          const key = `${userId}:${item.contentKind}:${item.contentId}:${item.anchorId}`;
          const existing = this.libraryRepo.bookmarks.get(key);
          if (existing && !existing.isDeleted) {
            skippedDuplicates += 1;
            continue;
          }
          const saved = await this.libraryRepo.upsertBookmark(userId, {
            contentKind: item.contentKind,
            contentId: item.contentId,
            anchorId: item.anchorId,
            label: item.label,
            saved: true,
          });
          imported.bookmarks += 1;
          manifest.bookmarksCreated.push({ id: saved.id, expectedVersion: saved.version });
        }
      }

      if (categories.notes) {
        for (const item of plan.notes) {
          checkFail();
          const activeForLesson = [...this.libraryRepo.notes.values()].filter(
            (n) => n.userId === userId && n.contentId === item.contentId && !n.isDeleted
          );
          if (activeForLesson.some((n) => n.body === item.body)) {
            skippedDuplicates += 1;
            continue;
          }
          const primary = activeForLesson.find((n) => n.conflictParentId === null);
          if (!primary) {
            const res = await this.libraryRepo.upsertNote(userId, {
              contentId: item.contentId,
              body: item.body,
            });
            imported.notes += 1;
            manifest.notesCreated.push({ id: res.note.id, expectedVersion: res.note.version });
          } else {
            const res = await this.libraryRepo.upsertNote(userId, {
              contentId: item.contentId,
              body: item.body,
              expectedVersion: primary.version + 999,
            });
            if (res.conflictCopy) {
              imported.notes += 1;
              imported.noteConflictCopies += 1;
              manifest.notesCreated.push({
                id: res.conflictCopy.id,
                expectedVersion: res.conflictCopy.version,
              });
            }
          }
        }
      }

      if (categories.positions) {
        for (const item of plan.positions) {
          checkFail();
          const posKey = `${userId}:${item.contentId}`;
          if (this.learningRepo.positions.has(posKey)) {
            skippedDuplicates += 1;
            continue;
          }
          const saved = await this.learningRepo.upsertPosition(userId, {
            contentId: item.contentId,
            facultyId: item.facultyId,
            sectionKey: item.sectionKey,
            sectionIndex: item.sectionIndex,
            sectionTotal: item.sectionTotal,
            readerProgressPct: item.readerProgressPct,
            mediaPositionSec: item.mediaPositionSec,
          });
          imported.positions += 1;
          manifest.positionsCreated.push({ id: saved.id, expectedServerSeq: saved.serverSeq });
        }
      }

      if (categories.exams) {
        for (const item of plan.exams) {
          checkFail();
          const dup = [...this.examAttempts.values()].some(
            (e) => e.userId === userId && e.fingerprint === item.fingerprint
          );
          if (dup) {
            skippedDuplicates += 1;
            continue;
          }
          const rec: InMemoryExamAttempt = {
            id: crypto.randomUUID(),
            userId,
            examKind: item.examKind,
            examId: item.examId,
            source: 'local_import',
            score: item.score,
            total: item.total,
            fingerprint: item.fingerprint,
            attemptedAt: item.attemptedAt,
          };
          this.examAttempts.set(rec.id, rec);
          imported.exams += 1;
          manifest.examAttemptIds.push(rec.id);
        }
      }

      if (categories.flashcards) {
        for (const item of plan.flashcards) {
          checkFail();
          const key = `${userId}:${item.deckId}:${item.cardId}`;
          if (this.flashcards.has(key)) {
            skippedDuplicates += 1;
            continue;
          }
          const rec: InMemoryFlashcardReview = {
            id: crypto.randomUUID(),
            userId,
            deckId: item.deckId,
            cardId: item.cardId,
            easeFactor: item.easeFactor,
            intervalDays: item.intervalDays,
            repetitions: item.repetitions,
            lapses: item.lapses,
            nextReviewAt: item.nextReviewAt,
            version: 1,
          };
          this.flashcards.set(key, rec);
          imported.flashcards += 1;
          manifest.flashcardIds.push(rec.id);
        }
      }

      const summary: ImportCommitSummary = {
        imported,
        skippedDuplicates,
        diagnosticsCount: plan.diagnostics.length,
        manifest,
      };

      const batch: ImportBatchRecord = {
        id: crypto.randomUUID(),
        userId,
        sourceKind: plan.sourceKind,
        payloadSha256: plan.payloadSha256,
        summaryCounts: summary as unknown as Record<string, unknown>,
        status: 'committed',
        createdAt: new Date(),
      };
      this.batches.set(batch.id, batch);

      return { batch, summary };
    } catch (err) {
      // Atomic rollback of all in-memory maps
      this.learningRepo.progress.clear();
      for (const [k, v] of snapProgress) this.learningRepo.progress.set(k, v);
      this.learningRepo.positions.clear();
      for (const [k, v] of snapPositions) this.learningRepo.positions.set(k, v);
      this.libraryRepo.bookmarks.clear();
      for (const [k, v] of snapBookmarks) this.libraryRepo.bookmarks.set(k, v);
      this.libraryRepo.notes.clear();
      for (const [k, v] of snapNotes) this.libraryRepo.notes.set(k, v);
      this.examAttempts.clear();
      for (const [k, v] of snapExams) this.examAttempts.set(k, v);
      this.flashcards.clear();
      for (const [k, v] of snapFlashcards) this.flashcards.set(k, v);
      this.batches.clear();
      for (const [k, v] of snapBatches) this.batches.set(k, v);
      throw err;
    }
  }

  async rollbackBatch(userId: string, batchId: string): Promise<ImportRollbackResult | null> {
    const batch = this.batches.get(batchId);
    if (!batch || batch.userId !== userId) {
      return null;
    }

    const reverted = {
      progress: 0,
      bookmarks: 0,
      notes: 0,
      positions: 0,
      exams: 0,
      flashcards: 0,
    };

    if (batch.status === 'rolled_back') {
      return {
        batchId: batch.id,
        status: 'rolled_back',
        alreadyRolledBack: true,
        reverted,
        preservedNewerEdits: 0,
      };
    }

    const manifest = (batch.summaryCounts?.manifest ?? {}) as Partial<ImportRollbackManifest>;
    let preservedNewerEdits = 0;

    for (const p of manifest.progressCreated ?? []) {
      const key = `${userId}:${p.contentKind}:${p.contentId}`;
      const cur = this.learningRepo.progress.get(key);
      if (cur && cur.version === p.expectedVersion && cur.completionSource === 'local_import') {
        this.learningRepo.progress.delete(key);
        reverted.progress += 1;
      } else {
        preservedNewerEdits += 1;
      }
    }

    for (const b of manifest.bookmarksCreated ?? []) {
      const entry = [...this.libraryRepo.bookmarks.entries()].find(
        ([, val]) => val.id === b.id && val.userId === userId
      );
      if (entry && !entry[1].isDeleted && entry[1].version === b.expectedVersion) {
        this.libraryRepo.bookmarks.set(entry[0], {
          ...entry[1],
          isDeleted: true,
          version: entry[1].version + 1,
          updatedAt: new Date(),
        });
        reverted.bookmarks += 1;
      } else {
        preservedNewerEdits += 1;
      }
    }

    for (const n of manifest.notesCreated ?? []) {
      const cur = this.libraryRepo.notes.get(n.id);
      if (cur && cur.userId === userId && !cur.isDeleted && cur.version === n.expectedVersion) {
        this.libraryRepo.notes.set(n.id, {
          ...cur,
          isDeleted: true,
          version: cur.version + 1,
          updatedAt: new Date(),
        });
        reverted.notes += 1;
      } else {
        preservedNewerEdits += 1;
      }
    }

    for (const pos of manifest.positionsCreated ?? []) {
      const entry = [...this.learningRepo.positions.entries()].find(
        ([, val]) => val.id === pos.id && val.userId === userId
      );
      if (entry && entry[1].serverSeq === pos.expectedServerSeq) {
        this.learningRepo.positions.delete(entry[0]);
        reverted.positions += 1;
      } else {
        preservedNewerEdits += 1;
      }
    }

    for (const examId of manifest.examAttemptIds ?? []) {
      const cur = this.examAttempts.get(examId);
      if (cur && cur.userId === userId && cur.source === 'local_import') {
        this.examAttempts.delete(examId);
        reverted.exams += 1;
      }
    }

    for (const fcId of manifest.flashcardIds ?? []) {
      const entry = [...this.flashcards.entries()].find(
        ([, val]) => val.id === fcId && val.userId === userId
      );
      if (entry && entry[1].version === 1) {
        this.flashcards.delete(entry[0]);
        reverted.flashcards += 1;
      } else {
        preservedNewerEdits += 1;
      }
    }

    this.batches.set(batch.id, {
      ...batch,
      status: 'rolled_back',
      summaryCounts: {
        ...batch.summaryCounts,
        rollback: { reverted, preservedNewerEdits },
      },
    });

    return {
      batchId: batch.id,
      status: 'rolled_back',
      alreadyRolledBack: false,
      reverted,
      preservedNewerEdits,
    };
  }

  purgeUser(userId: string): void {
    for (const [id, batch] of this.batches.entries()) {
      if (batch.userId === userId) this.batches.delete(id);
    }
    for (const [id, attempt] of this.examAttempts.entries()) {
      if (attempt.userId === userId) this.examAttempts.delete(id);
    }
    for (const [id, card] of this.flashcards.entries()) {
      if (card.userId === userId) this.flashcards.delete(id);
    }
  }

  exportSnapshot(): {
    batches: Array<[string, ImportBatchRecord]>;
    examAttempts: Array<[string, InMemoryExamAttempt]>;
    flashcards: Array<[string, InMemoryFlashcardReview]>;
  } {
    return {
      batches: Array.from(this.batches.entries()),
      examAttempts: Array.from(this.examAttempts.entries()),
      flashcards: Array.from(this.flashcards.entries()),
    };
  }

  importSnapshot(snap: ReturnType<InMemoryImportsRepository['exportSnapshot']> | undefined): void {
    const d = (v: Date | string): Date => (v instanceof Date ? v : new Date(v));
    this.batches.clear();
    this.examAttempts.clear();
    this.flashcards.clear();
    for (const [k, v] of snap?.batches ?? []) {
      this.batches.set(k, { ...v, createdAt: d(v.createdAt) });
    }
    for (const [k, v] of snap?.examAttempts ?? []) {
      this.examAttempts.set(k, { ...v, attemptedAt: d(v.attemptedAt) });
    }
    for (const [k, v] of snap?.flashcards ?? []) {
      this.flashcards.set(k, { ...v, nextReviewAt: d(v.nextReviewAt) });
    }
  }
}
