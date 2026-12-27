import type { Chapter, Movie } from '../../contracts/app';
import { CALCULATORS, type CalculatorId } from '../../data/calculators_catalog';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { FLUID_CHAPTERS_14 } from '../../data/fluids_course/curriculum_map';
import { createSearchMatcher, normalizeSearchText } from '../../platform/i18n/search_normalize';
import { getChapterDisplay, getMovieDisplay } from '../reader/chapter_display';

type Destination =
  | { kind: 'faculty'; facultyId: string; lessonId: string | null }
  | { kind: 'calculator'; calcId: CalculatorId }
  | { kind: 'module'; chapterId: string; movie: Movie; idx: number };

export interface SearchEntry {
  id: string;
  target: Destination;
  fa: string;
  en: string;
  detailFa: string;
  detailEn: string;
  code: string;
}

// Prepare the bilingual catalog once per dialog, independent of the current UI language.
export function buildUniversitySearch(chapters: Chapter[]) {
  const entries: (SearchEntry & { keywords: string[] })[] = [];
  for (const fac of UNIVERSITY_FACULTIES) {
    entries.push({
      id: fac.id, target: { kind: 'faculty', facultyId: fac.id, lessonId: null },
      fa: fac.titleFa, en: fac.titleEn, code: fac.code,
      detailFa: 'دانشکده', detailEn: 'Faculty',
      keywords: [fac.id, fac.summaryFa, fac.summaryEn],
    });
    for (const topic of fac.subtopics) {
      entries.push({
        id: `${fac.id}-${topic.id}`,
        target: { kind: 'faculty', facultyId: fac.id, lessonId: topic.hasLesson ? topic.lessonId || topic.id : null },
        fa: topic.titleFa, en: topic.titleEn, code: fac.code,
        detailFa: fac.titleFa, detailEn: fac.titleEn, keywords: [topic.id],
      });
    }
  }
  for (const ch of FLUID_CHAPTERS_14) {
    entries.push({
      id: `fluid-${ch.number}`, target: { kind: 'faculty', facultyId: 'fac08', lessonId: ch.linkedLessonId },
      fa: `فصل ${ch.number}: ${ch.titleFa}`, en: `Ch. ${ch.number}: ${ch.titleEn}`,
      detailFa: 'مکانیک سیالات', detailEn: 'Fluid Mechanics', code: ch.code,
      keywords: [...ch.searchKeywords],
    });
  }
  for (const calc of CALCULATORS) {
    entries.push({
      id: `calc-${calc.id}`, target: { kind: 'calculator', calcId: calc.id },
      fa: calc.fa, en: calc.en, code: calc.num,
      detailFa: 'آزمایشگاه محاسباتی', detailEn: 'Engineering solver',
      keywords: [calc.id, calc.chapterRef, ...(calc.id === 'frame_2d' ? ['قاب ۲بعدی'] : [])],
    });
  }
  for (const chapter of chapters) {
    const { faShort, enShort } = getChapterDisplay(chapter, 'bi');
    chapter.movies.forEach((movie, idx) => {
      const display = getMovieDisplay(chapter.id, movie, 'bi', idx);
      entries.push({
        id: `mod-${chapter.id}-${idx}`, target: { kind: 'module', chapterId: chapter.id, movie, idx },
        fa: display.faTitle, en: display.enTitle, code: display.enTitle.split(':')[0],
        detailFa: `${faShort} · ${display.faCategory}`, detailEn: `${enShort} · ${display.enCategory}`,
        keywords: [chapter.id, display.faComment, display.enComment],
      });
    });
  }
  return entries.map(({ keywords, ...entry }) => {
    const names = [entry.fa, entry.en];
    return {
      entry,
      names: names.map(normalizeSearchText),
      code: normalizeSearchText(entry.code),
      inTitle: createSearchMatcher(names),
      inContext: createSearchMatcher([...names, entry.detailFa, entry.detailEn, entry.code, ...keywords]),
    };
  });
}

export function searchUniversity(index: ReturnType<typeof buildUniversitySearch>, query: string): SearchEntry[] {
  const text = normalizeSearchText(query);
  if (!text) return [];
  // A full module reference identifies a single module. M1.1 must not match M1.10.
  if (/^(m\d+|a) \d+$/.test(text)) {
    return index.filter(item => item.entry.target.kind === 'module' && item.code === text).map(item => item.entry);
  }
  const tokens = text.split(' ');
  const direct: SearchEntry[] = [];
  const titles: SearchEntry[] = [];
  const related: SearchEntry[] = [];
  for (const { entry, names, code, inTitle, inContext } of index) {
    if (names.includes(text) || (entry.target.kind === 'calculator' && code === text)) {
      direct.push(entry);
    } else if (inTitle(tokens)) {
      titles.push(entry);
    } else if (inContext(tokens)) {
      related.push(entry);
    }
  }
  return [...direct, ...titles, ...related];
}
