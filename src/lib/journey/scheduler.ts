// Adapted from Sprigo (ozerozdas/sprigo@234e988), © 2026 Mehmet Özer Özdaş.
// MIT license in docs/licenses/Sprigo-MIT.txt.
import { createEmptyCard, fsrs, State, type Card, type Grade as FsrsGrade } from "ts-fsrs";

/** Review state stored in the browser. Dates use the Sprigo timestamp format, UTC "YYYY-MM-DD HH:MM:SS". */
export type ReviewCard = { due: string; stability: number; difficulty: number; reps: number; lapses: number; state: number; last_review: string | null };

// no same-day learning steps, so `learning_steps` needs no column. Store it if short-term steps are wanted.
const scheduler = fsrs({ enable_short_term: false });
const DAY = 86_400_000;

export const toSql = (d: Date) => d.toISOString().slice(0, 19).replace("T", " ");
export const fromSql = (s: string) => new Date(s.replace(" ", "T") + "Z");

export function fromRow(r: ReviewCard): Card {
  const due = fromSql(r.due), last = r.last_review ? fromSql(r.last_review) : undefined;
  return {
    ...createEmptyCard(due),
    stability: r.stability, difficulty: r.difficulty, reps: r.reps, lapses: r.lapses, state: r.state as State, last_review: last,
    scheduled_days: last ? Math.max(0, Math.round((due.getTime() - last.getTime()) / DAY)) : 0,
  };
}

export function toRow(c: Card): ReviewCard {
  return { due: toSql(c.due), stability: c.stability, difficulty: c.difficulty, reps: c.reps, lapses: c.lapses, state: c.state, last_review: c.last_review ? toSql(c.last_review) : null };
}

export const newCard = (now: Date) => toRow(createEmptyCard(now));

/** FSRS rating: 1 Again, 2 Hard, 3 Good, 4 Easy (flashcards, #23). */
export type Grade = 1 | 2 | 3 | 4;
export const grade = (r: ReviewCard, g: Grade, now: Date) => toRow(scheduler.next(fromRow(r), now, g as number as FsrsGrade).card);
/** Lessons only know right or wrong: Good or Again. */
export const review = (r: ReviewCard, ok: boolean, now: Date) => grade(r, ok ? 3 : 1, now);
export const isDue = (r: ReviewCard, now: Date) => r.state === State.New || fromSql(r.due) <= now;

/** End of the learner's local day: "due today" includes items due later today. */
export const endOfDay = (now: Date) => { const d = new Date(now); d.setHours(23, 59, 59, 999); return d; };

/** Items due by the end of today: reviews first (oldest due first), then New cards (oldest first). */
export function dueToday<T extends { card: ReviewCard }>(items: T[], now: Date): T[] {
  const eod = endOfDay(now), isNew = (w: T) => w.card.state === State.New;
  return items.filter((w) => isDue(w.card, eod))
    .sort((a, b) => +isNew(a) - +isNew(b) || (a.card.due < b.card.due ? -1 : a.card.due > b.card.due ? 1 : 0));
}

// Local calendar helpers adapted from src/progress.ts
export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (day: string, n: number) => { const [y, m, d] = day.split("-").map(Number); return today(new Date(y, m - 1, d + n)); };
