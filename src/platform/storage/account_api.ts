export interface AccountUserDto {
  id: string;
  email: string;
  emailVerified: boolean;
  role: string;
}

export interface AccountProfileDto {
  displayName: string;
  avatarUrl?: string | null;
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
    dueFlashcardsCount?: number;
    wrongAnswersCount?: number;
    liveExamsCount?: number;
    importedExamsCount?: number;
  };
  transparency: {
    completionRule: 'explicit_completed_only';
    visitingUpdatesResumeOnly: boolean;
  };
  serverTime: string;
}

export interface ApiErrorDetail {
  field?: string;
  reason: string;
}

export interface ApiFailure {
  ok: false;
  status: number;
  code: string;
  message: string;
  /** Field-level validation details from the API envelope; never dropped. */
  details?: ApiErrorDetail[];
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
    const errObj = payload.error as { code?: unknown; message?: unknown; details?: unknown };
    const details = Array.isArray(errObj.details)
      ? errObj.details.flatMap((d): ApiErrorDetail[] => {
          if (!d || typeof d !== 'object') return [];
          const detail = d as { field?: unknown; reason?: unknown };
          if (typeof detail.reason !== 'string' || !detail.reason) return [];
          return [
            {
              ...(typeof detail.field === 'string' && detail.field
                ? { field: detail.field }
                : {}),
              reason: detail.reason,
            },
          ];
        })
      : [];
    return {
      ok: false,
      status,
      code: typeof errObj.code === 'string' ? errObj.code : 'HTTP_ERROR',
      message: typeof errObj.message === 'string' ? errObj.message : `Request failed (${status})`,
      ...(details.length > 0 ? { details } : {}),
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

/** Known English auth/API messages -> Persian, for the display layer. */
const API_MESSAGE_FA: Record<string, string> = {
  'Invalid email or password': 'ایمیل یا گذرواژه درست نیست.',
  'Please verify your email address before signing in':
    'پیش از ورود، ایمیل خود را از لینکی که برایتان ارسال شده تأیید کنید.',
  'Verification link is invalid or expired': 'لینک تأیید ایمیل نامعتبر است یا منقضی شده است.',
  'Password reset token is invalid or expired':
    'لینک بازیابی گذرواژه نامعتبر است یا منقضی شده است؛ دوباره درخواست بازیابی بدهید.',
  'Invalid request payload': 'اطلاعات واردشده کامل یا درست نیست.',
  'Too many requests; please try again later':
    'تلاش‌های زیادی انجام شده است؛ کمی بعد دوباره تلاش کنید.',
  'Too many write requests; please try again later':
    'درخواست‌های زیادی ارسال شده است؛ کمی بعد دوباره تلاش کنید.',
  'Authentication required': 'برای ادامه باید وارد حساب خود شوید.',
  'Session is invalid or expired': 'نشست شما منقضی شده است؛ دوباره وارد شوید.',
  'Session not found': 'این نشست پیدا نشد؛ شاید قبلاً بسته شده باشد.',
  'Invalid or missing CSRF token':
    'درخواست به دلیل امنیتی رد شد؛ صفحه را تازه‌سازی کنید و دوباره تلاش کنید.',
  'Origin not allowed': 'درخواست از مبدأ مجاز ارسال نشده است.',
  'Referer origin not allowed': 'درخواست از مبدأ مجاز ارسال نشده است.',
  'Missing Origin header on state-changing request':
    'درخواست به دلیل امنیتی رد شد؛ صفحه را تازه‌سازی کنید و دوباره تلاش کنید.',
  'Could not reach the server. Please check your connection.':
    'به سرور دسترسی نیست؛ اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.',
  'Request timed out. Please check your connection and try again.':
    'پاسخ سرور بیش از حد طول کشید؛ اتصال را بررسی کنید و دوباره تلاش کنید.',
  'Internal server error': 'خطایی در سرور رخ داد؛ کمی بعد دوباره تلاش کنید.',
  'Malformed JSON request body': 'درخواست ارسالی خوانا نبود؛ دوباره تلاش کنید.',
  'Request payload exceeds maximum allowed size': 'حجم درخواست بیش از حد مجاز است.',
  'Signed in, but could not load study summary from database.':
    'وارد حساب شدید، اما بارگذاری اطلاعات میز مطالعه ممکن نشد؛ دوباره تلاش کنید.',
  'Account not found': 'حساب کاربری پیدا نشد.',
};

const API_CODE_FA: Record<string, string> = {
  VALIDATION_ERROR: 'اطلاعات واردشده کامل یا درست نیست.',
  RATE_LIMITED: 'تلاش‌های زیادی انجام شده است؛ کمی بعد دوباره تلاش کنید.',
  NETWORK_ERROR: 'به سرور دسترسی نیست؛ اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.',
  TIMEOUT: 'پاسخ سرور بیش از حد طول کشید؛ اتصال را بررسی کنید و دوباره تلاش کنید.',
  UNAUTHORIZED: 'برای ادامه باید وارد حساب خود شوید.',
  FORBIDDEN: 'این کار برای حساب شما مجاز نیست.',
  NOT_FOUND: 'مورد خواسته‌شده پیدا نشد.',
  CONFLICT: 'این تغییر با وضعیت فعلی حساب ناسازگار است؛ صفحه را تازه‌سازی کنید.',
  SERVICE_UNAVAILABLE: 'سرویس در حال حاضر در دسترس نیست؛ کمی بعد دوباره تلاش کنید.',
  INTERNAL_ERROR: 'خطایی در سرور رخ داد؛ کمی بعد دوباره تلاش کنید.',
  PAYLOAD_TOO_LARGE: 'حجم درخواست بیش از حد مجاز است.',
  BAD_REQUEST: 'درخواست نامعتبر بود؛ اطلاعات را بررسی کنید و دوباره تلاش کنید.',
};

const API_FIELD_FA: Record<string, string> = {
  email: 'ایمیل',
  password: 'گذرواژه',
  newPassword: 'گذرواژهٔ جدید',
  displayName: 'نام نمایشی',
  token: 'لینک/کد تأیید',
};

function localizeDetailReasonFa(reason: string): string {
  if (reason === 'Invalid email') return 'نشانی ایمیل معتبر نیست';
  if (reason === 'Required') return 'این فیلد الزامی است';
  const min = reason.match(/^String must contain at least (\d+) character/);
  if (min) return `باید دست‌کم ${min[1]} نویسه باشد`;
  const max = reason.match(/^String must contain at most (\d+) character/);
  if (max) return `باید حداکثر ${max[1]} نویسه باشد`;
  const pwMin = reason.match(/^Password must be at least (\d+) characters/);
  if (pwMin) return `گذرواژه باید دست‌کم ${pwMin[1]} نویسه باشد`;
  if (/^Unrecognized key/.test(reason)) return 'فیلد ناشناخته‌ای ارسال شده است';
  if (/^Expected /.test(reason)) return 'نوع مقدار واردشده درست نیست';
  if (/^Invalid enum value/.test(reason)) return 'مقدار انتخاب‌شده معتبر نیست';
  // Unknown reason: keep the server's own words rather than dropping the detail.
  return reason;
}

/**
 * Display-layer message for an API failure. In Persian mode known English
 * auth messages are mapped to Persian; field validation `details` are always
 * appended (translated where known, verbatim otherwise), never discarded.
 */
export function localizeApiFailureMessage(
  failure: Pick<ApiFailure, 'code' | 'message' | 'status' | 'details'>,
  lang: 'fa' | 'en' = 'fa'
): string {
  const details = failure.details ?? [];
  if (lang === 'en') {
    if (details.length === 0) return failure.message;
    const rendered = details
      .map((d) => (d.field ? `${d.field}: ${d.reason}` : d.reason))
      .join('; ');
    return `${failure.message} (${rendered})`;
  }
  const requestFailed = failure.message.match(/^Request failed \((\d+)\)$/);
  const base =
    API_MESSAGE_FA[failure.message] ??
    API_CODE_FA[failure.code] ??
    (requestFailed
      ? `درخواست ناموفق بود (کد ${requestFailed[1]})؛ کمی بعد دوباره تلاش کنید.`
      : `خطایی رخ داد؛ کمی بعد دوباره تلاش کنید. (${failure.message})`);
  if (details.length === 0) return base;
  const rendered = details
    .map((d) => {
      const reason = localizeDetailReasonFa(d.reason);
      const field = d.field ? (API_FIELD_FA[d.field] ?? d.field) : null;
      return field ? `${field}: ${reason}` : reason;
    })
    .join('؛ ');
  return `${base} جزئیات: ${rendered}`;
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

export const ACCOUNT_API_TIMEOUT_MS = 10_000;

async function fetchJson<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  url: string,
  body?: unknown,
  requiresCsrf = false
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, ACCOUNT_API_TIMEOUT_MS);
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
      signal: controller.signal,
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
    if (timedOut) {
      return {
        ok: false,
        status: 0,
        code: 'TIMEOUT',
        message: 'Request timed out. Please check your connection and try again.',
      };
    }
    return parseApiErrorEnvelope(0, null);
  } finally {
    clearTimeout(timer);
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

export async function apiResendVerification(
  email: string
): Promise<ApiResult<{ ok: true; message: string }>> {
  return fetchJson('POST', '/api/v1/auth/resend-verification', { email }, true);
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
  avatarUrl?: string | null;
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

// ---------------------------------------------------------------------------
// Phase 6: Multi-Device Offline Queue Push / Cursor Pull DTOs & APIs
// ---------------------------------------------------------------------------

export type SyncPushOperationDto =
  | {
      opId: string;
      entityType: 'lesson_progress';
      opKind: 'set_state';
      clientUpdatedAt: string;
      payload: {
        contentKind: 'lesson' | 'chapter' | 'module' | 'eng_studio';
        contentId: string;
        facultyId: string;
        status: 'not_started' | 'in_progress' | 'completed';
      };
    }
  | {
      opId: string;
      entityType: 'study_position';
      opKind: 'upsert';
      clientUpdatedAt: string;
      payload: {
        contentId: string;
        facultyId: string;
        sectionKey: string;
        sectionIndex: number | null;
        sectionTotal: number | null;
        readerProgressPct: number;
        mediaPositionSec: number;
        baseServerSeq?: number;
      };
    }
  | {
      opId: string;
      entityType: 'lesson_bookmark';
      opKind: 'set_state' | 'delete';
      clientUpdatedAt: string;
      payload: {
        contentKind: BookmarkContentKindDto;
        contentId: string;
        anchorId: string;
        label: string;
        saved: boolean;
      };
    }
  | {
      opId: string;
      entityType: 'lesson_note';
      opKind: 'upsert' | 'delete';
      clientUpdatedAt: string;
      payload: {
        contentId: string;
        noteId?: string;
        body?: string;
        expectedVersion?: number;
      };
    };

export interface SyncPushResultItemDto {
  opId: string;
  entityType: SyncPushOperationDto['entityType'];
  entityKey: string;
  opKind: SyncPushOperationDto['opKind'];
  status: 'applied' | 'conflict' | 'rejected';
  serverSeq: number;
  duplicate: boolean;
  staleIgnored?: boolean;
  reason?: string;
  progress?: LessonProgressDto;
  position?: StudyPositionDto;
  bookmark?: LibraryBookmarkDto;
  note?: LibraryNoteDto;
  conflictCopy?: LibraryNoteDto | null;
}

export interface SyncPushResponseDto {
  ok: true;
  serverSeq: number;
  results: SyncPushResultItemDto[];
  serverTime: string;
}

export interface SyncPullOperationLogDto {
  opId: string;
  serverSeq: number;
  entityType: string;
  entityKey: string;
  opKind: 'set_state' | 'upsert' | 'delete';
  status: 'applied' | 'conflict' | 'rejected';
  receivedAt: string;
}

export interface SyncPullResponseDto {
  cursor: number;
  nextCursor: number;
  serverSeq: number;
  hasMore: boolean;
  operations: SyncPullOperationLogDto[];
  snapshot: {
    progress: LessonProgressDto[];
    positions: StudyPositionDto[];
    bookmarks: LibraryBookmarkDto[];
    notes: LibraryNoteDto[];
  };
  serverTime: string;
}

/**
 * True when a request failed due to offline browser state or unreachable/transient server error
 * (safe to enqueue for automatic exponential-backoff retry). Auth (401/403) and validation (400)
 * errors are NOT transient offline errors.
 */
export function isTransientSyncFailure(failure: ApiFailure): boolean {
  if (failure.status === 0 || failure.code === 'NETWORK_ERROR' || failure.code === 'TIMEOUT') return true;
  return failure.status === 502 || failure.status === 503 || failure.status === 504;
}

export async function apiSyncPush(
  operations: SyncPushOperationDto[]
): Promise<ApiResult<SyncPushResponseDto>> {
  return fetchJson('POST', '/api/v1/sync/push', { operations }, true);
}

export async function apiSyncPull(
  cursor = 0,
  limit = 50
): Promise<ApiResult<SyncPullResponseDto>> {
  const qs = new URLSearchParams({
    cursor: String(Math.max(0, Math.floor(cursor))),
    limit: String(Math.max(1, Math.min(100, Math.floor(limit)))),
  });
  return fetchJson('GET', `/api/v1/sync/pull?${qs.toString()}`);
}

// ---------------------------------------------------------------------------
// Phase 7: Active Sessions, Today's Review Queue & Exam Attempts
// ---------------------------------------------------------------------------

export interface ActiveSessionDto {
  id: string;
  deviceLabel: string;
  ipPrefix: string | null;
  expiresAt: string;
  lastSeenAt: string;
  createdAt: string;
  isCurrent: boolean;
}

export type ReviewRatingDto = 'again' | 'hard' | 'good' | 'easy';

export type ExamKindDto =
  | 'chopra_quiz'
  | 'mecmovies_exam'
  | 'math_placement'
  | 'fluids'
  | 'english_1264'
  | 'practice';

export type ExamAttemptSourceDto = 'live_attempt' | 'local_import';

export interface FlashcardReviewDto {
  id: string;
  deckId: string;
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
  version: number;
}

export interface TodayReviewFlashcardItemDto {
  itemKind: 'flashcard';
  key: string;
  reasonCode: 'due_flashcard';
  reasonFa: string;
  reasonEn: string;
  facultyId: string | null;
  contentId: string | null;
  deckId: string;
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: string;
  lastReviewedAt: string | null;
}

export interface TodayReviewWrongAnswerItemDto {
  itemKind: 'wrong_answer';
  key: string;
  reasonCode: 'wrong_exam_answer';
  reasonFa: string;
  reasonEn: string;
  facultyId: string | null;
  contentId: string | null;
  examKind: ExamKindDto;
  examId: string;
  questionId: string;
  attemptId: string;
  attemptSource: ExamAttemptSourceDto;
  attemptedAt: string;
}

export type TodayReviewQueueItemDto =
  | TodayReviewFlashcardItemDto
  | TodayReviewWrongAnswerItemDto;

export interface TodayReviewResponseDto {
  items: TodayReviewQueueItemDto[];
  trackedCards: FlashcardReviewDto[];
  counts: {
    dueFlashcards: number;
    wrongAnswers: number;
    totalDue: number;
    trackedFlashcards: number;
  };
  transparency: {
    selectionBasis: string;
    schedulerAlgorithm: string;
    formulaFa: string;
    formulaEn: string;
  };
  serverTime: string;
}

export interface ExamAttemptDto {
  id: string;
  examKind: ExamKindDto;
  examId: string;
  source: ExamAttemptSourceDto;
  score: number;
  total: number;
  percent: number;
  wrongQuestionIds: string[];
  attemptedAt: string;
  createdAt: string;
}

export interface ExamAttemptsResponseDto {
  items: ExamAttemptDto[];
  counts: {
    total: number;
    liveAttempts: number;
    localImports: number;
  };
  transparency: {
    liveVsImportSeparated: boolean;
  };
  serverTime: string;
}

export async function apiListSessions(): Promise<
  ApiResult<{ sessions: ActiveSessionDto[] }>
> {
  return fetchJson('GET', '/api/v1/me/sessions');
}

export async function apiRevokeSession(
  sessionId: string
): Promise<ApiResult<{ ok: true; revokedSessionId: string }>> {
  return fetchJson(
    'DELETE',
    `/api/v1/me/sessions/${encodeURIComponent(sessionId)}`,
    undefined,
    true
  );
}

export async function apiGetTodayReview(
  limit = 20
): Promise<ApiResult<TodayReviewResponseDto>> {
  const safe = Math.max(1, Math.min(50, Math.floor(limit)));
  return fetchJson('GET', `/api/v1/learning/reviews/today?limit=${safe}`);
}

export async function apiSubmitFlashcardReview(
  deckId: string,
  cardId: string,
  rating: ReviewRatingDto
): Promise<ApiResult<{ ok: true; review: FlashcardReviewDto }>> {
  return fetchJson(
    'PUT',
    `/api/v1/learning/reviews/${encodeURIComponent(deckId)}/${encodeURIComponent(cardId)}`,
    { rating },
    true
  );
}

export async function apiListExamAttempts(
  limit = 30
): Promise<ApiResult<ExamAttemptsResponseDto>> {
  const safe = Math.max(1, Math.min(100, Math.floor(limit)));
  return fetchJson('GET', `/api/v1/learning/exams?limit=${safe}`);
}

export async function apiRecordExamAttempt(input: {
  attemptId?: string;
  expectedUserId?: string;
  attemptedAt?: string;
  examKind: ExamKindDto;
  examId: string;
  score: number;
  total: number;
  wrongQuestionIds: string[];
}): Promise<ApiResult<{ ok: true; attempt: ExamAttemptDto }>> {
  return fetchJson('POST', '/api/v1/learning/exams', input, true);
}

// ---------- Phase 8: Saved Engineering Projects (Frame 2D First) ----------

export type SavedProjectKindDto = 'frame2d' | 'soil_lab' | 'fac11_capstone';

export interface SavedProjectSummaryDto {
  nodeCount?: number;
  memberCount?: number;
  analysisMode?: 'first_order' | 'p_delta';
  loadCount?: number;
}

export interface SavedProjectListItemDto {
  id: string;
  userId: string;
  projectKind: SavedProjectKindDto;
  title: string;
  schemaVersion: number;
  sizeBytes: number;
  version: number;
  updatedAt: string;
  summary: SavedProjectSummaryDto;
}

export interface SavedProjectRecordDto extends SavedProjectListItemDto {
  payload: Record<string, unknown>;
}

export interface SavedProjectsListResponseDto {
  items: SavedProjectListItemDto[];
  limits: {
    maxPayloadBytes: number;
    maxProjectsPerUser: number;
  };
  serverTime: string;
}

export async function apiListSavedProjects(
  kind?: SavedProjectKindDto,
  limit = 50
): Promise<ApiResult<SavedProjectsListResponseDto>> {
  const qs = new URLSearchParams();
  if (kind) qs.set('kind', kind);
  qs.set('limit', String(Math.max(1, Math.min(100, Math.floor(limit)))));
  return fetchJson('GET', `/api/v1/projects?${qs.toString()}`);
}

export async function apiGetSavedProject(
  projectId: string
): Promise<ApiResult<{ project: SavedProjectRecordDto }>> {
  return fetchJson('GET', `/api/v1/projects/${encodeURIComponent(projectId)}`);
}

export async function apiCreateSavedProject(input: {
  projectKind: SavedProjectKindDto;
  title: string;
  schemaVersion?: 1;
  payload: Record<string, unknown>;
}): Promise<ApiResult<{ project: SavedProjectRecordDto }>> {
  return fetchJson(
    'POST',
    '/api/v1/projects',
    {
      projectKind: input.projectKind,
      title: input.title,
      schemaVersion: input.schemaVersion ?? 1,
      payload: input.payload,
    },
    true
  );
}

export async function apiUpdateSavedProject(
  projectId: string,
  input: {
    title: string;
    schemaVersion?: 1;
    expectedVersion: number;
    payload: Record<string, unknown>;
  }
): Promise<ApiResult<{ project: SavedProjectRecordDto }>> {
  return fetchJson(
    'PUT',
    `/api/v1/projects/${encodeURIComponent(projectId)}`,
    {
      title: input.title,
      schemaVersion: input.schemaVersion ?? 1,
      expectedVersion: input.expectedVersion,
      payload: input.payload,
    },
    true
  );
}

export async function apiDeleteSavedProject(
  projectId: string
): Promise<ApiResult<{ deleted: true; id: string }>> {
  return fetchJson(
    'DELETE',
    `/api/v1/projects/${encodeURIComponent(projectId)}`,
    undefined,
    true
  );
}

// ---------------------------------------------------------------------------
// Phase 9: Privacy, Portable Account Export & Confirmed Account Deletion
// ---------------------------------------------------------------------------

export interface DataRetentionPolicyDto {
  version: string;
  sessionsMaxDays: number;
  verificationTokenHours: number;
  passwordResetMinutes: number;
  auditLogsRetentionDays: number;
  encryptedBackupsRetentionDays: number;
  tombstoneRetentionPolicy: 'permanent_hashed_only';
  summaryFa: string;
  summaryEn: string;
}

export interface AccountExportDocumentDto {
  schemaVersion: 1;
  exportFormat: 'daneshgahe_omran_account_export_v1';
  exportedAt: string;
  account: {
    email: string;
    emailVerified: boolean;
    role: 'student' | 'admin';
    createdAt: string;
  };
  profile: {
    displayName: string;
    avatarUrl?: string | null;
    preferredLang: 'fa' | 'bi' | 'en';
    preferredTheme: 'light' | 'dark' | 'sepia';
    activeFacultyId: string | null;
    updatedAt: string;
  };
  progress: Array<Record<string, unknown>>;
  studyPositions: Array<Record<string, unknown>>;
  bookmarks: Array<Record<string, unknown>>;
  notes: Array<Record<string, unknown>>;
  flashcardReviews: Array<Record<string, unknown>>;
  examAttempts: Array<Record<string, unknown>>;
  savedProjects: Array<Record<string, unknown>>;
  journeyState?: {
    serverSeq: number;
    updatedAt: string;
    progress: Record<string, unknown>;
  } | null;
  counts: {
    completedLessons: number;
    completedModules: number;
    studyPositions: number;
    bookmarks: number;
    notes: number;
    flashcardReviews: number;
    examAttempts: number;
    savedProjects: number;
  };
  retentionPolicy: DataRetentionPolicyDto;
}

export interface DeleteAccountResponseDto {
  ok: true;
  deleted: boolean;
  tombstoneRecorded: boolean;
  deletedAt: string;
}

export async function apiExportAccountData(): Promise<ApiResult<AccountExportDocumentDto>> {
  return fetchJson('GET', '/api/v1/me/export');
}

export async function apiDeleteAccount(input: {
  password: string;
  confirmationText: string;
}): Promise<ApiResult<DeleteAccountResponseDto>> {
  return fetchJson('POST', '/api/v1/me/delete', input, true);
}

// ---------------------------------------------------------------------------
// Phase 2 (Journey): Student Journey Persistence, Idempotent Sync & Migration
// ---------------------------------------------------------------------------

export interface JourneyAttemptEventDto {
  attemptId: string;
  itemId: string;
  slot: number;
  ok: boolean;
  mode: 'lesson' | 'placement' | 'review' | 'sprint';
  answeredAt: string;
  sprintGoal?: 'exam' | 'engineer' | 'graduate';
  sprintScore?: number;
}

export interface JourneyPreferencesPatchDto {
  examDate?: string | null;
  best?: Partial<Record<'exam' | 'engineer' | 'graduate', number>>;
  goal: 'exam' | 'engineer' | 'graduate';
  target: 2 | 4 | 8;
  specialty: string;
  startAt?: string;
}

export interface JourneyStateEnvelopeDto {
  schemaVersion: 1;
  serverSeq: number;
  progress: Record<string, unknown>;
  updatedAt: string;
}

export interface JourneyGetResponseDto {
  state: JourneyStateEnvelopeDto | null;
  serverTime: string;
}

export interface JourneySyncRequestDto {
  expectedUserId?: string;
  study?: unknown;
  placed?: string[];
  baseServerSeq?: number;
  preferences?: JourneyPreferencesPatchDto;
  clientUpdatedAt?: string;
  pendingAttempts: JourneyAttemptEventDto[];
}

export interface JourneySyncResponseDto {
  ok: true;
  state: JourneyStateEnvelopeDto;
  appliedAttemptIds: string[];
  duplicateAttemptIds: string[];
  appliedCount: number;
  duplicateCount: number;
  conflictMerged: boolean;
  serverTime: string;
}

export interface JourneyMigrateGuestRequestDto {
  expectedUserId?: string;
  migrationId: string;
  guestProgress: unknown;
  clientUpdatedAt?: string;
}

export interface JourneyMigrateGuestResponseDto {
  ok: true;
  confirmed: boolean;
  alreadyMigrated: boolean;
  state: JourneyStateEnvelopeDto;
  summary: {
    addedRecords: number;
    xpDelta: number;
  };
  serverTime: string;
}

export async function apiGetJourneyState(owner?: string): Promise<ApiResult<JourneyGetResponseDto>> {
  return fetchJson('GET', '/api/v1/learning/journey' + (owner ? '?owner=' + encodeURIComponent(owner) : ''));
}

export async function apiSyncJourney(
  input: JourneySyncRequestDto
): Promise<ApiResult<JourneySyncResponseDto>> {
  return fetchJson('POST', '/api/v1/learning/journey/sync', input, true);
}

export async function apiMigrateGuestJourney(
  input: JourneyMigrateGuestRequestDto
): Promise<ApiResult<JourneyMigrateGuestResponseDto>> {
  return fetchJson('POST', '/api/v1/learning/journey/migrate-guest', input, true);
}

// ---------------------------------------------------------------------------
// Password Change & University Admin Panel APIs
// ---------------------------------------------------------------------------

export interface ChangePasswordResponseDto {
  ok: true;
  revokedSessionsCount: number;
  csrfToken?: string;
}

export async function apiChangePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<ApiResult<ChangePasswordResponseDto>> {
  return fetchJson('POST', '/api/v1/me/change-password', input, true);
}

export interface AdminStatusDto {
  isAdmin: boolean;
  role: 'student' | 'admin';
  bootstrapAvailable: boolean;
  bootstrapReason: 'first_admin_setup' | 'allowlisted_email' | null;
}

export interface AdminUserRowDto {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  role: 'student' | 'admin';
  status: 'active' | 'suspended' | 'deleted';
  emailVerified: boolean;
  activeFacultyId: string | null;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string | null;
  activeSessionsCount: number;
  completedLessonsCount: number;
  examsCount: number;
  avgExamScorePct: number | null;
  journeyXp: number;
  journeyStreak: number;
  bookmarksCount: number;
  notesCount: number;
  projectsCount: number;
}

export interface AdminOverviewDto {
  totals: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    adminUsers: number;
    verifiedUsers: number;
    activeSessions: number;
    totalCompletedLessons: number;
    totalExamAttempts: number;
    avgExamScorePct: number | null;
    totalJourneyXp: number;
    totalLibraryItems: number;
    totalSavedProjects: number;
  };
  dailyTrend14d: Array<{ day: string; signups: number; exams: number }>;
  facultyBreakdown: Array<{ facultyId: string; completedLessons: number; activeLearners: number }>;
  roleDistribution: { student: number; admin: number };
  statusDistribution: { active: number; suspended: number; deleted: number };
  recentUsers: AdminUserRowDto[];
}

export interface AdminAuditLogEntryDto {
  id: string;
  actorUserId: string | null;
  actorEmail: string | null;
  action: string;
  outcome: 'ok' | 'denied' | 'error';
  metadataRedacted: Record<string, string | number | boolean | null>;
  createdAt: string;
}

export async function apiGetAdminStatus(): Promise<ApiResult<AdminStatusDto>> {
  return fetchJson('GET', '/api/v1/admin/status');
}

export async function apiBootstrapAdmin(input: {
  password: string;
}): Promise<ApiResult<{ ok: true; role: 'admin'; promoted: boolean }>> {
  return fetchJson('POST', '/api/v1/admin/bootstrap', input, true);
}

export async function apiGetAdminOverview(): Promise<ApiResult<AdminOverviewDto>> {
  return fetchJson('GET', '/api/v1/admin/overview');
}

export async function apiListAdminUsers(query?: {
  search?: string;
  role?: 'all' | 'student' | 'admin';
  status?: 'all' | 'active' | 'suspended' | 'deleted';
  sort?: 'newest' | 'oldest' | 'xp' | 'lessons' | 'email';
  limit?: number;
  offset?: number;
}): Promise<ApiResult<{ users: AdminUserRowDto[]; total: number; limit: number; offset: number }>> {
  const params = new URLSearchParams();
  if (query?.search) params.set('search', query.search);
  if (query?.role) params.set('role', query.role);
  if (query?.status) params.set('status', query.status);
  if (query?.sort) params.set('sort', query.sort);
  if (query?.limit !== undefined) params.set('limit', String(query.limit));
  if (query?.offset !== undefined) params.set('offset', String(query.offset));
  const qs = params.toString();
  return fetchJson('GET', `/api/v1/admin/users${qs ? `?${qs}` : ''}`);
}

export async function apiUpdateAdminUser(
  userId: string,
  patch: {
    role?: 'student' | 'admin';
    status?: 'active' | 'suspended';
    displayName?: string;
    emailVerified?: boolean;
  }
): Promise<ApiResult<{ ok: true; user: AdminUserRowDto; revokedSessions: number }>> {
  return fetchJson('PATCH', `/api/v1/admin/users/${encodeURIComponent(userId)}`, patch, true);
}

export async function apiRevokeAdminUserSessions(
  userId: string
): Promise<ApiResult<{ ok: true; revokedCount: number }>> {
  return fetchJson('POST', `/api/v1/admin/users/${encodeURIComponent(userId)}/revoke-sessions`, {}, true);
}

export async function apiListAdminAuditLogs(query?: {
  outcome?: 'all' | 'ok' | 'denied' | 'error';
  search?: string;
  limit?: number;
}): Promise<ApiResult<{ logs: AdminAuditLogEntryDto[] }>> {
  const params = new URLSearchParams();
  if (query?.outcome) params.set('outcome', query.outcome);
  if (query?.search) params.set('search', query.search);
  if (query?.limit !== undefined) params.set('limit', String(query.limit));
  const qs = params.toString();
  return fetchJson('GET', `/api/v1/admin/audit-logs${qs ? `?${qs}` : ''}`);
}

export type NotificationCategoryDto =
  | 'announcement'
  | 'academic'
  | 'exam'
  | 'security'
  | 'system';

export type NotificationPriorityDto = 'low' | 'normal' | 'high' | 'urgent';

export interface NotificationRecordDto {
  id: string;
  userId: string;
  category: NotificationCategoryDto;
  priority: NotificationPriorityDto;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
  actionRoute: string | null;
  actionLabelFa: string | null;
  actionLabelEn: string | null;
  dedupeKey: string | null;
  batchId: string | null;
  senderUserId: string | null;
  readAt: string | null;
  archivedAt: string | null;
  createdAt: string;
}

export interface AdminBroadcastBatchDto {
  batchId: string;
  category: NotificationCategoryDto;
  priority: NotificationPriorityDto;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  recipientCount: number;
  readCount: number;
  senderEmail: string | null;
  createdAt: string;
}

export async function apiListNotifications(query?: {
  category?: 'all' | NotificationCategoryDto;
  status?: 'all' | 'unread' | 'archived';
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<
  ApiResult<{
    notifications: NotificationRecordDto[];
    total: number;
    unreadCount: number;
  }>
> {
  const params = new URLSearchParams();
  if (query?.category) params.set('category', query.category);
  if (query?.status) params.set('status', query.status);
  if (query?.search) params.set('search', query.search);
  if (query?.limit !== undefined) params.set('limit', String(query.limit));
  if (query?.offset !== undefined) params.set('offset', String(query.offset));
  const qs = params.toString();
  return fetchJson('GET', `/api/v1/notifications${qs ? `?${qs}` : ''}`);
}

export async function apiUpdateNotification(
  notificationId: string,
  patch: { read?: boolean; archived?: boolean }
): Promise<ApiResult<{ notification: NotificationRecordDto; unreadCount: number }>> {
  return fetchJson(
    'PATCH',
    `/api/v1/notifications/${encodeURIComponent(notificationId)}`,
    patch,
    true
  );
}

export async function apiMarkAllNotificationsRead(
  category?: NotificationCategoryDto
): Promise<ApiResult<{ ok: true; markedCount: number; unreadCount: number }>> {
  return fetchJson(
    'POST',
    '/api/v1/notifications/mark-all-read',
    category ? { category } : {},
    true
  );
}

export async function apiClearReadNotifications(): Promise<
  ApiResult<{ ok: true; deletedCount: number; unreadCount: number }>
> {
  return fetchJson('POST', '/api/v1/notifications/clear-read', {}, true);
}

export async function apiDeleteNotification(
  notificationId: string
): Promise<ApiResult<{ ok: true; unreadCount: number }>> {
  return fetchJson(
    'DELETE',
    `/api/v1/notifications/${encodeURIComponent(notificationId)}`,
    undefined,
    true
  );
}

export async function apiAdminBroadcastNotification(input: {
  audience: 'all' | 'students' | 'admins' | 'user';
  targetUserId?: string;
  category: NotificationCategoryDto;
  priority: NotificationPriorityDto;
  titleFa: string;
  titleEn?: string;
  bodyFa: string;
  bodyEn?: string;
  actionRoute?: string | null;
  actionLabelFa?: string | null;
  actionLabelEn?: string | null;
}): Promise<ApiResult<{ ok: true; batchId: string; recipientCount: number }>> {
  return fetchJson('POST', '/api/v1/admin/notifications/broadcast', input, true);
}

export async function apiAdminListBroadcasts(
  limit = 25
): Promise<ApiResult<{ broadcasts: AdminBroadcastBatchDto[] }>> {
  return fetchJson('GET', `/api/v1/admin/notifications/broadcasts?limit=${limit}`);
}
