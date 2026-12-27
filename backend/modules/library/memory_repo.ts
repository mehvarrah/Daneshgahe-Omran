import crypto from 'node:crypto';
import { inferFacultyIdFromContentId, matchesLibraryQuery } from './persian_normalize.ts';
import type {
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

function decodeCursorOffset(cursor?: string): number {
  if (!cursor) return 0;
  try {
    const parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as {
      offset?: unknown;
    };
    if (typeof parsed.offset === 'number' && Number.isInteger(parsed.offset) && parsed.offset >= 0) {
      return parsed.offset;
    }
  } catch {
    // Ignore invalid cursor
  }
  return 0;
}

function encodeCursorOffset(offset: number): string {
  return Buffer.from(JSON.stringify({ offset }), 'utf8').toString('base64url');
}

/**
 * Deterministic in-memory LibraryRepository strictly for automated unit/HTTP tests.
 */
export class InMemoryLibraryRepository implements LibraryRepository {
  readonly bookmarks = new Map<string, LessonBookmarkRecord>();
  readonly notes = new Map<string, LessonNoteRecord>();

  private bookmarkKey(
    userId: string,
    contentKind: string,
    contentId: string,
    anchorId: string
  ): string {
    return `${userId}:${contentKind}:${contentId}:${anchorId}`;
  }

  async listActiveBookmarks(userId: string): Promise<LessonBookmarkRecord[]> {
    return [...this.bookmarks.values()]
      .filter((b) => b.userId === userId && !b.isDeleted)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime() || a.id.localeCompare(b.id))
      .slice(0, 10000);
  }

  getActiveCounts(userId: string): { bookmarksCount: number; notesCount: number } {
    let bookmarksCount = 0;
    for (const b of this.bookmarks.values()) {
      if (b.userId === userId && !b.isDeleted) bookmarksCount += 1;
    }
    let notesCount = 0;
    for (const n of this.notes.values()) {
      if (n.userId === userId && !n.isDeleted) notesCount += 1;
    }
    return { bookmarksCount, notesCount };
  }

  async listActiveNotes(userId: string): Promise<LessonNoteRecord[]> {
    return [...this.notes.values()]
      .filter((n) => n.userId === userId && !n.isDeleted)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime() || a.id.localeCompare(b.id))
      .slice(0, 10000);
  }

  async listLibraryItems(userId: string, opts: LibraryQueryOptions = {}): Promise<LibraryItemsPage> {
    const kind = opts.kind ?? 'all';
    const limit = Math.max(1, Math.min(100, Math.floor(opts.limit ?? 30)));
    const offset = decodeCursorOffset(opts.cursor);

    const bookmarks = await this.listActiveBookmarks(userId);
    const notes = await this.listActiveNotes(userId);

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
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime() || a.id.localeCompare(b.id))
      .slice(0, 10000);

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
    const key = this.bookmarkKey(userId, input.contentKind, input.contentId, anchorId);
    const existing = this.bookmarks.get(key);
    const now = new Date();
    const record: LessonBookmarkRecord = existing
      ? {
          ...existing,
          label: label.length > 0 ? label : existing.label,
          isDeleted: !input.saved,
          version: existing.version + 1,
          updatedAt: now,
        }
      : {
          id: crypto.randomUUID(),
          userId,
          contentKind: input.contentKind,
          contentId: input.contentId,
          anchorId,
          label,
          isDeleted: !input.saved,
          version: 1,
          updatedAt: now,
        };
    this.bookmarks.set(key, record);
    return record;
  }

  async upsertNote(userId: string, input: UpsertNoteInput): Promise<UpsertNoteResult> {
    const existing =
      [...this.notes.values()].find(
        (n) =>
          n.userId === userId &&
          n.contentId === input.contentId &&
          !n.isDeleted &&
          n.conflictParentId === null
      ) ?? null;
    const now = new Date();
    const trimmed = input.body.trim();
    const shouldDelete = Boolean(input.isDeleted) || trimmed.length === 0;

    if (shouldDelete) {
      if (!existing) {
        const tombstone: LessonNoteRecord = {
          id: crypto.randomUUID(),
          userId,
          contentId: input.contentId,
          body: '',
          isDeleted: true,
          version: 1,
          conflictParentId: null,
          updatedAt: now,
        };
        this.notes.set(tombstone.id, tombstone);
        return { note: tombstone, conflictCopy: null };
      }
      const deleted: LessonNoteRecord = {
        ...existing,
        isDeleted: true,
        version: existing.version + 1,
        updatedAt: now,
      };
      this.notes.set(deleted.id, deleted);
      return { note: deleted, conflictCopy: null };
    }

    if (!existing) {
      const created: LessonNoteRecord = {
        id: crypto.randomUUID(),
        userId,
        contentId: input.contentId,
        body: input.body,
        isDeleted: false,
        version: 1,
        conflictParentId: null,
        updatedAt: now,
      };
      this.notes.set(created.id, created);
      return { note: created, conflictCopy: null };
    }

    if (
      input.expectedVersion !== undefined &&
      input.expectedVersion !== existing.version &&
      existing.body !== input.body
    ) {
      const conflictCopy: LessonNoteRecord = {
        id: crypto.randomUUID(),
        userId,
        contentId: input.contentId,
        body: input.body,
        isDeleted: false,
        version: 1,
        conflictParentId: existing.id,
        updatedAt: now,
      };
      this.notes.set(conflictCopy.id, conflictCopy);
      return { note: existing, conflictCopy };
    }

    if (existing.body === input.body) {
      return { note: existing, conflictCopy: null };
    }

    const updated: LessonNoteRecord = {
      ...existing,
      body: input.body,
      version: existing.version + 1,
      updatedAt: now,
    };
    this.notes.set(updated.id, updated);
    return { note: updated, conflictCopy: null };
  }

  async deleteNoteById(userId: string, noteId: string): Promise<LessonNoteRecord | null> {
    const existing = this.notes.get(noteId);
    if (!existing || existing.userId !== userId || existing.isDeleted) {
      return null;
    }
    const deleted: LessonNoteRecord = {
      ...existing,
      isDeleted: true,
      version: existing.version + 1,
      updatedAt: new Date(),
    };
    this.notes.set(deleted.id, deleted);
    return deleted;
  }

  exportSnapshot(): {
    bookmarks: Array<[string, LessonBookmarkRecord]>;
    notes: Array<[string, LessonNoteRecord]>;
  } {
    return {
      bookmarks: Array.from(this.bookmarks.entries()),
      notes: Array.from(this.notes.entries()),
    };
  }

  importSnapshot(snap: ReturnType<InMemoryLibraryRepository['exportSnapshot']> | undefined): void {
    const d = (v: Date | string): Date => (v instanceof Date ? v : new Date(v));
    this.bookmarks.clear();
    this.notes.clear();
    for (const [k, v] of snap?.bookmarks ?? []) {
      this.bookmarks.set(k, { ...v, updatedAt: d(v.updatedAt) });
    }
    for (const [k, v] of snap?.notes ?? []) {
      this.notes.set(k, { ...v, updatedAt: d(v.updatedAt) });
    }
  }
}
