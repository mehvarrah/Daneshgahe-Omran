import type { Pool } from 'pg';
import { inferFacultyIdFromContentId, matchesLibraryQuery } from './persian_normalize.ts';
import type {
  BookmarkContentKind,
  LessonBookmarkRecord,
  LessonNoteRecord,
  LibraryItemsPage,
  LibraryItemView,
  LibraryQueryOptions,
  LibraryRepository,
  UpsertBookmarkInput,
  UpsertNoteInput,
  UpsertNoteResult,
} from './types.ts';

interface BookmarkRow {
  id: string;
  user_id: string;
  content_kind: BookmarkContentKind;
  content_id: string;
  anchor_id: string;
  label: string;
  is_deleted: boolean;
  version: number;
  updated_at: Date;
}

interface NoteRow {
  id: string;
  user_id: string;
  content_id: string;
  body: string;
  is_deleted: boolean;
  version: number;
  conflict_parent_id: string | null;
  updated_at: Date;
}

function mapBookmark(row: BookmarkRow): LessonBookmarkRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentKind: row.content_kind,
    contentId: row.content_id,
    anchorId: row.anchor_id,
    label: row.label,
    isDeleted: Boolean(row.is_deleted),
    version: Number(row.version),
    updatedAt: row.updated_at,
  };
}

function mapNote(row: NoteRow): LessonNoteRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentId: row.content_id,
    body: row.body,
    isDeleted: Boolean(row.is_deleted),
    version: Number(row.version),
    conflictParentId: row.conflict_parent_id,
    updatedAt: row.updated_at,
  };
}

function decodeCursorOffset(cursor?: string): number {
  if (!cursor) return 0;
  try {
    const raw = Buffer.from(cursor, 'base64url').toString('utf8');
    const parsed = JSON.parse(raw) as { offset?: unknown };
    if (typeof parsed.offset === 'number' && Number.isInteger(parsed.offset) && parsed.offset >= 0) {
      return parsed.offset;
    }
  } catch {
    // Invalid cursor falls back to 0
  }
  return 0;
}

function encodeCursorOffset(offset: number): string {
  return Buffer.from(JSON.stringify({ offset }), 'utf8').toString('base64url');
}

