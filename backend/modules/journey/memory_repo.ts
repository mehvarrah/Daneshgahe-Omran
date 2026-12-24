import type {
  JourneyAttemptEventRecord,
  JourneyMigrateGuestInput,
  JourneyMigrateGuestResult,
  JourneyPreferencesPatch,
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

function emptyProgress(prefs?: JourneyPreferencesPatch): Record<string, unknown> {
  return {
    goal: prefs?.goal ?? 'exam',
    target: prefs?.target ?? 4,
    specialty: prefs?.specialty ?? 'structures',
    ...(prefs?.startAt ? { startAt: prefs.startAt } : {}),
    records: {},
    placed: [],
    xp: 0,
    day: '',
    daily: 0,
    streak: 0,
    bestStreak: 0,
    best: {},
  };
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

function mergeProgressObjects(
  base: Record<string, unknown>,
  incoming: Record<string, unknown>
): { merged: Record<string, unknown>; addedRecords: number; xpDelta: number } {
  const baseRecords = isRecord(base.records) ? base.records : {};
  const incRecords = isRecord(incoming.records) ? incoming.records : {};
  const mergedRecords: Record<string, unknown> = { ...baseRecords };
  let addedRecords = 0;

  for (const [k, v] of Object.entries(incRecords)) {
    if (!(k in mergedRecords)) {
      mergedRecords[k] = v;
      addedRecords += 1;
    } else if (isRecord(mergedRecords[k]) && isRecord(v)) {
      const prev = mergedRecords[k] as Record<string, unknown>;
      mergedRecords[k] = {
        ...v,
        passed: Boolean(prev.passed) || Boolean(v.passed),
      };
    }
  }

  const basePlaced = Array.isArray(base.placed) ? base.placed.filter((x) => typeof x === 'string') : [];
  const incPlaced = Array.isArray(incoming.placed) ? incoming.placed.filter((x) => typeof x === 'string') : [];
  const placed = Array.from(new Set([...basePlaced, ...incPlaced])).slice(0, 3);

  const baseXp = typeof base.xp === 'number' && Number.isFinite(base.xp) ? base.xp : 0;
  const incXp = typeof incoming.xp === 'number' && Number.isFinite(incoming.xp) ? incoming.xp : 0;
  const nextXp = Math.max(baseXp, incXp);

  const baseBest = isRecord(base.best) ? base.best : {};
  const incBest = isRecord(incoming.best) ? incoming.best : {};
  const best: Record<string, unknown> = { ...baseBest };
  for (const [g, score] of Object.entries(incBest)) {
    const prevScore = typeof best[g] === 'number' ? (best[g] as number) : -1;
    if (typeof score === 'number' && score > prevScore) {
      best[g] = score;
    }
  }

  const baseBestStreak = typeof base.bestStreak === 'number' ? base.bestStreak : 0;
  const incBestStreak = typeof incoming.bestStreak === 'number' ? incoming.bestStreak : 0;

  return {
    merged: {
      ...base,
      ...incoming,
      records: mergedRecords,
      placed,
      xp: nextXp,
      best,
      bestStreak: Math.max(baseBestStreak, incBestStreak),
    },
    addedRecords,
    xpDelta: Math.max(0, nextXp - baseXp),
  };
}

function applyAttemptToRaw(
  progress: Record<string, unknown>,
  ev: JourneyAttemptEventRecord
): Record<string, unknown> {
  const records = isRecord(progress.records) ? { ...progress.records } : {};
  const key = `${ev.itemId}.${ev.slot}`;
  const prev = isRecord(records[key]) ? records[key] : null;
  const wasPassed = Boolean(prev?.passed);
  const nowSql = new Date(ev.answeredAt).toISOString().slice(0, 19).replace('T', ' ');
  const day = ev.answeredAt.slice(0, 10);
  const prevCard = prev && isRecord(prev.card) ? prev.card : null;
  const reps = (typeof prevCard?.reps === 'number' ? prevCard.reps : 0) + 1;
  const lapses = (typeof prevCard?.lapses === 'number' ? prevCard.lapses : 0) + (ev.ok ? 0 : 1);

  const gain = ev.ok ? (wasPassed ? 5 : 10) : 0;
  const xp = (typeof progress.xp === 'number' ? progress.xp : 0) + gain;
  const prevDay = typeof progress.day === 'string' ? progress.day : '';
  const daily = gain
    ? prevDay === day
      ? (typeof progress.daily === 'number' ? progress.daily : 0) + 1
      : 1
    : typeof progress.daily === 'number'
      ? progress.daily
      : 0;
  const streak = gain
    ? prevDay === day
      ? typeof progress.streak === 'number'
        ? progress.streak
        : 1
      : (typeof progress.streak === 'number' ? progress.streak : 0) + 1
    : typeof progress.streak === 'number'
      ? progress.streak
      : 0;
  const bestStreak = Math.max(typeof progress.bestStreak === 'number' ? progress.bestStreak : 0, streak);

  const placedBase = Array.isArray(progress.placed)
    ? progress.placed.filter((x) => typeof x === 'string')
    : [];
  const placed =
    ev.mode === 'placement' && ev.ok && !placedBase.includes(ev.itemId) && placedBase.length < 3
      ? [...placedBase, ev.itemId]
      : placedBase;

  const best = isRecord(progress.best) ? { ...progress.best } : {};
  if (ev.sprintGoal && ev.sprintScore !== undefined) {
    const prevBest = typeof best[ev.sprintGoal] === 'number' ? (best[ev.sprintGoal] as number) : -1;
    if (ev.sprintScore > prevBest) {
      best[ev.sprintGoal] = ev.sprintScore;
    }
  }

  records[key] = {
    passed: ev.ok || wasPassed,
    missed: !ev.ok,
    card: {
      due: nowSql,
      last_review: nowSql,
      state: ev.ok ? 2 : 1,
      stability: ev.ok ? Math.max(1, typeof prevCard?.stability === 'number' ? prevCard.stability : 1) : 0.5,
      difficulty: typeof prevCard?.difficulty === 'number' ? prevCard.difficulty : 5,
      reps,
      lapses,
    },
  };

  return {
    ...progress,
    records,
    placed,
    xp,
    day: gain ? day : prevDay,
    daily,
    streak,
    bestStreak,
    best,
  };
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

    let progress = existing ? structuredClone(existing.progress) : emptyProgress(input.preferences);
    if (input.preferences) {
      progress = {
        ...progress,
        goal: input.preferences.goal,
        target: input.preferences.target,
        specialty: input.preferences.specialty,
        ...(input.preferences.startAt !== undefined ? { startAt: input.preferences.startAt } : {}),
      };
    }

    const seen = new Set(existing?.attemptIds ?? []);
    const appliedAttemptIds: string[] = [];
    const duplicateAttemptIds: string[] = [];

    for (const ev of input.pendingAttempts) {
      if (seen.has(ev.attemptId)) {
        duplicateAttemptIds.push(ev.attemptId);
        continue;
      }
      seen.add(ev.attemptId);
      progress = applyAttemptToRaw(progress, ev);
      appliedAttemptIds.push(ev.attemptId);
    }

    const nowIso = new Date().toISOString();
    const shouldBumpSeq = !existing || Boolean(input.preferences) || appliedAttemptIds.length > 0;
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

    const base = existing ? structuredClone(existing.progress) : emptyProgress();
    const { merged, addedRecords, xpDelta } = mergeProgressObjects(base, input.guestProgress);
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
