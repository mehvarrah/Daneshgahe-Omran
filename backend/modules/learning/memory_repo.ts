import crypto from 'node:crypto';
import type {
  DashboardSummaryData,
  FacultyProgressCount,
  LearningRepository,
  LessonProgressRecord,
  StudyPositionRecord,
  UpsertPositionInput,
  UpsertProgressInput,
} from './types.ts';

/**
 * Deterministic in-memory LearningRepository strictly for unit and HTTP contract tests.
 * Never used in production (production wires PostgresLearningRepository).
 */
export class InMemoryLearningRepository implements LearningRepository {
  readonly progress = new Map<string, LessonProgressRecord>();
  readonly positions = new Map<string, StudyPositionRecord>();
  private serverSeqCounter = 0;
  private readonly libraryCountsProvider?: (userId: string) => {
    bookmarksCount: number;
    notesCount: number;
  };

  constructor(opts?: {
    libraryCountsProvider?: (userId: string) => { bookmarksCount: number; notesCount: number };
  }) {
    this.libraryCountsProvider = opts?.libraryCountsProvider;
  }

  async upsertProgress(userId: string, input: UpsertProgressInput): Promise<LessonProgressRecord> {
    const key = `${userId}:${input.contentKind}:${input.contentId}`;
    const existing = this.progress.get(key);
    const now = new Date();

    const record: LessonProgressRecord = existing
      ? {
          ...existing,
          facultyId: input.facultyId,
          contentVersion: input.contentVersion ?? existing.contentVersion,
          status: input.status,
          completionSource: input.completionSource ?? 'explicit_user',
          version: existing.version + 1,
          completedAt: input.status === 'completed' ? existing.completedAt ?? now : null,
          updatedAt: now,
        }
      : {
          id: crypto.randomUUID(),
          userId,
          contentKind: input.contentKind,
          contentId: input.contentId,
          facultyId: input.facultyId,
          contentVersion: input.contentVersion ?? '1',
          status: input.status,
          completionSource: input.completionSource ?? 'explicit_user',
          version: 1,
          completedAt: input.status === 'completed' ? now : null,
          updatedAt: now,
        };

    this.progress.set(key, record);
    return { ...record };
  }

  async listProgress(userId: string): Promise<LessonProgressRecord[]> {
    return [...this.progress.values()]
      .filter((r) => r.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .map((r) => ({ ...r }));
  }

  async upsertPosition(userId: string, input: UpsertPositionInput): Promise<StudyPositionRecord> {
    const key = `${userId}:${input.contentId}`;
    const existing = this.positions.get(key);
    const now = new Date();
    this.serverSeqCounter += 1;

    const record: StudyPositionRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      userId,
      contentId: input.contentId,
      facultyId: input.facultyId,
      sectionKey: (input.sectionKey ?? '').slice(0, 120),
      sectionIndex: input.sectionIndex ?? null,
      sectionTotal: input.sectionTotal ?? null,
      readerProgressPct: Math.max(0, Math.min(100, Math.round(input.readerProgressPct ?? 0))),
      mediaPositionSec: Math.max(0, Math.round(input.mediaPositionSec ?? 0)),
      contentVersion: input.contentVersion ?? existing?.contentVersion ?? '1',
      serverSeq: this.serverSeqCounter,
      lastStudiedAt: now,
    };

    this.positions.set(key, record);
    return { ...record };
  }

  async getDashboardSummary(userId: string): Promise<DashboardSummaryData> {
    const recentPositions = [...this.positions.values()]
      .filter((p) => p.userId === userId)
      .sort((a, b) => {
        const dt = b.lastStudiedAt.getTime() - a.lastStudiedAt.getTime();
        return dt !== 0 ? dt : b.serverSeq - a.serverSeq;
      })
      .slice(0, 5)
      .map((p) => ({ ...p }));

    const userProgress = [...this.progress.values()].filter((p) => p.userId === userId);
    const facultyMap = new Map<string, FacultyProgressCount>();
    const completedRows: LessonProgressRecord[] = [];

    for (const row of userProgress) {
      const entry = facultyMap.get(row.facultyId) ?? {
        facultyId: row.facultyId,
        completedCount: 0,
        inProgressCount: 0,
      };
      if (row.status === 'completed') {
        entry.completedCount += 1;
        completedRows.push(row);
      } else if (row.status === 'in_progress') {
        entry.inProgressCount += 1;
      }
      facultyMap.set(row.facultyId, entry);
    }

    completedRows.sort(
      (a, b) =>
        (b.completedAt?.getTime() ?? b.updatedAt.getTime()) -
        (a.completedAt?.getTime() ?? a.updatedAt.getTime())
    );

    const completedByFaculty = [...facultyMap.values()].sort((a, b) =>
      a.facultyId.localeCompare(b.facultyId)
    );

    const libCounts = this.libraryCountsProvider
      ? this.libraryCountsProvider(userId)
      : { bookmarksCount: 0, notesCount: 0 };

    return {
      resume: recentPositions[0] ?? null,
      recentPositions,
      completedByFaculty,
      completedContentIds: completedRows.map((r) => r.contentId),
      counts: {
        completedTotal: completedRows.length,
        inProgressTotal: completedByFaculty.reduce((acc, f) => acc + f.inProgressCount, 0),
        bookmarksCount: libCounts.bookmarksCount,
        notesCount: libCounts.notesCount,
      },
    };
  }
}
