export type SavedProjectKind = 'frame2d' | 'soil_lab' | 'fac11_capstone';

export interface SavedProjectSummaryMetadata {
  nodeCount?: number;
  memberCount?: number;
  analysisMode?: 'first_order' | 'p_delta';
  loadCount?: number;
}

export interface SavedProjectListItem {
  id: string;
  userId: string;
  projectKind: SavedProjectKind;
  title: string;
  schemaVersion: number;
  sizeBytes: number;
  version: number;
  updatedAt: string;
  summary: SavedProjectSummaryMetadata;
}

export interface SavedProjectRecord extends SavedProjectListItem {
  payload: Record<string, unknown>;
}

export interface CreateSavedProjectInput {
  projectKind: SavedProjectKind;
  title: string;
  schemaVersion: number;
  sizeBytes: number;
  payload: Record<string, unknown>;
}

export interface UpdateSavedProjectInput {
  title: string;
  schemaVersion: number;
  sizeBytes: number;
  payload: Record<string, unknown>;
  expectedVersion: number;
}

export type UpdateSavedProjectResult =
  | { status: 'updated'; project: SavedProjectRecord }
  | { status: 'conflict'; currentVersion: number; updatedAt: string }
  | { status: 'not_found' };

export interface ProjectsRepository {
  readonly kind?: string;
  listProjects(
    userId: string,
    opts?: { projectKind?: SavedProjectKind; limit?: number }
  ): Promise<SavedProjectListItem[]>;
  countActiveProjects(userId: string): Promise<number>;
  getProjectById(userId: string, projectId: string): Promise<SavedProjectRecord | null>;
  createProject(userId: string, input: CreateSavedProjectInput): Promise<SavedProjectRecord>;
  updateProject(
    userId: string,
    projectId: string,
    input: UpdateSavedProjectInput
  ): Promise<UpdateSavedProjectResult>;
  deleteProject(userId: string, projectId: string): Promise<boolean>;
}
