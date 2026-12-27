import { useCallback, useEffect, useRef, useState } from 'react';
import { type Progress } from '../../../lib/journey/progress';
import { createJourneyAttemptId } from '../../../lib/journey/sync_merge';
import {
  type FocusAction, type FocusDraft, type FocusSetup, focusDeadline, focusDraftSchema, focusRecordSchema,
  mergeFocus, startFocus, stepFocus, focusStorageKey,
} from '../../../lib/journey/focus';
import { journeyKey, readJourneyDraft } from '../../../platform/storage/journey_sync_store';
import { removeSafe, saveValidatedJson } from '../../../platform/storage/safe_storage';

export function useFocusTimer(owner: string | null | undefined, p: Progress | null, commit: (next: Progress) => void) {
  const key = journeyKey(focusStorageKey, owner);
  const read = useCallback(() => focusDraftSchema.safeParse(readJourneyDraft(key)).data ?? null, [key]);
  const [draft, setDraft] = useState(read);
  // Keep the visual preferences when switching tabs, outside the saved study record.
  const [trail, setTrail] = useState(true);
  const [still, setStill] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = useRef(draft);
  const unsaved = useRef(false);
  const recorded = useRef<string | null>(null);
  const adopt = useCallback((value: FocusDraft | null) => {
    current.current = value;
    setDraft(value);
  }, []);

  const dispatch = useCallback((action: FocusAction | 'clear' | FocusSetup) => {
    const local = current.current;
    const saved = unsaved.current ? local : read();
    // Reject stale controls from a tab which has not seen the latest session.
    if (saved?.id !== local?.id || saved?.state !== local?.state || saved?.since !== local?.since) {
      adopt(saved);
      return;
    }
    const now = Date.now();
    let next: FocusDraft | null;
    if (typeof action === 'object') {
      if (saved && saved.state !== 'done') return;
      next = startFocus(action, createJourneyAttemptId(), now);
    } else {
      if (!saved) return;
      if (action === 'clear' && saved.state !== 'done') return;
      next = action === 'clear' ? null : stepFocus(saved, action, now);
      if (next === saved) return;
    }
    unsaved.current = !(next ? saveValidatedJson(key, next) : removeSafe(key));
    setFailed(unsaved.current);
    adopt(next);
  }, [adopt, key, read]);

  useEffect(() => {
    const refresh = (event: StorageEvent) => {
      if (event.key === key && !unsaved.current) adopt(read());
    };
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [adopt, key, read]);

  useEffect(() => {
    if (draft?.state !== 'running') return;
    let handle: number;
    const check = () => {
      window.clearTimeout(handle);
      const left = focusDeadline(draft) - Date.now();
      if (left <= 0) dispatch('tick');
      else handle = window.setTimeout(check, Math.min(1000, left));
    };
    check();
    window.addEventListener('pageshow', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearTimeout(handle);
      window.removeEventListener('pageshow', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [draft, dispatch]);

  useEffect(() => {
    if (!p || draft?.state !== 'done' || !draft.spans.length || recorded.current === draft.id) return;
    recorded.current = draft.id;
    if (p.study?.focus?.some(f => f.id === draft.id)) return;
    const focus = mergeFocus(p.study?.focus, [focusRecordSchema.parse(draft)]);
    commit({ ...p, study: { ...p.study, focus } });
  }, [p, draft, commit]);
  return { draft, dispatch, failed, trail, setTrail, still, setStill };
}
export type FocusController = ReturnType<typeof useFocusTimer>;
