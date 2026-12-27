import { type Goal, type Specialty, stagesFor } from '../../data/journey';
import { dueToday, addDays, today } from './scheduler';
import { type Item, missionSlotCount, shuffled, trackIds } from './missions';
import { getSafe } from '../../platform/storage/safe_storage';
import { type Progress, validateJourney } from './progress_state';

export { initialProgress, validateJourney, recordAnswer, type Mode, type Progress, type Target } from './progress_state';

const itemKey = ({id, slot}: Item) => id + '.' + slot;

export function readProgress(): Progress | null {
  try {
    return validateJourney(JSON.parse(getSafe('omran_journey_v1') ?? 'null'));
  } catch {
    return null;
  }
}

export const missionItems = (id: string): Item[] =>
  Array.from({ length: missionSlotCount(id) }, (_, slot) => ({ id, slot }));
export const completed = (p: Progress, id: string) =>
  p.placed.includes(id) || missionItems(id).every(item => p.records[itemKey(item)]?.passed);

export function plan(p: Progress, now: Date) {
  const stages = stagesFor(p.goal, p.specialty);
  const ids = trackIds(p.goal, p.specialty);
  const finished = ids.filter(id => completed(p, id));
  const start = Math.max(0, ids.indexOf(p.startAt ?? ''));
  const next = [...ids.slice(start), ...ids.slice(0, start)].find(id => !completed(p, id));
  const items = ids.flatMap(missionItems);
  const cards = items.flatMap(item => {
    const record = p.records[itemKey(item)];
    return record ? [{ item, ...record }] : [];
  });
  const mistakes = cards.filter(entry => entry.missed).map(entry => entry.item);
  const due = dueToday(cards.filter(entry => !entry.missed), now).map(entry => entry.item);
  const day = today(now);
  return {
    finished, next, total: ids.length, mistakes, due,
    daily: p.day === day ? p.daily : 0,
    streak: p.day === day || p.day === addDays(day, -1) ? p.streak : 0,
    chapter: next ? stages.findIndex(s => s.ids.includes(next)) : stages.length - 1,
  };
}

export function sprintItems(goal: Goal, specialty?: Specialty): Item[] {
  // One challenge per chapter across five distinct subject areas.
  return shuffled(stagesFor(goal, specialty)).slice(0, 5).map(stage => {
    const id = shuffled(stage.ids)[0];
    const count = missionSlotCount(id);
    const slot = count > 2 ? Math.floor(Math.random() * count) : 1;
    return { id, slot };
  });
}
