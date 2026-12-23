import crypto from 'node:crypto';
import { extractFrame2DSummaryMetadata } from './frame2d_schema.ts';
import type {
  CreateSavedProjectInput,
  ProjectsRepository,
  SavedProjectKind,
  SavedProjectListItem,
  SavedProjectRecord,
  UpdateSavedProjectInput,
  UpdateSavedProjectResult,
} from './types.ts';

interface StoredRow {
  id: string;
  userId: string;
  projectKind: SavedProjectKind;
  title: string;
  schemaVersion: number;
  sizeBytes: number;
  payload: Record<string, unknown>;
  isDeleted: boolean;
  version: number;
  updatedAt: string;
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function toListItem(row: StoredRow): SavedProjectListItem {
  return {
    id: row.id,
    userId: row.userId,
    projectKind: row.projectKind,
    title: row.title,
    schemaVersion: row.schemaVersion,
    sizeBytes: row.sizeBytes,
    version: row.version,
    updatedAt: row.updatedAt,
    summary:
      row.projectKind === 'frame2d'
        ? extractFrame2DSummaryMetadata(row.payload)
        : {},
  };
}

function toRecord(row: StoredRow): SavedProjectRecord {
  return {
    ...toListItem(row),
    payload: deepClone(row.payload),
  };
}

export class InMemoryProjectsRepository implements ProjectsRepository {
  private readonly rows = new Map<string, StoredRow>();

  async listProjects(
    userId: string,
    opts?: { projectKind?: SavedProjectKind; limit?: number }
  ): Promise<SavedProjectListItem[]> {
    const limit = Math.max(1, Math.min(100, opts?.limit ?? 50));
    const filtered: StoredRow[] = [];
    for (const row of this.rows.values()) {
      if (row.userId !== userId || row.isDeleted) continue;
      if (opts?.projectKind && row.projectKind !== opts.projectKind) continue;
      filtered.push(row);
    }
    filtered.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return filtered.slice(0, limit).map(toListItem);
  }

  async countActiveProjects(userId: string): Promise<number> {
    let count = 0;
    for (const row of this.rows.values()) {
      if (row.userId === userId && !row.isDeleted) count += 1;
    }
    return count;
  }

  async getProjectById(userId: string, projectId: string): Promise<SavedProjectRecord | null> {
    const row = this.rows.get(projectId);
    if (!row || row.userId !== userId || row.isDeleted) return null;
    return toRecord(row);
  }

  async createProject(
    userId: string,
    input: CreateSavedProjectInput
  ): Promise<SavedProjectRecord> {
    const now = new Date().toISOString();
    const row: StoredRow = {
      id: crypto.randomUUID(),
      userId,
      projectKind: input.projectKind,
      title: input.title,
      schemaVersion: input.schemaVersion,
      sizeBytes: input.sizeBytes,
      payload: deepClone(input.payload),
      isDeleted: false,
      version: 1,
      updatedAt: now,
    };
    this.rows.set(row.id, row);
    return toRecord(row);
  }

  async updateProject(
    userId: string,
    projectId: string,
    input: UpdateSavedProjectInput
  ): Promise<UpdateSavedProjectResult> {
    const row = this.rows.get(projectId);
    if (!row || row.userId !== userId || row.isDeleted) {
      return { status: 'not_found' };
    }
    if (row.version !== input.expectedVersion) {
      return {
        status: 'conflict',
        currentVersion: row.version,
        updatedAt: row.updatedAt,
      };
    }

    const updated: StoredRow = {
      ...row,
      title: input.title,
      schemaVersion: input.schemaVersion,
      sizeBytes: input.sizeBytes,
      payload: deepClone(input.payload),
      version: row.version + 1,
      updatedAt: new Date().toISOString(),
    };
    this.rows.set(projectId, updated);
    return { status: 'updated', project: toRecord(updated) };
  }

  async deleteProject(userId: string, projectId: string): Promise<boolean> {
    const row = this.rows.get(projectId);
    if (!row || row.userId !== userId || row.isDeleted) return false;
    row.isDeleted = true;
    row.version += 1;
    row.updatedAt = new Date().toISOString();
    return true;
  }

  async purgeUserProjects(userId: string): Promise<void> {
    for (const [id, row] of this.rows.entries()) {
      if (row.userId === userId) this.rows.delete(id);
    }
  }

  exportSnapshot(): Array<[string, StoredRow]> {
    return Array.from(this.rows.entries());
  }

  importSnapshot(entries: Array<[string, StoredRow]> | undefined): void {
    this.rows.clear();
    for (const [k, v] of entries ?? []) this.rows.set(k, v);
  }
}
