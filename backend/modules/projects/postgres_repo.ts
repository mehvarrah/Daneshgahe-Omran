import type { Pool } from 'pg';
import type { ProjectsRepository } from './types.ts';

export interface SavedProjectRecord {
  readonly id: string;
  readonly version: number;
  readonly summary: {
    readonly nodeCount: number;
    readonly memberCount: number;
  };
}

export type UpdateProjectResult =
  | { readonly status: 'updated'; readonly project: SavedProjectRecord }
  | { readonly status: 'conflict' }
  | { readonly status: 'not_found' };

export class PostgresProjectsRepository implements ProjectsRepository {
  readonly kind = 'postgres_unavailable';
  readonly pool: Pool;
  constructor(pool: Pool) {
    this.pool = pool;
  }

  async createProject(
    _userId: string,
    _input: Record<string, unknown>
  ): Promise<SavedProjectRecord> {
    throw new Error('Projects repository implementation is not yet synced from GitHub.');
  }

  async updateProject(
    _userId: string,
    _projectId: string,
    _input: Record<string, unknown>
  ): Promise<UpdateProjectResult> {
    throw new Error('Projects repository implementation is not yet synced from GitHub.');
  }

  async listProjects(
    _userId: string,
    _options?: { readonly projectKind?: string }
  ): Promise<readonly SavedProjectRecord[]> {
    throw new Error('Projects repository implementation is not yet synced from GitHub.');
  }

  async getProjectById(
    _userId: string,
    _projectId: string
  ): Promise<SavedProjectRecord | null> {
    throw new Error('Projects repository implementation is not yet synced from GitHub.');
  }

  async deleteProject(_userId: string, _projectId: string): Promise<boolean> {
    throw new Error('Projects repository implementation is not yet synced from GitHub.');
  }
}
