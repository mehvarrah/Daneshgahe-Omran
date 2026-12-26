import { useOptionalAccountSession } from '../account/AccountSessionContext';

// Resolve from this tab's authenticated session, never another tab's last login.
export function useJourneyOwner() {
  const account = useOptionalAccountSession();
  return account?.status === 'signed_in' ? account.user?.id : null;
}
