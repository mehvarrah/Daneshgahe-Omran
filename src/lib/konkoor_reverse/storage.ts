import { journeyKey } from '../../platform/journey_sync_store';
import type { PersistedProgress } from '../../contracts/konkoor_reverse';
import { getSafe, saveValidatedJson } from '../../platform/safe_storage';

const STORAGE_KEY = 'omran_konkoor_reverse_v1';

export function createEmptyProgress(): PersistedProgress {
  return {
    attempts: [],
    bookmarkedIds: [],
    targetExamDate: '',
    dailyStudyMinutes: 30,
    masteredShortcutIds: [],
    formulaProgress: {},
  };
}

export function loadProgress(owner?: string | null): PersistedProgress {
  try {
    const raw = getSafe(journeyKey(STORAGE_KEY, owner));
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      targetExamDate:
        typeof parsed.targetExamDate === 'string' && parsed.targetExamDate.length >= 8
          ? parsed.targetExamDate
          : '',
      dailyStudyMinutes:
        parsed.dailyStudyMinutes === 15 ||
        parsed.dailyStudyMinutes === 30 ||
        parsed.dailyStudyMinutes === 60
          ? parsed.dailyStudyMinutes
          : 30,
      masteredShortcutIds: Array.isArray(parsed.masteredShortcutIds)
        ? parsed.masteredShortcutIds.filter((id): id is string => typeof id === 'string')
        : [],
      formulaProgress:
        parsed.formulaProgress && typeof parsed.formulaProgress === 'object'
          ? parsed.formulaProgress
          : {},
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: PersistedProgress, owner?: string | null): boolean {
  return saveValidatedJson(journeyKey(STORAGE_KEY, owner), progress);
}

/** The report reset is narrower than a full account reset. */
export function withoutAttemptHistory(progress: PersistedProgress): PersistedProgress {
  return { ...progress, attempts: [] };
}

export function clearProgress(owner?: string | null): PersistedProgress {
  const fresh = createEmptyProgress();
  saveValidatedJson(journeyKey(STORAGE_KEY, owner), fresh);
  return fresh;
}
