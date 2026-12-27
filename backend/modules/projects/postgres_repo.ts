import type { Pool } from 'pg';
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

interface ProjectRow {
  id: string;
  user_id: string;
  project_kind: SavedProjectKind;
  title: string;
  schema_version: number;
  size_bytes: number;
  payload_json: Record<string, unknown>;
  version: number;
  updated_at: Date;
}

const COLUMNS =
  'id, user_id, project_kind, title, schema_version, size_bytes, payload_json, version, updated_at';

function toListItem(row: ProjectRow): SavedProjectListItem {
  return {
    id: row.id,
    userId: row.user_id,
    projectKind: row.project_kind,
    title: row.title,
    schemaVersion: Number(row.schema_version),
    sizeBytes: Number(row.size_bytes),
    version: Number(row.version),
    updatedAt: row.updated_at.toISOString(),
    summary:
      row.project_kind === 'frame2d' ? extractFrame2DSummaryMetadata(row.payload_json) : {},
  };
}

function toRecord(row: ProjectRow): SavedProjectRecord {
  return { ...toListItem(row), payload: row.payload_json };
}

export class PostgresProjectsRepository implements ProjectsRepository {
  readonly kind = 'postgres';
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async listProjects(
    userId: string,
    opts?: { projectKind?: SavedProjectKind; limit?: number }
  ): Promise<SavedProjectListItem[]> {
    const limit = Math.max(1, Math.min(100, Math.floor(opts?.limit ?? 50)));
    const res = opts?.projectKind
      ? await this.pool.query<ProjectRow>(
          `SELECT ${COLUMNS} FROM saved_projects
           WHERE user_id = $1 AND is_deleted = FALSE AND project_kind = $2
           ORDER BY updated_at DESC, id ASC LIMIT $3`,
          [userId, opts.projectKind, limit]
        )
      : await this.pool.query<ProjectRow>(
          `SELECT ${COLUMNS} FROM saved_projects
           WHERE user_id = $1 AND is_deleted = FALSE
           ORDER BY updated_at DESC, id ASC LIMIT $2`,
          [userId, limit]
        );
    return res.rows.map(toListItem);
  }

  async countActiveProjects(userId: string): Promise<number> {
    const res = await this.pool.query<{ c: string }>(
      `SELECT COUNT(*)::text AS c FROM saved_projects
       WHERE user_id = $1 AND is_deleted = FALSE`,
      [userId]
    );
    return Number.parseInt(res.rows[0]?.c ?? '0', 10);
  }

  async getProjectById(userId: string, projectId: string): Promise<SavedProjectRecord | null> {
    const res = await this.pool.query<ProjectRow>(
      `SELECT ${COLUMNS} FROM saved_projects
       WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE`,
      [projectId, userId]
    );
    return res.rows[0] ? toRecord(res.rows[0]) : null;
  }

  async createProject(
    userId: string,
    input: CreateSavedProjectInput
  ): Promise<SavedProjectRecord> {
    const res = await this.pool.query<ProjectRow>(
      `INSERT INTO saved_projects
         (user_id, project_kind, title, schema_version, size_bytes, payload_json)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)
       RETURNING ${COLUMNS}`,
      [
        userId,
        input.projectKind,
        input.title,
        input.schemaVersion,
        input.sizeBytes,
        JSON.stringify(input.payload),
      ]
    );
    return toRecord(res.rows[0]);
  }

  async updateProject(
    userId: string,
    projectId: string,
    input: UpdateSavedProjectInput
  ): Promise<UpdateSavedProjectResult> {
    const res = await this.pool.query<ProjectRow>(
      `UPDATE saved_projects
       SET title = $3, schema_version = $4, size_bytes = $5,
           payload_json = $6::jsonb, version = version + 1, updated_at = NOW()
       WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE AND version = $7
       RETURNING ${COLUMNS}`,
      [
        projectId,
        userId,
        input.title,
        input.schemaVersion,
        input.sizeBytes,
        JSON.stringify(input.payload),
        input.expectedVersion,
      ]
    );
    if (res.rows[0]) return { status: 'updated', project: toRecord(res.rows[0]) };

    const current = await this.pool.query<{ version: number; updated_at: Date }>(
      `SELECT version, updated_at FROM saved_projects
       WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE`,
      [projectId, userId]
    );
    if (!current.rows[0]) return { status: 'not_found' };
    return {
      status: 'conflict',
      currentVersion: Number(current.rows[0].version),
      updatedAt: current.rows[0].updated_at.toISOString(),
    };
  }

  async deleteProject(userId: string, projectId: string): Promise<boolean> {
    const res = await this.pool.query(
      `UPDATE saved_projects
       SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
       WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE`,
      [projectId, userId]
    );
    return (res.rowCount ?? 0) > 0;
  }
}
