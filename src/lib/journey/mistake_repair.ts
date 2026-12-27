import { ARSHAD_1264_MISSION_MAP } from '../../data/arshad/arshad_1264_questions';
import type { MistakeNotebookEntry } from './study_records';
import type { Item } from './missions';
import { validItem } from './mission_catalog';

export function repairItems(entries: readonly MistakeNotebookEntry[], limit = 5): Item[] {
  const items = new Map<string, Item>();
  for (const entry of entries) {
    if (items.size >= limit) break;
    if (entry.resolved) continue;
    const id = entry.missionId;
    const exam = ARSHAD_1264_MISSION_MAP[id];
    // Prefer the immutable bank ID if the order has changed. Older notebooks
    // stored the zero-based slot only. Never substitute Q1 for a missing ID.
    const slot = exam && entry.questionId ? exam.questionIds.indexOf(entry.questionId) : entry.slot;
    if (validItem(id, slot)) items.set(`${id}.${slot}`, { id, slot });
  }
  return [...items.values()];
}
