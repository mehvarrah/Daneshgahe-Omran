import { applyAttemptEvents, mergeJourneyProgress } from '../../../src/lib/journey/sync_merge.ts';
import { progressSchema } from '../../../src/lib/journey/progress_state.ts';
import { mergeStudy } from '../../../src/lib/journey/study_records.ts';

import type {
  JourneyAttemptEventRecord,
  JourneyMigrateGuestInput,
  JourneyMigrateGuestResult,
  JourneyRepository,
  JourneyStateRecord,
  JourneySyncInput,
  JourneySyncResult,
} from './types.ts';

interface StoredJourneyUserData {
  serverSeq: number;
  progress: Record<string, unknown>;
  updatedAt: string;
  attemptIds: string[];
  migrationIds: string[];
}

interface SnapshotEnvelope {
  version: 1;
  users: Record<string, StoredJourneyUserData>;
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

export class InMemoryJourneyRepository implements JourneyRepository {
  private readonly users = new Map<string, StoredJourneyUserData>();

  async getState(userId: string): Promise<JourneyStateRecord | null> {
    const row = this.users.get(userId);
    if (!row) return null;
    return {
      schemaVersion: 1,
      serverSeq: row.serverSeq,
      progress: structuredClone(row.progress),
      updatedAt: row.updatedAt,
    };
  }

  async sync(input: JourneySyncInput): Promise<JourneySyncResult> {
    const existing = this.users.get(input.userId);
    const conflictMerged =
      existing !== undefined &&
      input.baseServerSeq !== undefined &&
      input.baseServerSeq < existing.serverSeq;

    // Fail without overwriting an unreadable stored snapshot.
    const base = existing ? progressSchema.parse(existing.progress) : null;
    const fresh: JourneyAttemptEventRecord[] = [];
    const seen = new Set(existing?.attemptIds ?? []);
    const appliedAttemptIds: string[] = [];
    const duplicateAttemptIds: string[] = [];

    for (const ev of input.pendingAttempts) {
      if (seen.has(ev.attemptId)) {
        duplicateAttemptIds.push(ev.attemptId);
        continue;
      }
      seen.add(ev.attemptId);
      fresh.push(ev);
      appliedAttemptIds.push(ev.attemptId);
    }

    const progress = applyAttemptEvents(base, fresh, input.preferences);
    // A v1 account cache can contain placement credits with no attempt event.
    // Restore those credits without inferring a score or an FSRS review.
    const extraCredits = input.placed?.filter(id => !progress.placed.includes(id));
    if (extraCredits?.length) progress.placed = [...new Set([...progress.placed, ...extraCredits])];
    if (input.study) progress.study = mergeStudy(progress.study, input.study);
    const nowIso = new Date().toISOString();
    const shouldBumpSeq = !existing || Boolean(input.preferences || input.study || extraCredits?.length) || appliedAttemptIds.length > 0;
    const serverSeq = shouldBumpSeq ? (existing?.serverSeq ?? 0) + 1 : existing.serverSeq;
    const updatedAt = shouldBumpSeq ? nowIso : existing.updatedAt;

    this.users.set(input.userId, {
      serverSeq,
      progress,
      updatedAt,
      attemptIds: Array.from(seen),
      migrationIds: existing ? [...existing.migrationIds] : [],
    });

    return {
      state: {
        schemaVersion: 1,
        serverSeq,
        progress: structuredClone(progress),
        updatedAt,
      },
      appliedAttemptIds,
      duplicateAttemptIds,
      appliedCount: appliedAttemptIds.length,
      duplicateCount: duplicateAttemptIds.length,
      conflictMerged,
    };
  }

  async migrateGuest(input: JourneyMigrateGuestInput): Promise<JourneyMigrateGuestResult> {
    const existing = this.users.get(input.userId);
    if (existing && existing.migrationIds.includes(input.migrationId)) {
      return {
        confirmed: true,
        alreadyMigrated: true,
        state: {
          schemaVersion: 1,
          serverSeq: existing.serverSeq,
          progress: structuredClone(existing.progress),
          updatedAt: existing.updatedAt,
        },
        summary: { addedRecords: 0, xpDelta: 0 },
      };
    }

    const base = existing ? progressSchema.parse(existing.progress) : null;
    const guest = progressSchema.parse(input.guestProgress);
    const merged = mergeJourneyProgress(base, guest);
    // Standalone v1 notebooks have no path preferences of their own.
    if (base && guest.study && !guest.xp && !guest.placed.length && !Object.keys(guest.records).length) {
      merged.goal = base.goal;
      merged.specialty = base.specialty;
      merged.target = base.target;
      merged.startAt = base.startAt;
    }
    const addedRecords = Object.keys(merged.records).length - Object.keys(base?.records ?? {}).length;
    const xpDelta = merged.xp - (base?.xp ?? 0);
    const nowIso = new Date().toISOString();
    const serverSeq = (existing?.serverSeq ?? 0) + 1;

    this.users.set(input.userId, {
      serverSeq,
      progress: merged,
      updatedAt: nowIso,
      attemptIds: existing ? [...existing.attemptIds] : [],
      migrationIds: [...(existing?.migrationIds ?? []), input.migrationId],
    });

    return {
      confirmed: true,
      alreadyMigrated: false,
      state: {
        schemaVersion: 1,
        serverSeq,
        progress: structuredClone(merged),
        updatedAt: nowIso,
      },
      summary: { addedRecords, xpDelta },
    };
  }

  purgeUser(userId: string): void {
    this.users.delete(userId);
  }

  exportSnapshot(): SnapshotEnvelope {
    const out: Record<string, StoredJourneyUserData> = {};
    for (const [userId, data] of this.users.entries()) {
      out[userId] = structuredClone(data);
    }
    return { version: 1, users: out };
  }

  hydrateSnapshot(raw: unknown): void {
    if (!isRecord(raw) || !isRecord(raw.users)) return;
    this.users.clear();
    for (const [userId, val] of Object.entries(raw.users)) {
      if (!isRecord(val) || !isRecord(val.progress)) continue;
      this.users.set(userId, {
        serverSeq: typeof val.serverSeq === 'number' ? val.serverSeq : 1,
        progress: val.progress,
        updatedAt: typeof val.updatedAt === 'string' ? val.updatedAt : new Date().toISOString(),
        attemptIds: Array.isArray(val.attemptIds)
          ? val.attemptIds.filter((x): x is string => typeof x === 'string')
          : [],
        migrationIds: Array.isArray(val.migrationIds)
          ? val.migrationIds.filter((x): x is string => typeof x === 'string')
          : [],
      });
    }
  }
}
