export function buildApiV1OpenApiSpec() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Daneshgahe Omran Backend API',
      version: '1.0.0-phase11',
      description:
        'Independent self-hosted PostgreSQL API for Daneshgahe Omran student accounts, Argon2id sessions, explicit study progress & resume sync, personal library (bookmarks & private notes), consent-gated legacy/JSON v1 import batches, op_id idempotent multi-device offline sync, SM-2 Today’s Review queue, live vs imported exam history, opt-in Frame 2D engineering project persistence, Phase 9 privacy controls (secret-free portable JSON export, retention policy, and password-confirmed deletion with tombstones), Phase 10 encrypted backups & anti-resurrection, and Phase 11 PII-free observability & production readiness.',
    },
    servers: [{ url: '/api/v1' }],
    paths: {
      '/health': {
        get: {
          summary: 'API v1 process liveness probe',
          responses: {
            '200': {
              description: 'Backend process is alive',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    required: ['ok', 'apiVersion', 'authEnabled', 'timestamp'],
                    properties: {
                      ok: { type: 'boolean' },
                      apiVersion: { type: 'string', const: 'v1' },
                      authEnabled: { type: 'boolean' },
                      uptimeSec: { type: 'integer' },
                      timestamp: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/ready': {
        get: {
          summary: 'API v1 PostgreSQL & migration readiness probe',
          responses: {
            '200': {
              description: 'Ready (guest-only mode or PostgreSQL reachable at migration head)',
            },
            '503': {
              description: 'Database unavailable or migrations pending',
            },
          },
        },
      },
      '/openapi.json': {
        get: {
          summary: 'OpenAPI 3.1 contract for /api/v1',
          responses: {
            '200': { description: 'OpenAPI 3.1 JSON document' },
          },
        },
      },
      '/auth/csrf': {
        get: {
          summary: 'Issue or return double-submit CSRF token cookie (omran_csrf)',
          responses: {
            '200': { description: 'Returns csrfToken for X-CSRF-Token header' },
            '503': { description: 'Accounts disabled (guest-only mode)' },
          },
        },
      },
      '/auth/register': {
        post: {
          summary: 'Register an independent student account (email + Argon2id password)',
          responses: {
            '202': { description: 'Anti-enumeration accepted response; verification email sent via SMTP if eligible' },
            '400': { description: 'Validation error' },
            '403': { description: 'CSRF or Origin check failed' },
            '429': { description: 'Rate limit exceeded' },
          },
        },
      },
      '/auth/verify-email': {
        post: {
          summary: 'Consume single-use email verification token',
          responses: {
            '200': { description: 'Email verified' },
            '400': { description: 'Invalid, expired, or already used token' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/auth/resend-verification': {
        post: {
          summary: 'Resend email verification link (anti-enumeration)',
          responses: {
            '202': { description: 'Accepted; a new link is sent only if an unverified account matches' },
            '400': { description: 'Validation error' },
            '403': { description: 'CSRF or Origin check failed' },
            '429': { description: 'Rate limit exceeded' },
          },
        },
      },
      '/auth/login': {
        post: {
          summary: 'Authenticate with email and password; rotates HttpOnly session cookie (omran_sid)',
          responses: {
            '200': { description: 'Authenticated; returns minimal user/profile and rotated csrfToken' },
            '401': { description: 'Invalid credentials' },
            '403': { description: 'Email unverified, CSRF/Origin failed, or account disabled' },
            '429': { description: 'Rate limit exceeded' },
          },
        },
      },
      '/auth/logout': {
        post: {
          summary: 'Revoke current session and clear omran_sid cookie',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Logged out' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/auth/logout-all': {
        post: {
          summary: 'Revoke all active sessions for the signed-in user across all devices',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'All sessions revoked' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/auth/forgot-password': {
        post: {
          summary: 'Request single-use password reset token via SMTP (anti-enumeration)',
          responses: {
            '202': { description: 'Generic accepted response' },
            '400': { description: 'Validation error' },
            '403': { description: 'CSRF or Origin check failed' },
            '429': { description: 'Rate limit exceeded' },
          },
        },
      },
      '/auth/reset-password': {
        post: {
          summary: 'Consume single-use reset token, update Argon2id password hash, and revoke all existing sessions',
          responses: {
            '200': { description: 'Password updated and all prior sessions revoked' },
            '400': { description: 'Invalid/expired token or weak password' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/me': {
        get: {
          summary: 'Get authenticated student account and minimal study profile',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Authenticated user, profile, and csrfToken' },
            '401': { description: 'Authentication required' },
          },
        },
        patch: {
          summary: 'Update minimal study profile (displayName, preferredLang, preferredTheme, activeFacultyId)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Updated minimal profile' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/me/sessions': {
        get: {
          summary: 'List active sessions for the authenticated student (device label, minimized IP, timestamps)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Active sessions owned by the caller' },
            '401': { description: 'Authentication required' },
          },
        },
      },
      '/me/sessions/{sessionId}': {
        delete: {
          summary: 'Revoke a single active session owned by the authenticated student',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Session revoked' },
            '400': { description: 'Invalid session UUID' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
            '404': { description: 'Session not found for this account' },
          },
        },
      },
      '/me/retention-policy': {
        get: {
          summary: 'Inspect documented data retention periods and deleted-account tombstone policy',
          responses: {
            '200': { description: 'Structured data retention policy summary (zero PII)' },
          },
        },
      },
      '/me/export': {
        get: {
          summary: 'Download full versioned educational & profile JSON export (zero password hashes, tokens, or sessions)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Versioned portable account export JSON v1 (re-import compatible)' },
            '401': { description: 'Authentication required' },
            '429': { description: 'Rate limit exceeded' },
          },
        },
      },
      '/me/delete': {
        post: {
          summary: 'Password-confirmed permanent account deletion; revokes all sessions, cascades owned data, and writes deleted_account_tombstones',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Account deleted, sessions invalidated, and SHA-256 tombstone recorded' },
            '400': { description: 'Invalid confirmation phrase or payload' },
            '401': { description: 'Authentication required or incorrect current password' },
            '403': { description: 'CSRF or Origin check failed' },
            '429': { description: 'Rate limit exceeded' },
          },
        },
      },
      '/learning/progress': {
        get: {
          summary: 'List explicit learning progress records for the authenticated student',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Confirmed lesson progress rows and completedContentIds' },
            '401': { description: 'Authentication required' },
          },
        },
      },
      '/learning/progress/{contentId}': {
        put: {
          summary: 'Explicitly set lesson completion status (not_started | in_progress | completed)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Confirmed explicit progress row saved in PostgreSQL' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/learning/positions/{contentId}': {
        put: {
          summary: 'Update last-studied resume position (section/reading/media) without inflating explicit completion count',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Study position updated with monotonic server_seq' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/learning/reviews/today': {
        get: {
          summary: 'Today’s Review queue combining SM-2 due flashcards and latest wrong exam questions with explicit selection reasons',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Due flashcards, wrong-answer review items, tracked cards, and transparent selection metadata' },
            '401': { description: 'Authentication required' },
          },
        },
      },
      '/learning/reviews/{deckId}/{cardId}': {
        put: {
          summary: 'Submit an SM-2 flashcard review rating (again | hard | good | easy) and schedule next_review_at',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Updated flashcard schedule saved in PostgreSQL' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/learning/exams': {
        get: {
          summary: 'List recorded exam attempts clearly separating live_attempt and local_import sources',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Exam attempt history and live/import breakdown' },
            '401': { description: 'Authentication required' },
          },
        },
        post: {
          summary: 'Record a verified live exam or chapter checkpoint attempt with wrongQuestionIds',
          security: [{ cookieAuth: [] }],
          responses: {
            '201': { description: 'Live exam attempt saved in PostgreSQL' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/dashboard/summary': {
        get: {
          summary: 'Lightweight summary for My Study Desk (/dashboard): profile, active resume card, per-faculty explicit completion counts',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Compact personal study summary (Cache-Control: private, no-store)' },
            '401': { description: 'Authentication required' },
          },
        },
      },
      '/library/items': {
        get: {
          summary: 'List paginated personal bookmarks and private notes with Persian-normalized search and faculty filter',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Filtered library items, nextCursor, and active counts' },
            '401': { description: 'Authentication required' },
          },
        },
      },
      '/library/bookmarks/{contentId}': {
        put: {
          summary: 'Explicitly save or tombstone-delete a bookmark (never a blind toggle)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Bookmark state confirmed' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/library/notes/{contentId}': {
        put: {
          summary: 'Save or tombstone-delete a private note with optimistic version conflict-copy preservation',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Private note saved (or conflict copy preserved)' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/library/notes/{noteId}': {
        delete: {
          summary: 'Tombstone-delete a specific private note or conflict copy owned by the authenticated user',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Note soft-deleted' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
            '404': { description: 'Note not found for this account' },
          },
        },
      },
      '/imports/batches': {
        get: {
          summary: 'List recent import batches for the authenticated student',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Import batch history' },
            '401': { description: 'Authentication required' },
          },
        },
      },
      '/imports/backup-v1/preview': {
        post: {
          summary: 'Dry-run preview of guest localStorage or JSON v1 backup showing target account, counts, and corrupt/unknown-key diagnostics without mutating data',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Preview summary and diagnostics' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/imports/backup-v1/commit': {
        post: {
          summary: 'Consent-gated, atomic, idempotent import of selected backup categories into PostgreSQL (never deletes localStorage)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Transactional import batch committed' },
            '400': { description: 'Corrupt or unsupported backup payload with diagnostics' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/imports/{batchId}/rollback': {
        post: {
          summary: 'Safe transactional rollback of an import batch, preserving any records edited after the import',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Batch safely rolled back' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
            '404': { description: 'Import batch not found for this account' },
          },
        },
      },
      '/sync/push': {
        post: {
          summary: 'Idempotently apply batched offline sync operations (op_id deduplication, monotonic resume guard, tombstoned deletes, note conflict-copy preservation)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Per-operation sync results and latest server_seq' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
          },
        },
      },
      '/sync/pull': {
        get: {
          summary: 'Cursor-based multi-device sync pull returning operations since server_seq plus authoritative user snapshot (including tombstones)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Incremental sync log and current account state' },
            '400': { description: 'Validation error' },
            '401': { description: 'Authentication required' },
          },
        },
      },
      '/projects': {
        get: {
          summary: 'List authenticated user saved engineering projects (summary metadata without full JSON payload)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Saved projects list and size/count limits' },
            '401': { description: 'Authentication required' },
          },
        },
        post: {
          summary: 'Create a validated saved engineering project (Frame 2D schema v1, <= 256 KB)',
          security: [{ cookieAuth: [] }],
          responses: {
            '201': { description: 'Saved project created (version 1)' },
            '400': { description: 'Schema validation error or project limit reached' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
            '413': { description: 'Payload exceeds 256 KB limit' },
          },
        },
      },
      '/projects/{projectId}': {
        get: {
          summary: 'Fetch a single saved engineering project with full validated JSON payload (owner-scoped)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Full saved project payload' },
            '400': { description: 'Invalid UUID' },
            '401': { description: 'Authentication required' },
            '404': { description: 'Not found or not owned by caller' },
          },
        },
        put: {
          summary: 'Update a saved engineering project with optimistic version check (expectedVersion)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Updated saved project with incremented version' },
            '400': { description: 'Schema validation error' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
            '404': { description: 'Not found or not owned by caller' },
            '409': { description: 'Optimistic version conflict' },
            '413': { description: 'Payload exceeds 256 KB limit' },
          },
        },
        delete: {
          summary: 'Soft-delete a saved engineering project (owner-scoped)',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Project soft-deleted' },
            '400': { description: 'Invalid UUID' },
            '401': { description: 'Authentication required' },
            '403': { description: 'CSRF or Origin check failed' },
            '404': { description: 'Not found or not owned by caller' },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'omran_sid',
          description: 'HttpOnly SameSite=Lax opaque session cookie stored SHA-256-hashed in PostgreSQL.',
        },
      },
      schemas: {
        ErrorEnvelope: {
          type: 'object',
          required: ['error'],
          properties: {
            error: {
              type: 'object',
              required: ['code', 'message', 'requestId'],
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                requestId: { type: 'string' },
                details: {
                  type: 'array',
                  items: {
                    type: 'object',
                    required: ['reason'],
                    properties: {
                      field: { type: 'string' },
                      reason: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  } as const;
}
