import { useCallback, useState } from 'react';
import type { FacultyFilter } from '../../lib/faculty/faculty_directory';
import { BoundedCache } from '../../platform/math/math_cache';

interface StudyEntry {
  chapterSearch: string;
  chapterFilter: 'all' | 'example' | 'tryone' | 'checkpoint' | 'theory';
  directoryQuery: string;
  filter: FacultyFilter;
  cards: boolean;
  syllabusQuery: string;
  page: number;
  detailed: boolean;
  pane: { owner: string; id: string };
}

// React remounts the directory, syllabus and lesson on route changes. Keep
// their UI state in this tab only, separate even for two visits to one URL.
const entries = new BoundedCache<Partial<StudyEntry>>(24);
function entryKey(create: boolean): string | undefined {
  if (typeof window === 'undefined') return;
  const navigation = (window as Window & { navigation?: { currentEntry?: { key: string } } }).navigation;
  if (navigation?.currentEntry?.key) return navigation.currentEntry.key;

  // Older WebKit lacks the Navigation API. Only an opaque ID goes in history.
  const state = window.history.state;
  if (typeof state?.studyEntry === 'string') return state.studyEntry;
  if (!create) return;
  const key = window.crypto.randomUUID?.() ?? String(performance.timeOrigin + performance.now());
  try {
    window.history.replaceState({ ...state, studyEntry: key }, '');
    return key;
  } catch {
    // Embedded browsers can block history writes. Local controls still work.
    return;
  }
}

export function useStudyHistory<K extends keyof StudyEntry>(field: K, initial: StudyEntry[K]) {
  const [value, setValue] = useState<StudyEntry[K]>(() => {
    const key = entryKey(false);
    return (key ? entries.get(key)?.[field] : undefined) ?? initial;
  });
  const update = useCallback((next: StudyEntry[K]) => {
    setValue(next);
    const key = entryKey(true);
    if (key) entries.set(key, { ...entries.get(key), [field]: next });
  }, [field]);
  return [value, update] as const;
}
