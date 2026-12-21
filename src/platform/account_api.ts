export interface AccountUserDto {
  id: string;
  email: string;
  emailVerified: boolean;
  role: string;
}

export interface AccountProfileDto {
  displayName: string;
  preferredLang: 'fa' | 'bi' | 'en';
  preferredTheme: 'light' | 'dark' | 'sepia';
  activeFacultyId: string | null;
  updatedAt?: string;
}

export interface StudyPositionDto {
  id: string;
  contentId: string;
  facultyId: string;
  sectionKey: string;
  sectionIndex: number | null;
  sectionTotal: number | null;
  readerProgressPct: number;
  mediaPositionSec: number;
  contentVersion: string;
  serverSeq: number;
  lastStudiedAt: string;
}

export interface LessonProgressDto {
  id: string;
  contentKind: 'lesson' | 'chapter' | 'module' | 'eng_studio';
  contentId: string;
  facultyId: string;
  contentVersion: string;
  status: 'not_started' | 'in_progress' | 'completed';
  completionSource: 'explicit_user' | 'local_import';
  version: number;
  completedAt: string | null;
  updatedAt: string;
}

export interface FacultyCompletedCountDto {
  facultyId: string;
  completedCount: number;
  inProgressCount: number;
}

export interface DashboardSummaryDto {
  user: AccountUserDto;
  profile: AccountProfileDto;
  csrfToken: string;
  resume: StudyPositionDto | null;
  recentPositions: StudyPositionDto[];
  completedByFaculty: FacultyCompletedCountDto[];
  completedContentIds: string[];
  counts: {
    completedTotal: number;
    inProgressTotal: number;
    bookmarksCount: number;
    notesCount: number;
  };
  transparency: {
    completionRule: 'explicit_completed_only';
    visitingUpdatesResumeOnly: boolean;
  };
  serverTime: string;
}

export interface ApiFailure {
  ok: false;
  status: number;
  code: string;
  message: string;
}

export type ApiResult<T> = { ok: true; status: number; data: T } | ApiFailure;

export interface TransparentProgressMetric {
  completed: number;
  total: number;
  percent: number;
}

/**
 * Pure transparent progress calculation with explicit clamping and safe zero-denominator guard.
 * Visiting a lesson/section must never be passed into `completed`.
 */
export function computeTransparentProgress(
  completed: number,
  total: number
): TransparentProgressMetric {
  const safeTotal = Math.max(0, Math.floor(total));
  const safeCompleted =
    safeTotal > 0 ? Math.max(0, Math.min(safeTotal, Math.floor(completed))) : Math.max(0, Math.floor(completed));
  const percent = safeTotal > 0 ? Math.round((safeCompleted / safeTotal) * 100) : 0;
  return {
    completed: safeCompleted,
    total: safeTotal,
    percent,
  };
}

export interface LiteFacultyDescriptor {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  activeLessons: number;
}

export interface FacultyProgressRow extends LiteFacultyDescriptor {
  completedCount: number;
  inProgressCount: number;
  percent: number;
}

export function buildFacultyProgressRows(
  faculties: readonly LiteFacultyDescriptor[],
  completedByFaculty: readonly FacultyCompletedCountDto[]
): FacultyProgressRow[] {
  const map = new Map<string, FacultyCompletedCountDto>();
  for (const item of completedByFaculty) {
    map.set(item.facultyId, item);
  }
  return faculties.map((fac) => {
    const matched = map.get(fac.id);
    const metric = computeTransparentProgress(matched?.completedCount ?? 0, fac.activeLessons);
    return {
      ...fac,
      completedCount: metric.completed,
      inProgressCount: matched?.inProgressCount ?? 0,
      percent: metric.percent,
    };
  });
}

export function parseApiErrorEnvelope(
  status: number,
  payload: unknown
): ApiFailure {
  if (
    payload &&
    typeof payload === 'object' &&
    'error' in payload &&
    payload.error &&
    typeof payload.error === 'object'
  ) {
    const errObj = payload.error as { code?: unknown; message?: unknown };
    return {
      ok: false,
      status,
      code: typeof errObj.code === 'string' ? errObj.code : 'HTTP_ERROR',
      message: typeof errObj.message === 'string' ? errObj.message : `Request failed (${status})`,
    };
  }
  return {
    ok: false,
    status,
    code: status === 0 ? 'NETWORK_ERROR' : 'HTTP_ERROR',
    message:
      status === 0
        ? 'Could not reach the server. Please check your connection.'
        : `Request failed (${status})`,
  };
}

