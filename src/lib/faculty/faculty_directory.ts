import { UNIVERSITY_FACULTIES, type FacultyId } from '../../data/university_faculties';
import { createSearchMatcher, normalizeSearchText, tokenizeSearchQuery } from '../../platform/i18n/search_normalize';
import { sortFacultiesForDisplay } from './faculty_display_order';

export const FACULTY_FILTERS = [
  { id: 'all', fa: 'همه', en: 'All' },
  { id: 'basics', fa: 'پایه', en: 'Basics' },
  { id: 'structures', fa: 'سازه', en: 'Structures' },
  { id: 'ground', fa: 'خاک و آب', en: 'Soil & water' },
  { id: 'projects', fa: 'راه و اجرا', en: 'Roads & construction' },
] as const;
export type FacultyFilter = typeof FACULTY_FILTERS[number]['id'];

const guide: Record<FacultyId, { group: Exclude<FacultyFilter, 'all'>; fa: string; en: string }> = {
  fac01: { group: 'basics', fa: 'وقتی وسط یک نیمکت می‌نشینی، هر پایه چقدر از وزنت را تحمل می‌کند؟', en: 'When you sit in the middle of a bench, how much weight does each leg carry?' },
  fac02: { group: 'structures', fa: 'وزن آدم‌های روی پل از چه مسیری به زمین می‌رسد؟', en: 'How does the weight of people on a bridge reach the ground?' },
  fac03: { group: 'ground', fa: 'چرا دو ساختمان کنار هم به یک اندازه نشست نمی‌کنند؟', en: 'Why can two buildings next to each other settle by different amounts?' },
  fac04: { group: 'projects', fa: 'چرا در بعضی پیچ‌های جاده، لبهٔ بیرونی را بالاتر می‌سازند؟', en: 'Why is the outside edge of a road sometimes higher on a bend?' },
  fac05: { group: 'structures', fa: 'چرا در یک تیر بتنی میلگرد می‌گذاریم و جای آن چه فرقی می‌کند؟', en: 'Why does a concrete beam need steel bars, and where should they go?' },
  fac06: { group: 'structures', fa: 'تیر فولادی را چطور به ستون وصل کنیم تا نیرو از اتصال عبور کند؟', en: 'How does a steel connection transfer forces from a beam to a column?' },
  fac07: { group: 'structures', fa: 'چرا یک زلزله دو ساختمان همسایه را متفاوت می‌لرزاند؟', en: 'Why do neighboring buildings shake differently in the same earthquake?' },
  fac08: { group: 'ground', fa: 'آب باران از کف خیابان تا رودخانه چه مسیری را طی می‌کند؟', en: 'How does rainwater get from a city street to a river?' },
  fac09: { group: 'projects', fa: 'جای دقیق ستون‌های روی نقشه را چطور روی زمین پیدا کنیم؟', en: 'How do you mark column locations on site from a drawing?' },
  fac10: { group: 'projects', fa: 'قبل از شروع کارگاه، زمان و هزینهٔ ساخت را چطور برآورد کنیم؟', en: 'How do you estimate the time and cost of a project before construction?' },
  fac11: { group: 'structures', fa: 'چطور روی رودخانه‌ای عریض، بدون پایه در وسط آب، پل بسازیم؟', en: 'How can a bridge cross a wide river without a pier in the middle?' },
  fac12: { group: 'basics', fa: 'چطور از روی چند نقطه، شیب مسیر یک جاده را حساب کنیم؟', en: 'How do you calculate the slope of a road from a few points?' },
  fac14: { group: 'basics', fa: 'چرا ترمز گرفتن با سرعت دوبرابر، چهار برابر مسافت می‌خواهد؟', en: 'Why does braking from twice the speed take four times the distance?' },
  fac13: { group: 'basics', fa: 'چطور یک نقشهٔ انگلیسی را بخوانیم و جزئیاتش را برای همکارمان توضیح بدهیم؟', en: 'How do you read a drawing in English and explain it to a colleague?' },
};

const directory = sortFacultiesForDisplay(UNIVERSITY_FACULTIES).map(fac => {
  const prompt = guide[fac.id];
  const names = [fac.titleFa, fac.titleEn, fac.code];
  // Several syllabus topics point to the same lesson. English has its own studio.
  const lessonIds = fac.id === 'fac13' ? [] : [...new Set(
    fac.subtopics.filter(t => t.hasLesson).map(t => t.lessonId || t.id)
  )];
  return {
    fac, prompt, lessonIds,
    titleMatches: createSearchMatcher(names),
    matches: createSearchMatcher([...names, fac.summaryFa, fac.summaryEn, prompt.fa, prompt.en]),
    topics: fac.subtopics.map(topic => ({
      topic,
      matches: createSearchMatcher([topic.titleFa, topic.titleEn]),
    })),
  };
});

export function getDirectoryResults(filter: FacultyFilter, query: string, completed: readonly string[]) {
  const tokens = tokenizeSearchQuery(query);
  const done = new Set(completed);
  const text = tokens.join(' ');
  return directory.flatMap(({ fac, prompt, lessonIds, titleMatches, matches, topics }) => {
    if (filter !== 'all' && filter !== prompt.group) return [];
    const candidates = tokens.length && !titleMatches(tokens) ? topics.filter(t => t.matches(tokens)) : [];
    const exact = candidates.find(({ topic }) =>
      [topic.titleFa, topic.titleEn].some(name => normalizeSearchText(name) === text));
    const match = (exact ?? candidates[0])?.topic;
    if (tokens.length && !match && !matches(tokens)) return [];
    const completedCount = lessonIds.filter(id => done.has(id)).length;
    const matchedLesson = match?.hasLesson && lessonIds.length ? match.lessonId || match.id : null;
    const lessonId = matchedLesson || lessonIds.find(id => !done.has(id)) || lessonIds[0];
    return [{
      fac, prompt, match, lessonId, completedCount, total: lessonIds.length,
      matchedLesson, priority: exact ? 0 : match || titleMatches(tokens) ? 1 : 2,
    }];
  }).sort((a, b) => a.priority - b.priority);
}
