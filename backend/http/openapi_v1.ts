export function buildApiV1OpenApiSpec() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Daneshgahe Omran Backend API',
      version: '1.0.0-phase5',
      description:
        'Independent self-hosted PostgreSQL API for Daneshgahe Omran student accounts, Argon2id sessions, explicit study progress & resume sync, personal library (bookmarks & private notes), and consent-gated legacy/JSON v1 import batches with safe rollback.',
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
