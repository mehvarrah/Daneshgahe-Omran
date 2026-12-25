import type { PersistedProgress } from '../../contracts/konkoor_reverse';
import { getSafe, saveValidatedJson } from '../../platform/safe_storage';

const STORAGE_KEY = 'omran_konkoor_reverse_v1';

export function createEmptyProgress(): PersistedProgress {
  return {
    attempts: [],
    bookmarkedIds: [],
    targetExamDate: '2027-04-29',
    dailyStudyMinutes: 30,
    masteredShortcutIds: [],
    formulaProgress: {},
  };
}

export function loadProgress(): PersistedProgress {
  try {
    const raw = getSafe(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<PersistedProgress>;
    return {
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      targetExamDate:
        typeof parsed.targetExamDate === 'string' && parsed.targetExamDate.length >= 8
          ? parsed.targetExamDate
          : '2027-04-29',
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

export function saveProgress(progress: PersistedProgress): void {
  saveValidatedJson(STORAGE_KEY, progress);
}

export function clearProgress(): PersistedProgress {
  const fresh = createEmptyProgress();
  saveValidatedJson(STORAGE_KEY, fresh);
  return fresh;
}