// Memory-only CSRF token cache (never stored in localStorage)
let memoryCsrfToken = '';

function readCsrfCookieFromDocument(): string {
  if (typeof document === 'undefined' || !document.cookie) return '';
  for (const part of document.cookie.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === 'omran_csrf') {
      const val = part.slice(idx + 1).trim();
      try {
        return decodeURIComponent(val);
      } catch {
        return val;
      }
    }
  }
  return '';
}

export function setMemoryCsrfToken(token: string | undefined): void {
  if (typeof token === 'string' && token.length >= 24) {
    memoryCsrfToken = token;
  }
}

async function ensureClientCsrfToken(): Promise<string> {
  const fromCookie = readCsrfCookieFromDocument();
  if (fromCookie.length >= 24) {
    memoryCsrfToken = fromCookie;
    return fromCookie;
  }
  if (memoryCsrfToken.length >= 24) {
    return memoryCsrfToken;
  }
  const res = await fetchJson<{ csrfToken: string }>('GET', '/api/v1/auth/csrf');
  if (res.ok && res.data.csrfToken) {
    memoryCsrfToken = res.data.csrfToken;
    return res.data.csrfToken;
  }
  return '';
}

async function fetchJson<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  body?: unknown,
  requiresCsrf = false
): Promise<ApiResult<T>> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (requiresCsrf) {
      const csrf = await ensureClientCsrfToken();
      if (csrf) {
        headers['X-CSRF-Token'] = csrf;
      }
    }

    const res = await fetch(url, {
      method,
      credentials: 'same-origin',
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const contentType = res.headers.get('content-type') ?? '';
    let parsed: unknown = null;
    if (contentType.includes('application/json')) {
      try {
        parsed = await res.json();
      } catch {
        parsed = null;
      }
    }

    if (!res.ok) {
      return parseApiErrorEnvelope(res.status, parsed);
    }

    if (
      parsed &&
      typeof parsed === 'object' &&
      'csrfToken' in parsed &&
      typeof (parsed as { csrfToken?: unknown }).csrfToken === 'string'
    ) {
      setMemoryCsrfToken((parsed as { csrfToken: string }).csrfToken);
    }

    return { ok: true, status: res.status, data: parsed as T };
  } catch {
    return parseApiErrorEnvelope(0, null);
  }
}

export async function fetchBackendHealth(): Promise<
  ApiResult<{ ok: boolean; apiVersion: string; authEnabled: boolean }>
> {
  return fetchJson('GET', '/api/v1/health');
}

export async function fetchSessionStatus(): Promise<
  ApiResult<{ authenticated: boolean; csrfToken?: string }>
> {
  return fetchJson('GET', '/api/v1/auth/session');
}

