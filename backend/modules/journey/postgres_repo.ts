import type { Pool } from 'pg';
import { withTransaction } from '../../db/pool.ts';
import { InMemoryJourneyRepository } from './memory_repo.ts';
import type {
  JourneyMigrateGuestInput,
  JourneyMigrateGuestResult,
  JourneyRepository,
  JourneyStateRecord,
  JourneySyncInput,
  JourneySyncResult,
} from './types.ts';

function toStateRecord(row: {
  server_seq: string | number;
  progress_json: Record<string, unknown>;
  updated_at: Date | string;
}): JourneyStateRecord {
  return {
    schemaVersion: 1,
    serverSeq: Number(row.server_seq),
    progress: row.progress_json,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
  };
}

export class PostgresJourneyRepository implements JourneyRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getState(userId: string): Promise<JourneyStateRecord | null> {
    const res = await this.pool.query(
      `SELECT server_seq, progress_json, updated_at
         FROM journey_states
        WHERE user_id = $1`,
      [userId]
    );
    if (res.rowCount === 0) return null;
    return toStateRecord(res.rows[0]);
  }

  async sync(input: JourneySyncInput): Promise<JourneySyncResult> {
    return withTransaction(this.pool, async (client) => {
      // A first sync has no journey_states row to lock. Serialize writes per
      // account even when migration and the first answer arrive concurrently.
      await client.query('SELECT id FROM users WHERE id = $1 FOR NO KEY UPDATE', [input.userId]);
      const stateRes = await client.query(
        `SELECT server_seq, progress_json, updated_at
           FROM journey_states
          WHERE user_id = $1
          FOR UPDATE`,
        [input.userId]
      );
      const existing = stateRes.rowCount ? toStateRecord(stateRes.rows[0]) : null;

      const helper = new InMemoryJourneyRepository();
      if (existing) {
        helper.hydrateSnapshot({
          version: 1,
          users: {
            [input.userId]: {
              serverSeq: existing.serverSeq,
              progress: existing.progress,
              updatedAt: existing.updatedAt,
              attemptIds: [],
              migrationIds: [],
            },
          },
        });
      }

      const freshAttempts = [];
      const duplicateAttemptIds: string[] = [];
      for (const ev of input.pendingAttempts) {
        const ins = await client.query(
          `INSERT INTO journey_attempts (user_id, attempt_id, item_id, slot, ok, mode, answered_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (user_id, attempt_id) DO NOTHING`,
          [input.userId, ev.attemptId, ev.itemId, ev.slot, ev.ok, ev.mode, ev.answeredAt]
        );
        if (ins.rowCount && ins.rowCount > 0) {
          freshAttempts.push(ev);
        } else {
          duplicateAttemptIds.push(ev.attemptId);
        }
      }

      const syncRes = await helper.sync({
        ...input,
        pendingAttempts: freshAttempts,
      });

      await client.query(
        `INSERT INTO journey_states (user_id, server_seq, progress_json, updated_at)
         VALUES ($1, $2, $3::jsonb, $4)
         ON CONFLICT (user_id) DO UPDATE
           SET server_seq = EXCLUDED.server_seq,
               progress_json = EXCLUDED.progress_json,
               updated_at = EXCLUDED.updated_at`,
        [
          input.userId,
          syncRes.state.serverSeq,
          JSON.stringify(syncRes.state.progress),
          syncRes.state.updatedAt,
        ]
      );

      return {
        ...syncRes,
        duplicateAttemptIds,
        duplicateCount: duplicateAttemptIds.length,
      };
    });
  }

  async migrateGuest(input: JourneyMigrateGuestInput): Promise<JourneyMigrateGuestResult> {
    return withTransaction(this.pool, async (client) => {
      // A first sync has no journey_states row to lock. Serialize writes per
      // account even when migration and the first answer arrive concurrently.
      await client.query('SELECT id FROM users WHERE id = $1 FOR NO KEY UPDATE', [input.userId]);
      const stateRes = await client.query(
        `SELECT server_seq, progress_json, updated_at
           FROM journey_states
          WHERE user_id = $1
          FOR UPDATE`,
        [input.userId]
      );
      const existing = stateRes.rowCount ? toStateRecord(stateRes.rows[0]) : null;

      const migIns = await client.query(
        `INSERT INTO journey_guest_migrations (user_id, migration_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, migration_id) DO NOTHING`,
        [input.userId, input.migrationId]
      );
      if (!migIns.rowCount || migIns.rowCount === 0) {
        return {
          confirmed: true,
          alreadyMigrated: true,
          state: existing ?? {
            schemaVersion: 1,
            serverSeq: 0,
            progress: {},
            updatedAt: new Date().toISOString(),
          },
          summary: { addedRecords: 0, xpDelta: 0 },
        };
      }

      const helper = new InMemoryJourneyRepository();
      if (existing) {
        helper.hydrateSnapshot({
          version: 1,
          users: {
            [input.userId]: {
              serverSeq: existing.serverSeq,
              progress: existing.progress,
              updatedAt: existing.updatedAt,
              attemptIds: [],
              migrationIds: [],
            },
          },
        });
      }

      const res = await helper.migrateGuest(input);
      await client.query(
        `INSERT INTO journey_states (user_id, server_seq, progress_json, updated_at)
         VALUES ($1, $2, $3::jsonb, $4)
         ON CONFLICT (user_id) DO UPDATE
           SET server_seq = EXCLUDED.server_seq,
               progress_json = EXCLUDED.progress_json,
               updated_at = EXCLUDED.updated_at`,
        [input.userId, res.state.serverSeq, JSON.stringify(res.state.progress), res.state.updatedAt]
      );
      return res;
    });
  }
}
