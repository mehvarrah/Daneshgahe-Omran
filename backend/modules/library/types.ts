export type BookmarkContentKind = 'lesson' | 'module' | 'reader_anchor';

export interface LessonBookmarkRecord {
  id: string;
  userId: string;
  contentKind: BookmarkContentKind;
  contentId: string;
  anchorId: string;
  label: string;
  isDeleted: boolean;
  version: number;
  updatedAt: Date;
}

export interface LessonNoteRecord {
  id: string;
  userId: string;
  contentId: string;
  body: string;
  isDeleted: boolean;
  version: number;
  conflictParentId: string | null;
  updatedAt: Date;
}

export interface UpsertBookmarkInput {
  contentKind: BookmarkContentKind;
  contentId: string;
  anchorId?: string;
  label?: string;
  saved: boolean;
}

export interface UpsertNoteInput {
  contentId: string;
  body: string;
  isDeleted?: boolean;
  expectedVersion?: number;
}

export interface UpsertNoteResult {
  note: LessonNoteRecord;
  conflictCopy: LessonNoteRecord | null;
}

export interface LibraryQueryOptions {
  q?: string;
  facultyId?: string;
  kind?: 'all' | 'bookmark' | 'note';
  limit?: number;
  cursor?: string;
}

export interface LibraryItemView {
  itemType: 'bookmark' | 'note';
  id: string;
  contentKind: BookmarkContentKind | 'note';
  contentId: string;
  facultyId: string | null;
  anchorId: string;
  label: string;
  body: string;
  conflictParentId: string | null;
  version: number;
  updatedAt: Date;
}

export interface LibraryItemsPage {
  items: LibraryItemView[];
  nextCursor: string | null;
  counts: {
    bookmarks: number;
    notes: number;
  };
}

export interface LibraryRepository {
  listLibraryItems(userId: string, opts?: LibraryQueryOptions): Promise<LibraryItemsPage>;
  listActiveBookmarks(userId: string): Promise<LessonBookmarkRecord[]>;
  listActiveNotes(userId: string): Promise<LessonNoteRecord[]>;
  upsertBookmark(userId: string, input: UpsertBookmarkInput): Promise<LessonBookmarkRecord>;
  upsertNote(userId: string, input: UpsertNoteInput): Promise<UpsertNoteResult>;
  deleteNoteById(userId: string, noteId: string): Promise<LessonNoteRecord | null>;
}
