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

interface DbProjectRow {
  id: string;
  user_id: string;
  project_kind: SavedProjectKind;
  title: string;
  schema_version: number;
  size_bytes: number;
  payload_json: Record<string, unknown>;
  version: number;
  updated_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapListItem(row: DbProjectRow): SavedProjectListItem {
  const payload =
    row.payload_json && typeof row.payload_json === 'object' ? row.payload_json : {};
  return {
    id: row.id,
    userId: row.user_id,
    projectKind: row.project_kind,
    title: row.title,
    schemaVersion: Number(row.schema_version),
    sizeBytes: Number(row.size_bytes),
    version: Number(row.version),
    updatedAt: toIso(row.updated_at),
    summary:
      row.project_kind === 'frame2d'
        ? extractFrame2DSummaryMetadata(payload)
        : {},
  };
}

function mapRecord(row: DbProjectRow): SavedProjectRecord {
  const payload =
    row.payload_json && typeof row.payload_json === 'object' ? row.payload_json : {};
  return {
    ...mapListItem(row),
    payload,
  };
}

export class PostgresProjectsRepository implements ProjectsRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async listProjects(
    userId: string,
    opts?: { projectKind?: SavedProjectKind; limit?: number }
  ): Promise<SavedProjectListItem[]> {
    const limit = Math.max(1, Math.min(100, opts?.limit ?? 50));
    const params: unknown[] = [userId];
    let kindClause = '';
    if (opts?.projectKind) {
      params.push(opts.projectKind);
      kindClause = ` AND project_kind = $${params.length}`;
    }
    params.push(limit);

    const { rows } = await this.pool.query<DbProjectRow>(
      `
      SELECT id, user_id, project_kind, title, schema_version, size_bytes, payload_json, version, updated_at
      FROM saved_projects
      WHERE user_id = $1 AND is_deleted = FALSE${kindClause}
      ORDER BY updated_at DESC
      LIMIT $${params.length}
      `,
      params
    );

    return rows.map(mapListItem);
  }

  async countActiveProjects(userId: string): Promise<number> {
    const { rows } = await this.pool.query<{ cnt: string }>(
      `
      SELECT COUNT(*)::text AS cnt
      FROM saved_projects
      WHERE user_id = $1 AND is_deleted = FALSE
      `,
      [userId]
    );
    return Number.parseInt(rows[0]?.cnt ?? '0', 10) || 0;
  }

  async getProjectById(userId: string, projectId: string): Promise<SavedProjectRecord | null> {
    const { rows } = await this.pool.query<DbProjectRow>(
      `
      SELECT id, user_id, project_kind, title, schema_version, size_bytes, payload_json, version, updated_at
      FROM saved_projects
      WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE
      LIMIT 1
      `,
      [projectId, userId]
    );
    return rows[0] ? mapRecord(rows[0]) : null;
  }

  async createProject(
    userId: string,
    input: CreateSavedProjectInput
  ): Promise<SavedProjectRecord> {
    const { rows } = await this.pool.query<DbProjectRow>(
      `
      INSERT INTO saved_projects (
        user_id,
        project_kind,
        title,
        schema_version,
        size_bytes,
        payload_json,
        is_deleted,
        version,
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6::jsonb, FALSE, 1, NOW())
      RETURNING id, user_id, project_kind, title, schema_version, size_bytes, payload_json, version, updated_at
      `,
      [
        userId,
        input.projectKind,
        input.title,
        input.schemaVersion,
        input.sizeBytes,
        JSON.stringify(input.payload),
      ]
    );
    return mapRecord(rows[0]);
  }

  async updateProject(
    userId: string,
    projectId: string,
    input: UpdateSavedProjectInput
  ): Promise<UpdateSavedProjectResult> {
    const { rows } = await this.pool.query<DbProjectRow>(
      `
      UPDATE saved_projects
      SET
        title = $3,
        schema_version = $4,
        size_bytes = $5,
        payload_json = $6::jsonb,
        version = version + 1,
        updated_at = NOW()
      WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE AND version = $7
      RETURNING id, user_id, project_kind, title, schema_version, size_bytes, payload_json, version, updated_at
      `,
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

    if (rows[0]) {
      return { status: 'updated', project: mapRecord(rows[0]) };
    }

    // Distinguish 404 (missing or another user's project) vs 409 (optimistic version mismatch)
    const existing = await this.pool.query<{ version: number; updated_at: Date | string }>(
      `
      SELECT version, updated_at
      FROM saved_projects
      WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE
      LIMIT 1
      `,
      [projectId, userId]
    );
    if (!existing.rows[0]) {
      return { status: 'not_found' };
    }

    return {
      status: 'conflict',
      currentVersion: Number(existing.rows[0].version),
      updatedAt: toIso(existing.rows[0].updated_at),
    };
  }

  async deleteProject(userId: string, projectId: string): Promise<boolean> {
    const { rowCount } = await this.pool.query(
      `
      UPDATE saved_projects
      SET is_deleted = TRUE, version = version + 1, updated_at = NOW()
      WHERE id = $1 AND user_id = $2 AND is_deleted = FALSE
      `,
      [projectId, userId]
    );
    return (rowCount ?? 0) > 0;
  }
}
