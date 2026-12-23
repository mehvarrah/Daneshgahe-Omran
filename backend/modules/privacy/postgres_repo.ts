import type { Pool } from 'pg';
import type { PrivacyRepository } from './types.ts';

export interface UserExportDocument {
  readonly counts: {
    readonly completedLessons: number;
    readonly notes: number;
    readonly savedProjects: number;
  };
}

export interface DeleteAccountResult {
  readonly deleted: boolean;
  readonly tombstoneRecorded: boolean;
}

export interface TombstoneRecord {
  readonly userIdHashHex: string;
  readonly emailHashHex: string;
  readonly deletedAt: string;
}

export class PostgresPrivacyRepository implements PrivacyRepository {
  readonly kind = 'postgres_unavailable';
  readonly pool: Pool;
  constructor(pool: Pool) {
    this.pool = pool;
  }

  async buildUserExport(_userId: string): Promise<UserExportDocument | null> {
    throw new Error('Privacy repository implementation is not yet synced from GitHub.');
  }

  async deleteAccountAndRecordTombstone(_input: {
    userId: string;
    normalizedEmail: string;
    userIdHash: Buffer;
    emailHash: Buffer;
  }): Promise<DeleteAccountResult> {
    throw new Error('Privacy repository implementation is not yet synced from GitHub.');
  }

  async findTombstoneByUserIdHash(_userIdHash: Buffer): Promise<TombstoneRecord | null> {
    throw new Error('Privacy repository implementation is not yet synced from GitHub.');
  }
}
