/**
 * Pure helpers for the sign-in availability state of the Study Desk.
 *
 * A healthy server that reports `authEnabled: false` is a deliberate guest-only
 * deployment (AUTH_ENABLED=false) — it must NOT be presented as a connectivity
 * error. Only a failed /api/v1/health probe counts as "auth unreachable".
 */

export interface AuthHealthProbe {
  ok: boolean;
  data?: { authEnabled?: boolean } | null;
}

export type AuthHealthOutcome = 'unreachable' | 'guest_only' | 'auth_enabled';

export type AuthAlertStatus = 'loading' | 'guest_only' | 'signed_out' | 'signed_in';

export function classifyAuthHealth(probe: AuthHealthProbe | null | undefined): AuthHealthOutcome {
  if (!probe || !probe.ok || !probe.data) return 'unreachable';
  return probe.data.authEnabled ? 'auth_enabled' : 'guest_only';
}

export function shouldShowAuthUnavailableAlert(params: {
  status: AuthAlertStatus;
  isSignedIn: boolean;
  authProbeFailed: boolean;
}): boolean {
  return params.status !== 'loading' && !params.isSignedIn && params.authProbeFailed;
}
