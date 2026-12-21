import type { Pool } from 'pg';
import type {
  CompletionSource,
  ContentKind,
  DashboardSummaryData,
  FacultyProgressCount,
  LearningRepository,
  LessonProgressRecord,
  ProgressStatus,
  StudyPositionRecord,
  UpsertPositionInput,
  UpsertProgressInput,
} from './types.ts';

interface ProgressRow {
  id: string;
  user_id: string;
  content_kind: ContentKind;
  content_id: string;
  faculty_id: string;
  content_version: string;
  status: ProgressStatus;
  completion_source: CompletionSource;
  version: number;
  completed_at: Date | null;
  updated_at: Date;
}

interface PositionRow {
  id: string;
  user_id: string;
  content_id: string;
  faculty_id: string;
  section_key: string;
  section_index: number | null;
  section_total: number | null;
  reader_progress_pct: number;
  media_position_sec: number;
  content_version: string;
  server_seq: string | number;
  last_studied_at: Date;
}

function mapProgress(row: ProgressRow): LessonProgressRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentKind: row.content_kind,
    contentId: row.content_id,
    facultyId: row.faculty_id,
    contentVersion: row.content_version,
    status: row.status,
    completionSource: row.completion_source,
    version: Number(row.version),
    completedAt: row.completed_at,
    updatedAt: row.updated_at,
  };
}

function mapPosition(row: PositionRow): StudyPositionRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentId: row.content_id,
    facultyId: row.faculty_id,
    sectionKey: row.section_key,
    sectionIndex: row.section_index,
    sectionTotal: row.section_total,
    readerProgressPct: Number(row.reader_progress_pct),
    mediaPositionSec: Number(row.media_position_sec),
    contentVersion: row.content_version,
    serverSeq: Number(row.server_seq),
    lastStudiedAt: row.last_studied_at,
  };
}

export class PostgresLearningRepository implements LearningRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async upsertProgress(userId: string, input: UpsertProgressInput): Promise<LessonProgressRecord> {
    const completionSource: CompletionSource = input.completionSource ?? 'explicit_user';
    const contentVersion = input.contentVersion ?? '1';
    const completedAt = input.status === 'completed' ? new Date() : null;

