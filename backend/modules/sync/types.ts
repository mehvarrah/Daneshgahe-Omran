import type {
  ContentKind,
  LessonProgressRecord,
  ProgressStatus,
  StudyPositionRecord,
} from '../learning/types.ts';
import type {
  BookmarkContentKind,
  LessonBookmarkRecord,
  LessonNoteRecord,
} from '../library/types.ts';

export type SyncEntityType =
  | 'lesson_progress'
  | 'study_position'
  | 'lesson_bookmark'
  | 'lesson_note';

export type SyncOpKind = 'set_state' | 'upsert' | 'delete';
export type SyncOpStatus = 'applied' | 'conflict' | 'rejected';

export type SyncOperationInput =
  | {
      opId: string;
      entityType: 'lesson_progress';
      opKind: 'set_state';
      clientUpdatedAt: string;
      payload: {
        contentKind: ContentKind;
        contentId: string;
        facultyId: string;
        status: ProgressStatus;
      };
    }
  | {
      opId: string;
      entityType: 'study_position';
      opKind: 'upsert';
      clientUpdatedAt: string;
      payload: {
        contentId: string;
        facultyId: string;
        sectionKey: string;
        sectionIndex: number | null;
        sectionTotal: number | null;
        readerProgressPct: number;
        mediaPositionSec: number;
        baseServerSeq?: number;
      };
    }
  | {
      opId: string;
      entityType: 'lesson_bookmark';
      opKind: 'set_state' | 'delete';
      clientUpdatedAt: string;
      payload: {
        contentKind: BookmarkContentKind;
        contentId: string;
        anchorId: string;
        label: string;
        saved: boolean;
      };
    }
  | {
      opId: string;
      entityType: 'lesson_note';
      opKind: 'upsert' | 'delete';
      clientUpdatedAt: string;
      payload: {
        contentId: string;
        noteId?: string;
        body?: string;
        expectedVersion?: number;
      };
    };

export interface SyncOperationLogRecord {
  opId: string;
  serverSeq: number;
  entityType: string;
  entityKey: string;
  opKind: SyncOpKind;
  status: SyncOpStatus;
  receivedAt: Date;
}

export interface SyncPushResultItem {
  opId: string;
  entityType: SyncEntityType;
  entityKey: string;
  opKind: SyncOpKind;
  status: SyncOpStatus;
  serverSeq: number;
  duplicate: boolean;
  staleIgnored?: boolean;
  reason?: string;
  progress?: LessonProgressRecord;
  position?: StudyPositionRecord;
  bookmark?: LessonBookmarkRecord;
  note?: LessonNoteRecord;
  conflictCopy?: LessonNoteRecord | null;
}

export interface SyncPushResponseData {
  serverSeq: number;
  results: SyncPushResultItem[];
}

export interface SyncPullResponseData {
  cursor: number;
  nextCursor: number;
  serverSeq: number;
  hasMore: boolean;
  operations: SyncOperationLogRecord[];
  snapshot: {
    progress: LessonProgressRecord[];
    positions: StudyPositionRecord[];
    bookmarks: LessonBookmarkRecord[];
    notes: LessonNoteRecord[];
  };
}

export interface SyncRepository {
  readonly kind?: string;
  pushOperations(
    userId: string,
    operations: SyncOperationInput[]
  ): Promise<SyncPushResponseData>;
  pullSince(userId: string, cursor: number, limit?: number): Promise<SyncPullResponseData>;
}