export async function apiRegister(input: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<ApiResult<{ ok: true; message: string }>> {
  return fetchJson('POST', '/api/v1/auth/register', input, true);
}

export async function apiVerifyEmail(
  token: string
): Promise<ApiResult<{ ok: true; verified: true }>> {
  return fetchJson('POST', '/api/v1/auth/verify-email', { token }, true);
}

export async function apiLogin(input: {
  email: string;
  password: string;
}): Promise<
  ApiResult<{
    ok: true;
    csrfToken: string;
    user: AccountUserDto;
    profile: AccountProfileDto;
  }>
> {
  return fetchJson('POST', '/api/v1/auth/login', input, true);
}

export async function apiLogout(): Promise<ApiResult<{ ok: true }>> {
  return fetchJson('POST', '/api/v1/auth/logout', {}, true);
}

export async function apiLogoutAll(): Promise<ApiResult<{ ok: true; revokedCount: number }>> {
  return fetchJson('POST', '/api/v1/auth/logout-all', {}, true);
}

export async function apiForgotPassword(
  email: string
): Promise<ApiResult<{ ok: true; message: string }>> {
  return fetchJson('POST', '/api/v1/auth/forgot-password', { email }, true);
}

export async function apiResetPassword(input: {
  token: string;
  newPassword: string;
}): Promise<ApiResult<{ ok: true; reset: true }>> {
  return fetchJson('POST', '/api/v1/auth/reset-password', input, true);
}

export async function apiPatchProfile(patch: {
  displayName?: string;
  preferredLang?: 'fa' | 'bi' | 'en';
  preferredTheme?: 'light' | 'dark' | 'sepia';
  activeFacultyId?: string | null;
}): Promise<ApiResult<{ ok: true; profile: AccountProfileDto }>> {
  return fetchJson('PATCH', '/api/v1/me', patch, true);
}

export async function apiGetDashboardSummary(): Promise<ApiResult<DashboardSummaryDto>> {
  return fetchJson('GET', '/api/v1/dashboard/summary');
}

export async function apiPutLessonProgress(
  contentId: string,
  input: {
    facultyId: string;
    contentKind?: 'lesson' | 'chapter' | 'module' | 'eng_studio';
    status: 'not_started' | 'in_progress' | 'completed';
  }
): Promise<ApiResult<{ ok: true; progress: LessonProgressDto }>> {
  return fetchJson(
    'PUT',
    `/api/v1/learning/progress/${encodeURIComponent(contentId)}`,
    input,
    true
  );
}

export async function apiPutStudyPosition(
  contentId: string,
  input: {
    facultyId: string;
    sectionKey?: string;
    sectionIndex?: number | null;
    sectionTotal?: number | null;
    readerProgressPct?: number;
    mediaPositionSec?: number;
  }
): Promise<ApiResult<{ ok: true; position: StudyPositionDto }>> {
  return fetchJson(
    'PUT',
    `/api/v1/learning/positions/${encodeURIComponent(contentId)}`,
    input,
    true
  );
}

// ============================================================================
// Phase 5: Library (Bookmarks & Private Notes) + Consent-Gated Import Batches
// ============================================================================

export type BookmarkContentKindDto = 'lesson' | 'module' | 'reader_anchor';

export interface LibraryBookmarkDto {
  id: string;
  contentKind: BookmarkContentKindDto;
  contentId: string;
  anchorId: string;
  label: string;
  isDeleted: boolean;
  version: number;
  updatedAt: string;
}

export interface LibraryNoteDto {
  id: string;
  contentId: string;
  body: string;
  isDeleted: boolean;
  version: number;
  conflictParentId: string | null;
  updatedAt: string;
}

export interface LibraryItemDto {
  itemType: 'bookmark' | 'note';
  id: string;
  contentKind: BookmarkContentKindDto | 'note';
  contentId: string;
  facultyId: string | null;
  anchorId: string;
  label: string;
  body: string;
  conflictParentId: string | null;
  version: number;
  updatedAt: string;
}

export interface LibraryItemsResponseDto {
  items: LibraryItemDto[];
  nextCursor: string | null;
  counts: {
    bookmarks: number;
    notes: number;
  };
}

export interface ImportDiagnosticDto {
  severity: 'error' | 'warning';
  key: string;
  code: string;
  messageFa: string;
  messageEn: string;
}

export interface ImportCategorySelectionDto {
  progress: boolean;
  bookmarks: boolean;
  notes: boolean;
  positions: boolean;
  exams: boolean;
  flashcards: boolean;
}

export interface ImportPreviewResponseDto {
  valid: boolean;
  targetAccountEmail: string;
  sourceKind: 'guest_local_storage' | 'json_backup_v1';
  payloadSha256: string;
  alreadyImportedBatchId: string | null;
  counts: {
    completedLessons: number;
    completedModules: number;
    bookmarks: number;
    notes: number;
    studyPositions: number;
    examAttempts: number;
    flashcards: number;
    totalItems: number;
  };
  diagnostics: ImportDiagnosticDto[];
  sourceLocalStorageUntouched: boolean;
}

export interface ImportBatchDto {
  id: string;
  sourceKind: 'guest_local_storage' | 'json_backup_v1';
  payloadSha256: string;
  status: 'previewed' | 'committed' | 'rolled_back';
  imported: {
    progress: number;
    bookmarks: number;
    notes: number;
    noteConflictCopies: number;
    positions: number;
    exams: number;
    flashcards: number;
  } | null;
  skippedDuplicates: number;
  diagnosticsCount: number;
  rollback: {
    reverted: Record<string, number>;
    preservedNewerEdits: number;
  } | null;
  createdAt: string;
}

export interface ImportCommitResponseDto {
  ok: true;
  targetAccountEmail: string;
  batch: ImportBatchDto;
  imported: {
    progress: number;
    bookmarks: number;
    notes: number;
    noteConflictCopies: number;
    positions: number;
    exams: number;
    flashcards: number;
  };
  skippedDuplicates: number;
  diagnostics: ImportDiagnosticDto[];
  sourceLocalStorageUntouched: boolean;
}

export interface ImportRollbackResponseDto {
  ok: true;
  rollback: {
    batchId: string;
    status: 'previewed' | 'committed' | 'rolled_back';
    alreadyRolledBack: boolean;
    reverted: {
      progress: number;
      bookmarks: number;
      notes: number;
      positions: number;
      exams: number;
      flashcards: number;
    };
    preservedNewerEdits: number;
  };
}

export async function apiGetLibraryItems(params?: {
  q?: string;
  faculty?: string;
  kind?: 'all' | 'bookmark' | 'note';
  limit?: number;
  cursor?: string;
}): Promise<ApiResult<LibraryItemsResponseDto>> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.faculty) qs.set('faculty', params.faculty);
  if (params?.kind && params.kind !== 'all') qs.set('kind', params.kind);
  if (params?.limit) qs.set('limit', String(params.limit));
  if (params?.cursor) qs.set('cursor', params.cursor);
  const query = qs.toString();
  return fetchJson('GET', `/api/v1/library/items${query ? `?${query}` : ''}`);
}

