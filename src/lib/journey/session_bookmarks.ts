import { z } from 'zod';
import { ARSHAD_1264_MISSION_MAP, ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import { journeyKey, readJourneyDraft } from '../../platform/storage/journey_sync_store';
import { saveValidatedJson } from '../../platform/storage/safe_storage';
import { findSimilarQuestions } from './custom_exam';
import { bankQuestionId, validItem } from './mission_catalog';
import type { BookmarkRecord } from './study_records';
import type { Item } from './missions';

const bookmarkEntrySchema = z.object({
  key: z.string().min(1).max(120),
  missionId: z.string().min(1).max(80),
  slot: z.number().int().nonnegative(),
  questionId: z.string().max(120).optional(),
  prompt: z.string().max(220),
  savedAt: z.string().min(1).max(60),
});

const bookmarkListSchema = z.array(bookmarkEntrySchema).max(200);

export type BookmarkedQuestion = z.infer<typeof bookmarkEntrySchema>;

export const bookmarksKey = (owner?: string | null) =>
  journeyKey('omran_journey_bookmarks_v1', owner);

export function bookmarkEntryKey(missionId: string, slot: number, questionId?: string): string {
  return questionId && questionId.trim() ? questionId.trim() : `${missionId}.${slot}`;
}

export function readBookmarks(owner?: string | null): BookmarkedQuestion[] {
  const parsed = bookmarkListSchema.safeParse(readJourneyDraft(bookmarksKey(owner)));
  return parsed.success ? parsed.data : [];
}

export function saveBookmarks(list: readonly BookmarkedQuestion[], owner?: string | null): boolean {
  return saveValidatedJson(bookmarksKey(owner), list.slice(0, 200));
}

export function isBookmarked(list: readonly BookmarkedQuestion[], key: string): boolean {
  return list.some((b) => b.key === key);
}

export function toggleBookmark(
  list: readonly BookmarkedQuestion[],
  entry: Omit<BookmarkedQuestion, 'key' | 'savedAt'> & { savedAt?: string }
): { list: BookmarkedQuestion[]; saved: boolean } {
  const key = bookmarkEntryKey(entry.missionId, entry.slot, entry.questionId);
  if (list.some((b) => b.key === key)) {
    return { list: list.filter((b) => b.key !== key), saved: false };
  }
  const next: BookmarkedQuestion = {
    key,
    missionId: entry.missionId,
    slot: entry.slot,
    questionId: entry.questionId,
    prompt: entry.prompt.slice(0, 200),
    savedAt: entry.savedAt ?? new Date().toISOString(),
  };
  return { list: [next, ...list].slice(0, 200), saved: true };
}

/** Resolve bookmarked questions into valid Session review items without falling back to Q1. */
export function bookmarkItems(list: readonly BookmarkedQuestion[], limit = 10): Item[] {
  const out = new Map<string, Item>();
  for (const entry of list) {
    if (out.size >= limit) break;
    const exam = ARSHAD_1264_MISSION_MAP[entry.missionId];
    const slot =
      exam && entry.questionId ? exam.questionIds.indexOf(entry.questionId) : entry.slot;
    if (validItem(entry.missionId, slot)) {
      out.set(`${entry.missionId}.${slot}`, { id: entry.missionId, slot });
    }
  }
  return [...out.values()];
}

// Read-only compatibility bridge for devices with pre-sync bookmarks. Never
// replace a synced decision, including a removal, with an old browser entry.
export function legacyBookmarkRecords(list: BookmarkedQuestion[]): BookmarkRecord[] {
  return list.flatMap(entry => {
    const item = bookmarkItems([entry], 1)[0];
    const updatedAt = Date.parse(entry.savedAt);
    if (!item || !Number.isFinite(updatedAt) || updatedAt < 0) return [];
    return [{ ...item, questionId: bankQuestionId(item.id, item.slot), updatedAt, saved: true }];
  });
}

/** Resolve an Arshad questionId to valid similar-question Session Items from other years/lessons. */
export function similarReviewItems(questionId: string, limit = 3): Item[] {
  const target = ARSHAD_1264_QUESTIONS.find((q) => q.id === questionId);
  if (!target) return [];
  const similar = findSimilarQuestions(target, ARSHAD_1264_QUESTIONS, limit);
  const out: Item[] = [];
  for (const q of similar) {
    const mission = ARSHAD_1264_MISSION_MAP[q.missionId];
    if (!mission) continue;
    const slot = mission.questionIds.indexOf(q.id);
    if (slot >= 0 && validItem(q.missionId, slot)) {
      out.push({ id: q.missionId, slot });
    }
  }
  return out;
}

/** Resolve exact zero-based mission slot for an Arshad question. */
export function resolveArshadMissionSlot(missionId: string, questionId: string): number {
  const mission = ARSHAD_1264_MISSION_MAP[missionId];
  if (!mission) return 0;
  const idx = mission.questionIds.indexOf(questionId);
  return idx >= 0 ? idx : 0;
}
