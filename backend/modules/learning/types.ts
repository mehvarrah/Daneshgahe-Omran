export type ContentKind = 'lesson' | 'chapter' | 'module' | 'eng_studio';
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';
export type CompletionSource = 'explicit_user' | 'local_import';

export interface LessonProgressRecord {
  id: string;
  userId: string;
  contentKind: ContentKind;
  contentId: string;
  facultyId: string;
  contentVersion: string;
  status: ProgressStatus;
  completionSource: CompletionSource;
  version: number;
  completedAt: Date | null;
  updatedAt: Date;
}

export interface StudyPositionRecord {
  id: string;
  userId: string;
  contentId: string;
  facultyId: string;
  sectionKey: string;
  sectionIndex: number | null;
  sectionTotal: number | null;
  readerProgressPct: number;
  mediaPositionSec: number;
  contentVersion: string;
  serverSeq: number;
  lastStudiedAt: Date;
}

export interface UpsertProgressInput {
  contentKind: ContentKind;
  contentId: string;
  facultyId: string;
  status: ProgressStatus;
  completionSource?: CompletionSource;
  contentVersion?: string;
}

export interface UpsertPositionInput {
  contentId: string;
  facultyId: string;
  sectionKey?: string;
  sectionIndex?: number | null;
  sectionTotal?: number | null;
  readerProgressPct?: number;
  mediaPositionSec?: number;
  contentVersion?: string;
}

export interface FacultyProgressCount {
  facultyId: string;
  completedCount: number;
  inProgressCount: number;
}

export interface DashboardSummaryData {
  resume: StudyPositionRecord | null;
  recentPositions: StudyPositionRecord[];
  completedByFaculty: FacultyProgressCount[];
  completedContentIds: string[];
  counts: {
    completedTotal: number;
    inProgressTotal: number;
    bookmarksCount: number;
    notesCount: number;
  };
}

export interface LearningRepository {
  upsertProgress(userId: string, input: UpsertProgressInput): Promise<LessonProgressRecord>;
  listProgress(userId: string): Promise<LessonProgressRecord[]>;
  upsertPosition(userId: string, input: UpsertPositionInput): Promise<StudyPositionRecord>;
  getDashboardSummary(userId: string): Promise<DashboardSummaryData>;
}