export class PostgresLibraryRepository implements LibraryRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async listActiveBookmarks(userId: string): Promise<LessonBookmarkRecord[]> {
    const res = await this.pool.query<BookmarkRow>(
      `SELECT id, user_id, content_kind, content_id, anchor_id, label, is_deleted, version, updated_at
       FROM lesson_bookmarks
       WHERE user_id = $1 AND is_deleted = FALSE
       ORDER BY updated_at DESC, id ASC LIMIT 10000`,
      [userId]
    );
    return res.rows.map(mapBookmark);
  }

  async listActiveNotes(userId: string): Promise<LessonNoteRecord[]> {
    const res = await this.pool.query<NoteRow>(
      `SELECT id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at
       FROM lesson_notes
       WHERE user_id = $1 AND is_deleted = FALSE
       ORDER BY updated_at DESC, id ASC LIMIT 10000`,
      [userId]
    );
    return res.rows.map(mapNote);
  }

  async listLibraryItems(userId: string, opts: LibraryQueryOptions = {}): Promise<LibraryItemsPage> {
    const kind = opts.kind ?? 'all';
    const limit = Math.max(1, Math.min(100, Math.floor(opts.limit ?? 30)));
    const offset = decodeCursorOffset(opts.cursor);

    const [bookmarks, notes] = await Promise.all([
      this.listActiveBookmarks(userId),
      this.listActiveNotes(userId),
    ]);

    const combined: LibraryItemView[] = [];
    if (kind === 'all' || kind === 'bookmark') {
      for (const b of bookmarks) {
        combined.push({
          itemType: 'bookmark',
          id: b.id,
          contentKind: b.contentKind,
          contentId: b.contentId,
          facultyId: inferFacultyIdFromContentId(b.contentId),
          anchorId: b.anchorId,
          label: b.label,
          body: '',
          conflictParentId: null,
          version: b.version,
          updatedAt: b.updatedAt,
        });
      }
    }
    if (kind === 'all' || kind === 'note') {
      for (const n of notes) {
        combined.push({
          itemType: 'note',
          id: n.id,
          contentKind: 'note',
          contentId: n.contentId,
          facultyId: inferFacultyIdFromContentId(n.contentId),
          anchorId: '',
          label: '',
          body: n.body,
          conflictParentId: n.conflictParentId,
          version: n.version,
          updatedAt: n.updatedAt,
        });
      }
    }

    const filtered = combined
      .filter((item) => {
        if (opts.facultyId && item.facultyId !== opts.facultyId) return false;
        if (opts.q && !matchesLibraryQuery(opts.q, [item.contentId, item.label, item.body, item.anchorId])) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const diff = b.updatedAt.getTime() - a.updatedAt.getTime();
        if (diff !== 0) return diff;
        return a.id.localeCompare(b.id);
      });

    const pageItems = filtered.slice(offset, offset + limit);
    const nextCursor = offset + limit < filtered.length ? encodeCursorOffset(offset + limit) : null;

    return {
      items: pageItems,
      nextCursor,
      counts: {
        bookmarks: bookmarks.length,
        notes: notes.length,
      },
    };
  }

  async upsertBookmark(userId: string, input: UpsertBookmarkInput): Promise<LessonBookmarkRecord> {
    const anchorId = (input.anchorId ?? '').slice(0, 160);
    const label = (input.label ?? '').slice(0, 240);
    const isDeleted = !input.saved;

    const res = await this.pool.query<BookmarkRow>(
      `INSERT INTO lesson_bookmarks (
         user_id, content_kind, content_id, anchor_id, label, is_deleted, version, updated_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, 1, NOW())
       ON CONFLICT (user_id, content_kind, content_id, anchor_id)
       DO UPDATE SET
         label = CASE WHEN LENGTH(EXCLUDED.label) > 0 THEN EXCLUDED.label ELSE lesson_bookmarks.label END,
         is_deleted = EXCLUDED.is_deleted,
         version = lesson_bookmarks.version + 1,
         updated_at = NOW()
       RETURNING id, user_id, content_kind, content_id, anchor_id, label, is_deleted, version, updated_at`,
      [userId, input.contentKind, input.contentId, anchorId, label, isDeleted]
    );
    return mapBookmark(res.rows[0]);
  }

  async upsertNote(userId: string, input: UpsertNoteInput): Promise<UpsertNoteResult> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const existingRes = await client.query<NoteRow>(
        `SELECT id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at
         FROM lesson_notes
         WHERE user_id = $1 AND content_id = $2 AND is_deleted = FALSE AND conflict_parent_id IS NULL
         FOR UPDATE`,
        [userId, input.contentId]
      );
      const existing = existingRes.rows[0] ? mapNote(existingRes.rows[0]) : null;
      const trimmedBody = input.body.trim();
      const shouldDelete = Boolean(input.isDeleted) || trimmedBody.length === 0;

      if (shouldDelete) {
        if (!existing) {
          const insertedTombstone = await client.query<NoteRow>(
            `INSERT INTO lesson_notes (user_id, content_id, body, is_deleted, version, updated_at)
             VALUES ($1, $2, '', TRUE, 1, NOW())
             RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
            [userId, input.contentId]
          );
          await client.query('COMMIT');
          return { note: mapNote(insertedTombstone.rows[0]), conflictCopy: null };
        }
        const deletedRes = await client.query<NoteRow>(
          `UPDATE lesson_notes
           SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
           WHERE id = $1 AND user_id = $2
           RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
          [existing.id, userId]
        );
        await client.query('COMMIT');
        return { note: mapNote(deletedRes.rows[0]), conflictCopy: null };
      }

      if (!existing) {
        const insertedRes = await client.query<NoteRow>(
          `INSERT INTO lesson_notes (user_id, content_id, body, is_deleted, version, updated_at)
           VALUES ($1, $2, $3, FALSE, 1, NOW())
           RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
          [userId, input.contentId, input.body]
        );
        await client.query('COMMIT');
        return { note: mapNote(insertedRes.rows[0]), conflictCopy: null };
      }

      // Conflict-preserving optimistic concurrency check: never silently overwrite differing note!
      if (
        input.expectedVersion !== undefined &&
        input.expectedVersion !== existing.version &&
        existing.body !== input.body
      ) {
        const conflictRes = await client.query<NoteRow>(
          `INSERT INTO lesson_notes (
             user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at
           )
           VALUES ($1, $2, $3, FALSE, 1, $4, NOW())
           RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
          [userId, input.contentId, input.body, existing.id]
        );
        await client.query('COMMIT');
        return {
          note: existing,
          conflictCopy: mapNote(conflictRes.rows[0]),
        };
      }

      if (existing.body === input.body) {
        await client.query('COMMIT');
        return { note: existing, conflictCopy: null };
      }

      const updatedRes = await client.query<NoteRow>(
        `UPDATE lesson_notes
         SET body = $3, version = version + 1, updated_at = NOW()
         WHERE id = $1 AND user_id = $2
         RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
        [existing.id, userId, input.body]
      );
      await client.query('COMMIT');
      return { note: mapNote(updatedRes.rows[0]), conflictCopy: null };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async deleteNoteById(userId: string, noteId: string): Promise<LessonNoteRecord | null> {
    const res = await this.pool.query<NoteRow>(
      `UPDATE lesson_notes
       SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
       WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE
       RETURNING id, user_id, content_id, body, is_deleted, version, conflict_parent_id, updated_at`,
      [noteId, userId]
    );
    return res.rows[0] ? mapNote(res.rows[0]) : null;
  }
}
