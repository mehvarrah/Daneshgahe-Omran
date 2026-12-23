import type { Pool } from 'pg';
import type { SyncRepository } from './types.ts';

export interface SyncPushOperationResult {
  readonly status: 'applied' | 'conflict' | 'rejected';
  readonly duplicate: boolean;
  readonly serverSeq: number;
  readonly staleIgnored?: boolean;
  readonly position?: { readonly sectionIndex: number };
  readonly conflictCopy?: Record<string, unknown>;
  readonly bookmark?: { readonly isDeleted: boolean };
}

export interface SyncPushResponse {
  readonly results: readonly SyncPushOperationResult[];
}

export interface SyncPullResponse {
  readonly operations: readonly Record<string, unknown>[];
}

export class PostgresSyncRepository implements SyncRepository {
  readonly kind = 'postgres_unavailable';
  readonly pool: Pool;
  constructor(pool: Pool) {
    this.pool = pool;
  }

  async pushOperations(
    _userId: string,
    _ops: readonly Record<string, unknown>[]
  ): Promise<SyncPushResponse> {
    throw new Error('Sync repository implementation is not yet synced from GitHub.');
  }

  async pullSince(
    _userId: string,
    _sinceSeq: number,
    _limit: number
  ): Promise<SyncPullResponse> {
    throw new Error('Sync repository implementation is not yet synced from GitHub.');
  }
}
