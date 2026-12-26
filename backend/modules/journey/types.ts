import type { JourneyAttemptEvent, JourneyPreferencesPatch } from '../../../src/lib/journey/sync_merge.ts';
import type { StudyRecords } from '../../../src/lib/journey/study_records.ts';

export type JourneyAttemptEventRecord = JourneyAttemptEvent;
export type { JourneyPreferencesPatch };

export interface JourneyStateRecord {
  schemaVersion: 1;
  serverSeq: number;
  progress: Record<string, unknown>;
  updatedAt: string;
}

export interface JourneySyncInput {
  userId: string;
  placed?: string[];
  baseServerSeq?: number;
  preferences?: JourneyPreferencesPatch;
  study?: StudyRecords;
  clientUpdatedAt?: string;
  pendingAttempts: JourneyAttemptEventRecord[];
}

export interface JourneySyncResult {
  state: JourneyStateRecord;
  appliedAttemptIds: string[];
  duplicateAttemptIds: string[];
  appliedCount: number;
  duplicateCount: number;
  conflictMerged: boolean;
}

export interface JourneyMigrateGuestInput {
  userId: string;
  migrationId: string;
  guestProgress: Record<string, unknown>;
  clientUpdatedAt?: string;
}

export interface JourneyMigrateGuestResult {
  confirmed: boolean;
  alreadyMigrated: boolean;
  state: JourneyStateRecord;
  summary: {
    addedRecords: number;
    xpDelta: number;
  };
}

export interface JourneyRepository {
  getState(userId: string): Promise<JourneyStateRecord | null>;
  sync(input: JourneySyncInput): Promise<JourneySyncResult>;
  migrateGuest(input: JourneyMigrateGuestInput): Promise<JourneyMigrateGuestResult>;
}
