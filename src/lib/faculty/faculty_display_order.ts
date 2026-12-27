/**
 * Pedagogical display order for faculty lists.
 *
 * Authored catalog order is fac01..fac13, which puts Mathematics (CE-000,
 * prerequisite for everything) twelfth and English last — the opposite of
 * the curriculum graph. Display lists therefore sort foundations first
 * (math, English) and keep the authored order for the rest. Catalog data
 * itself is untouched, so ids, counts and stats parity do not change.
 */
export const FACULTY_DISPLAY_ORDER: readonly string[] = [
  'fac14', // Basic sciences & engineering mechanics (CE-050)
  'fac12', // Mathematics & computation (CE-000) — prerequisite for all
  'fac13', // English (ENG-000)
  'fac01',
  'fac02',
  'fac03',
  'fac04',
  'fac05',
  'fac06',
  'fac07',
  'fac08',
  'fac09',
  'fac10',
  'fac11',
];

const rank = new Map(FACULTY_DISPLAY_ORDER.map((id, idx) => [id, idx]));

/** Stable sort by pedagogical order; unknown ids keep their relative place. */
export function sortFacultiesForDisplay<T extends { id: string }>(items: readonly T[]): T[] {
  return items
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const ra = rank.get(a.item.id) ?? FACULTY_DISPLAY_ORDER.length + a.idx;
      const rb = rank.get(b.item.id) ?? FACULTY_DISPLAY_ORDER.length + b.idx;
      return ra - rb || a.idx - b.idx;
    })
    .map(({ item }) => item);
}