export async function apiPutBookmark(
  contentId: string,
  input: {
    contentKind?: BookmarkContentKindDto;
    anchorId?: string;
    label?: string;
    saved: boolean;
  }
): Promise<ApiResult<{ ok: true; bookmark: LibraryBookmarkDto }>> {
  return fetchJson(
    'PUT',
    `/api/v1/library/bookmarks/${encodeURIComponent(contentId)}`,
    {
      contentKind: input.contentKind ?? 'lesson',
      anchorId: input.anchorId ?? '',
      label: input.label ?? '',
      saved: input.saved,
    },
    true
  );
}

export async function apiPutNote(
  contentId: string,
  input: {
    body: string;
    isDeleted?: boolean;
    expectedVersion?: number;
  }
): Promise<
  ApiResult<{
    ok: true;
    conflictPreserved: boolean;
    note: LibraryNoteDto;
    conflictCopy: LibraryNoteDto | null;
  }>
> {
  return fetchJson(
    'PUT',
    `/api/v1/library/notes/${encodeURIComponent(contentId)}`,
    input,
    true
  );
}

export async function apiDeleteNoteById(
  noteId: string
): Promise<ApiResult<{ ok: true; note: LibraryNoteDto }>> {
  return fetchJson('DELETE', `/api/v1/library/notes/${encodeURIComponent(noteId)}`, undefined, true);
}

export async function apiPreviewImport(input: {
  sourceKind: 'guest_local_storage' | 'json_backup_v1';
  rawJson?: string;
  payload?: unknown;
}): Promise<ApiResult<ImportPreviewResponseDto>> {
  return fetchJson('POST', '/api/v1/imports/backup-v1/preview', input, true);
}

export async function apiCommitImport(input: {
  sourceKind: 'guest_local_storage' | 'json_backup_v1';
  rawJson?: string;
  payload?: unknown;
  categories?: ImportCategorySelectionDto;
}): Promise<ApiResult<ImportCommitResponseDto>> {
  return fetchJson('POST', '/api/v1/imports/backup-v1/commit', input, true);
}

export async function apiListImportBatches(): Promise<ApiResult<{ items: ImportBatchDto[] }>> {
  return fetchJson('GET', '/api/v1/imports/batches');
}

export async function apiRollbackImportBatch(
  batchId: string
): Promise<ApiResult<ImportRollbackResponseDto>> {
  return fetchJson(
    'POST',
    `/api/v1/imports/${encodeURIComponent(batchId)}/rollback`,
    {},
    true
  );
}
