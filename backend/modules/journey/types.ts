export interface JourneyAttemptEventRecord {
  attemptId: string;
  itemId: string;
  slot: number;
  ok: boolean;
  mode: 'lesson' | 'placement' | 'review' | 'sprint';
  answeredAt: string;
  sprintGoal?: 'exam' | 'engineer' | 'graduate';
  sprintScore?: number;
}

export interface JourneyPreferencesPatch {
  goal: 'exam' | 'engineer' | 'graduate';
  target: 2 | 4 | 8;
  specialty: string;
  startAt?: string;
}

export interface JourneyStateRecord {
  schemaVersion: 1;
  serverSeq: number;
  progress: Record<string, unknown>;
  updatedAt: string;
}

export interface JourneySyncInput {
  userId: string;
  baseServerSeq?: number;
  preferences?: JourneyPreferencesPatch;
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