    const res = await this.pool.query<ProgressRow>(
      `INSERT INTO lesson_progress (
         user_id, content_kind, content_id, faculty_id, content_version,
         status, completion_source, completed_at, updated_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       ON CONFLICT (user_id, content_kind, content_id)
       DO UPDATE SET
         faculty_id = EXCLUDED.faculty_id,
         content_version = EXCLUDED.content_version,
         status = EXCLUDED.status,
         completion_source = EXCLUDED.completion_source,
         completed_at = CASE
           WHEN EXCLUDED.status = 'completed' THEN COALESCE(lesson_progress.completed_at, NOW())
           ELSE NULL
         END,
         version = lesson_progress.version + 1,
         updated_at = NOW()
       RETURNING id, user_id, content_kind, content_id, faculty_id, content_version,
                 status, completion_source, version, completed_at, updated_at`,
      [
        userId,
        input.contentKind,
        input.contentId,
        input.facultyId,
        contentVersion,
        input.status,
        completionSource,
        completedAt,
      ]
    );
    return mapProgress(res.rows[0]);
  }

  async listProgress(userId: string): Promise<LessonProgressRecord[]> {
    const res = await this.pool.query<ProgressRow>(
      `SELECT id, user_id, content_kind, content_id, faculty_id, content_version,
              status, completion_source, version, completed_at, updated_at
       FROM lesson_progress
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [userId]
    );
    return res.rows.map(mapProgress);
  }

  async upsertPosition(userId: string, input: UpsertPositionInput): Promise<StudyPositionRecord> {
    const sectionKey = (input.sectionKey ?? '').slice(0, 120);
    const sectionIndex = input.sectionIndex ?? null;
    const sectionTotal = input.sectionTotal ?? null;
    const readerProgressPct = Math.max(0, Math.min(100, Math.round(input.readerProgressPct ?? 0)));
    const mediaPositionSec = Math.max(0, Math.round(input.mediaPositionSec ?? 0));
    const contentVersion = input.contentVersion ?? '1';

    const res = await this.pool.query<PositionRow>(
      `INSERT INTO study_positions (
         user_id, content_id, faculty_id, section_key, section_index, section_total,
         reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, nextval('sync_server_seq'), NOW())
       ON CONFLICT (user_id, content_id)
       DO UPDATE SET
         faculty_id = EXCLUDED.faculty_id,
         section_key = EXCLUDED.section_key,
         section_index = EXCLUDED.section_index,
         section_total = EXCLUDED.section_total,
         reader_progress_pct = EXCLUDED.reader_progress_pct,
         media_position_sec = EXCLUDED.media_position_sec,
         content_version = EXCLUDED.content_version,
         server_seq = nextval('sync_server_seq'),
         last_studied_at = NOW()
       RETURNING id, user_id, content_id, faculty_id, section_key, section_index, section_total,
                 reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at`,
      [
        userId,
        input.contentId,
        input.facultyId,
        sectionKey,
        sectionIndex,
        sectionTotal,
        readerProgressPct,
        mediaPositionSec,
        contentVersion,
      ]
    );
    return mapPosition(res.rows[0]);
  }

  async getDashboardSummary(userId: string): Promise<DashboardSummaryData> {
    const [positionsRes, facultyRes, completedIdsRes, libraryCountsRes] = await Promise.all([
      this.pool.query<PositionRow>(
        `SELECT id, user_id, content_id, faculty_id, section_key, section_index, section_total,
                reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at
         FROM study_positions
         WHERE user_id = $1
         ORDER BY last_studied_at DESC, server_seq DESC
         LIMIT 5`,
        [userId]
      ),
      this.pool.query<{ faculty_id: string; completed_count: number; in_progress_count: number }>(
        `SELECT
           faculty_id,
           COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_count,
           COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress_count
         FROM lesson_progress
         WHERE user_id = $1
         GROUP BY faculty_id
         ORDER BY faculty_id ASC`,
        [userId]
      ),
      this.pool.query<{ content_id: string }>(
        `SELECT content_id
         FROM lesson_progress
         WHERE user_id = $1 AND status = 'completed'
         ORDER BY completed_at DESC NULLS LAST, updated_at DESC`,
        [userId]
      ),
      this.pool.query<{ bookmarks_count: number; notes_count: number }>(
        `SELECT
           (SELECT COUNT(*)::int FROM lesson_bookmarks WHERE user_id = $1 AND is_deleted = FALSE) AS bookmarks_count,
           (SELECT COUNT(*)::int FROM lesson_notes WHERE user_id = $1 AND is_deleted = FALSE) AS notes_count`,
        [userId]
      ),
    ]);

    const recentPositions = positionsRes.rows.map(mapPosition);
    const completedByFaculty: FacultyProgressCount[] = facultyRes.rows.map((r) => ({
      facultyId: r.faculty_id,
      completedCount: Number(r.completed_count),
      inProgressCount: Number(r.in_progress_count),
    }));

    const completedTotal = completedByFaculty.reduce((acc, f) => acc + f.completedCount, 0);
    const inProgressTotal = completedByFaculty.reduce((acc, f) => acc + f.inProgressCount, 0);

    return {
      resume: recentPositions[0] ?? null,
      recentPositions,
      completedByFaculty,
      completedContentIds: completedIdsRes.rows.map((r) => r.content_id),
      counts: {
        completedTotal,
        inProgressTotal,
        bookmarksCount: Number(libraryCountsRes.rows[0]?.bookmarks_count ?? 0),
        notesCount: Number(libraryCountsRes.rows[0]?.notes_count ?? 0),
      },
    };
  }
}
