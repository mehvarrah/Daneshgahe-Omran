import type { StandardUniversityLesson } from '../../data/university_lessons_types';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { FAC11_SUBTOPIC_PATH_MAP } from '../../data/faculties/fac11/fac11_learning_paths';
import { FA_CHAPTERS } from '../../data/translations_fa';
import mecmoviesRaw from '../../data/mecmovies.json';

export const STUDY_STORAGE_KEYS = {
  bookmarks: 'daneshkade_study_bookmarks_v1',
  notes: 'daneshkade_study_notes_v1',
  completedLessons: 'daneshkade_completed_lessons_v1',
  lastLesson: 'daneshkade_last_lesson_v1',
  legacyFac04Bookmarks: 'daneshkade_fac04_bookmarks',
  legacyFac04Notes: 'daneshkade_fac04_notes',
  legacyFac04Last: 'daneshkade_fac04_last_lesson',
  legacyFac03Bookmarks: 'daneshkade_fac03_bookmarks',
  legacyFac03Notes: 'daneshkade_fac03_notes',
  legacyFac03Last: 'daneshkade_fac03_last_lesson',
  mathMastery: 'daneshkade_math_mastery_v1',
  noteDraftPrefix: 'daneshkade_study_note_draft_v1:',
} as const;

/**
 * Success flag attached to a writer's usual return value, so existing
 * callers keep receiving the same array/map while new callers can tell
 * whether the guest write actually persisted. A symbol key (defined
 * non-enumerable) can never collide with a lesson id in the notes map and
 * never leaks into Object.entries/JSON of the returned value.
 */
export const STUDY_WRITE_OK: unique symbol = Symbol('studyWriteOk');
export type StudyWriteResult<T> = T & { readonly [STUDY_WRITE_OK]: boolean };

function withWriteResult<T extends object>(value: T, ok: boolean): StudyWriteResult<T> {
  Object.defineProperty(value, STUDY_WRITE_OK, { value: ok, enumerable: false });
  return value as StudyWriteResult<T>;
}

function writeStorageValue(key: string, value: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

// Attempt every mirror write; report success only when all of them landed,
// but still notify listeners when at least one persisted.
function writeStorageValues(entries: [string, string][]): boolean {
  const results = entries.map(([key, value]) => writeStorageValue(key, value));
  if (results.some(Boolean)) {
    try {
      emitProgressEvent();
    } catch {
      // A listener failure does not undo a persisted write.
    }
  }
  return results.every(Boolean);
}

export const STUDY_PROGRESS_EVENT = 'daneshkade-study-progress-updated';

function emitProgressEvent() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(STUDY_PROGRESS_EVENT));
    window.dispatchEvent(new Event('fac04-study-updated'));
    window.dispatchEvent(new Event('fac03-study-updated'));
  }
}

function readJsonArray(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function readJsonMap(key: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string') out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function readCompletedLessonIds(): string[] {
  return readJsonArray(STUDY_STORAGE_KEYS.completedLessons);
}

export function toggleLessonCompleted(lessonId: string): StudyWriteResult<string[]> {
  const current = readCompletedLessonIds();
  const next = current.includes(lessonId)
    ? current.filter((x) => x !== lessonId)
    : [...current, lessonId];
  const ok = writeStorageValues([
    [STUDY_STORAGE_KEYS.completedLessons, JSON.stringify(next)],
  ]);
  return withWriteResult(next, ok);
}

export function readLessonBookmarks(): string[] {
  const unified = readJsonArray(STUDY_STORAGE_KEYS.bookmarks);
  const legacy04 = readJsonArray(STUDY_STORAGE_KEYS.legacyFac04Bookmarks);
  const legacy03 = readJsonArray(STUDY_STORAGE_KEYS.legacyFac03Bookmarks);
  if (legacy04.length === 0 && legacy03.length === 0) return unified;
  return Array.from(new Set([...unified, ...legacy04, ...legacy03]));
}

export function toggleLessonBookmark(lessonId: string): StudyWriteResult<string[]> {
  const current = readLessonBookmarks();
  const next = current.includes(lessonId)
    ? current.filter((x) => x !== lessonId)
    : [...current, lessonId];
  const ok = writeStorageValues([
    [STUDY_STORAGE_KEYS.bookmarks, JSON.stringify(next)],
    [STUDY_STORAGE_KEYS.legacyFac04Bookmarks, JSON.stringify(next.filter((x) => x.startsWith('f4_')))],
    [STUDY_STORAGE_KEYS.legacyFac03Bookmarks, JSON.stringify(next.filter((x) => x.startsWith('f3_')))],
  ]);
  return withWriteResult(next, ok);
}

export function readLessonNotes(): Record<string, string> {
  return {
    ...readJsonMap(STUDY_STORAGE_KEYS.legacyFac04Notes),
    ...readJsonMap(STUDY_STORAGE_KEYS.legacyFac03Notes),
    ...readJsonMap(STUDY_STORAGE_KEYS.notes),
  };
}

export function saveLessonNote(
  lessonId: string,
  note: string
): StudyWriteResult<Record<string, string>> {
  const next = { ...readLessonNotes() };
  if (note.trim().length === 0) {
    delete next[lessonId];
  } else {
    next[lessonId] = note;
  }
  const fac04Only: Record<string, string> = {};
  const fac03Only: Record<string, string> = {};
  for (const [k, v] of Object.entries(next)) {
    if (k.startsWith('f4_')) fac04Only[k] = v;
    if (k.startsWith('f3_')) fac03Only[k] = v;
  }
  const ok = writeStorageValues([
    [STUDY_STORAGE_KEYS.notes, JSON.stringify(next)],
    [STUDY_STORAGE_KEYS.legacyFac04Notes, JSON.stringify(fac04Only)],
    [STUDY_STORAGE_KEYS.legacyFac03Notes, JSON.stringify(fac03Only)],
  ]);
  return withWriteResult(next, ok);
}

/**
 * Unsaved note drafts, scoped per account owner and lesson, so leaving a lesson
 * (or closing the tab) before pressing "save" does not lose the text while
 * strictly isolating drafts across accounts on a shared browser.
 * A stored empty string is a real draft (the student cleared the note);
 * only a missing key means "no draft".
 */
const GUEST_DRAFT_OWNER = 'guest';

function resolveDraftOwner(ownerKey?: string | null): string {
  const trimmed = typeof ownerKey === 'string' ? ownerKey.trim() : '';
  return trimmed.length > 0 ? trimmed : GUEST_DRAFT_OWNER;
}

export function lessonNoteDraftKey(lessonId: string, ownerKey?: string | null): string {
  const owner = resolveDraftOwner(ownerKey);
  return `${STUDY_STORAGE_KEYS.noteDraftPrefix}:${owner}::${lessonId}`;
}

export function readLessonNoteDraft(
  lessonId: string,
  ownerKey?: string | null
): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const owner = resolveDraftOwner(ownerKey);
    const scoped = window.localStorage.getItem(lessonNoteDraftKey(lessonId, owner));
    if (scoped !== null) return scoped;
    // Only guest mode may read pre-scoping legacy unscoped drafts; signed-in
    // accounts must never inherit another user's or guest's unscoped draft.
    if (owner === GUEST_DRAFT_OWNER) {
      return window.localStorage.getItem(STUDY_STORAGE_KEYS.noteDraftPrefix + lessonId);
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLessonNoteDraft(
  lessonId: string,
  draft: string,
  ownerKey?: string | null
): boolean {
  const owner = resolveDraftOwner(ownerKey);
  const ok = writeStorageValue(lessonNoteDraftKey(lessonId, owner), draft);
  if (ok && owner === GUEST_DRAFT_OWNER && typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STUDY_STORAGE_KEYS.noteDraftPrefix + lessonId);
    } catch {
      // Ignore cleanup errors for legacy guest key
    }
  }
  return ok;
}

export function clearLessonNoteDraft(
  lessonId: string,
  ownerKey?: string | null
): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const owner = resolveDraftOwner(ownerKey);
    window.localStorage.removeItem(lessonNoteDraftKey(lessonId, owner));
    if (owner === GUEST_DRAFT_OWNER) {
      window.localStorage.removeItem(STUDY_STORAGE_KEYS.noteDraftPrefix + lessonId);
    }
    return true;
  } catch {
    return false;
  }
}

export function purgeUserLessonNoteDrafts(userId: string): number {
  if (typeof window === 'undefined' || !userId) return 0;
  try {
    const prefix = `${STUDY_STORAGE_KEYS.noteDraftPrefix}:${userId}::`;
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(prefix)) toRemove.push(k);
    }
    for (const k of toRemove) {
      window.localStorage.removeItem(k);
    }
    return toRemove.length;
  } catch {
    return 0;
  }
}

export function readLastStudiedLesson(): { facultyId: string; lessonId: string } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEYS.lastLesson);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.facultyId === 'string' && typeof parsed.lessonId === 'string') {
        return parsed;
      }
    }
    const leg04 = window.localStorage.getItem(STUDY_STORAGE_KEYS.legacyFac04Last);
    if (leg04) return { facultyId: 'fac04', lessonId: leg04 };
    const leg03 = window.localStorage.getItem(STUDY_STORAGE_KEYS.legacyFac03Last);
    if (leg03) return { facultyId: 'fac03', lessonId: leg03 };
  } catch {
    // Ignore
  }
  return null;
}

export function writeLastStudiedLesson(
  facultyId: string,
  lessonId: string,
  title?: { titleFa?: string; titleEn?: string }
): boolean {
  const payload: { facultyId: string; lessonId: string; titleFa?: string; titleEn?: string } = {
    facultyId,
    lessonId,
  };
  if (title?.titleFa?.trim()) payload.titleFa = title.titleFa.trim();
  if (title?.titleEn?.trim()) payload.titleEn = title.titleEn.trim();
  const entries: [string, string][] = [
    [STUDY_STORAGE_KEYS.lastLesson, JSON.stringify(payload)],
  ];
  if (facultyId === 'fac04') entries.push([STUDY_STORAGE_KEYS.legacyFac04Last, lessonId]);
  if (facultyId === 'fac03') entries.push([STUDY_STORAGE_KEYS.legacyFac03Last, lessonId]);
  return writeStorageValues(entries);
}

export interface MathMasteryState {
  placementAnswers?: Record<string, number>;
  placementScore?: number;
  placementTotal?: number;
  recommendedTrackId?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K';
  remedialCourseIds?: string[];
  placementEvaluatedAt?: string;
}

export function readMathMasteryState(): MathMasteryState {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STUDY_STORAGE_KEYS.mathMastery);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as MathMasteryState)
      : {};
  } catch {
    return {};
  }
}

export function saveMathPlacementResult(result: {
  answers: Record<string, number>;
  score: number;
  total: number;
  recommendedTrackId: MathMasteryState['recommendedTrackId'];
  remedialCourseIds: string[];
}): boolean {
  const prev = readMathMasteryState();
  const next: MathMasteryState = {
    ...prev,
    placementAnswers: result.answers,
    placementScore: result.score,
    placementTotal: result.total,
    recommendedTrackId: result.recommendedTrackId,
    remedialCourseIds: result.remedialCourseIds,
    placementEvaluatedAt: new Date().toISOString(),
  };
  return writeStorageValues([[STUDY_STORAGE_KEYS.mathMastery, JSON.stringify(next)]]);
}

export type EnglishSidebarTab =
  | 'dashboard'
  | 'general_lessons'
  | 'esp_civil'
  | 'glossary'
  | 'review_studio'
  | 'msc_1264'
  | 'smart_coach'
  | 'placement'
  | 'skill_tree'
  | 'library';

export interface FacultyCurriculumNode {
  key: string;
  kind: 'lesson' | 'chapter' | 'advanced' | 'english_studio';
  targetId: string;
  code: string;
  titleFa: string;
  titleEn: string;
  groupFa: string;
  groupEn: string;
  moduleCount?: number;
  englishTab?: EnglishSidebarTab;
  englishLessonId?: string;
}

export const FAC13_CURRICULUM_NODES: readonly FacultyCurriculumNode[] = [
  // Group 1: General English CEFR Progression (Pre-A1 -> C2)
  {
    key: 'eng_studio:eng_g_pre_a1_01',
    kind: 'english_studio',
    targetId: 'eng_g_pre_a1_01',
    code: 'Pre-A1',
    titleFa: 'بنیادهای انگلیسی: الفبای آوایی IPA و فعل «to\u00A0be»',
    titleEn: 'Pre-A1 · Foundations: IPA Sounds & Verb "to be"',
    groupFa: 'مسیر ۱ · انگلیسی عمومی (CEFR Pre-A1 تا C2)',
    groupEn: 'Track 1 · General English (CEFR Pre-A1 to C2)',
    englishTab: 'general_lessons',
    englishLessonId: 'eng_g_pre_a1_01',
  },
  {
    key: 'eng_studio:eng_g_a1_01',
    kind: 'english_studio',
    targetId: 'eng_g_a1_01',
    code: 'A1',
    titleFa: 'سطح A1: زمان حال ساده و اطلاعیه‌های دانشگاهی',
    titleEn: 'A1 · Everyday Routines, Present Simple & Notices',
    groupFa: 'مسیر ۱ · انگلیسی عمومی (CEFR Pre-A1 تا C2)',
    groupEn: 'Track 1 · General English (CEFR Pre-A1 to C2)',
    englishTab: 'general_lessons',
    englishLessonId: 'eng_g_a1_01',
  },
  {
    key: 'eng_studio:eng_g_a2_01',
    kind: 'english_studio',
    targetId: 'eng_g_a2_01',
    code: 'A2',
    titleFa: 'سطح A2: گذشته ساده، مقایسه مصالح و ایمیل دانشگاهی',
    titleEn: 'A2 · Past Simple, Material Comparisons & Emails',
    groupFa: 'مسیر ۱ · انگلیسی عمومی (CEFR Pre-A1 تا C2)',
    groupEn: 'Track 1 · General English (CEFR Pre-A1 to C2)',
    englishTab: 'general_lessons',
    englishLessonId: 'eng_g_a2_01',
  },
  {
    key: 'eng_studio:eng_g_b1_01',
    kind: 'english_studio',
    targetId: 'eng_g_b1_01',
    code: 'B1',
    titleFa: 'سطح B1: مجهول علمی، شرطی‌ها و تفسیر نمودار',
    titleEn: 'B1 · Scientific Passive, Conditionals & Diagrams',
    groupFa: 'مسیر ۱ · انگلیسی عمومی (CEFR Pre-A1 تا C2)',
    groupEn: 'Track 1 · General English (CEFR Pre-A1 to C2)',
    englishTab: 'general_lessons',
    englishLessonId: 'eng_g_b1_01',
  },
  {
    key: 'eng_studio:eng_g_b2_01',
    kind: 'english_studio',
    targetId: 'eng_g_b2_01',
    code: 'B2',
    titleFa: 'سطح B2: درک مطلب دانشگاهی، واژگان AWL و پاراگراف فنی',
    titleEn: 'B2 · Academic Reading, AWL & Technical Paragraphs',
    groupFa: 'مسیر ۱ · انگلیسی عمومی (CEFR Pre-A1 تا C2)',
    groupEn: 'Track 1 · General English (CEFR Pre-A1 to C2)',
    englishTab: 'general_lessons',
    englishLessonId: 'eng_g_b2_01',
  },
  {
    key: 'eng_studio:eng_g_c1_01',
    kind: 'english_studio',
    targetId: 'eng_g_c1_01',
    code: 'C1',
    titleFa: 'سطح C1: نگارش پژوهشی، Hedging و پارافریز علمی',
    titleEn: 'C1 · Research Writing, Nominalization & Hedging',
    groupFa: 'مسیر ۱ · انگلیسی عمومی (CEFR Pre-A1 تا C2)',
    groupEn: 'Track 1 · General English (CEFR Pre-A1 to C2)',
    englishTab: 'general_lessons',
    englishLessonId: 'eng_g_c1_01',
  },
  {
    key: 'eng_studio:eng_g_c2_01',
    kind: 'english_studio',
    targetId: 'eng_g_c2_01',
    code: 'C2',
    titleFa: 'سطح C2: خوانش نقادانه، نثر آیین‌نامه‌ها و مقالات ژورنالی',
    titleEn: 'C2 · Critical Reading, Standards Prose & Journals',
    groupFa: 'مسیر ۱ · انگلیسی عمومی (CEFR Pre-A1 تا C2)',
    groupEn: 'Track 1 · General English (CEFR Pre-A1 to C2)',
    englishTab: 'general_lessons',
    englishLessonId: 'eng_g_c2_01',
  },

  // Group 2: 7-Domain Civil Engineering ESP
  {
    key: 'eng_studio:eng_esp_str_01',
    kind: 'english_studio',
    targetId: 'eng_esp_str_01',
    code: 'ESP-STR',
    titleFa: 'سازه، مقاومت مصالح، بتن‌آرمه، فولاد و زلزله',
    titleEn: 'Structural, Mechanics, Concrete, Steel & Seismic',
    groupFa: 'مسیر ۲ · انگلیسی تخصصی ۷ گرایش عمران (ESP)',
    groupEn: 'Track 2 · 7-Domain Civil Engineering ESP',
    englishTab: 'esp_civil',
    englishLessonId: 'eng_esp_str_01',
  },
  {
    key: 'eng_studio:eng_esp_geo_01',
    kind: 'english_studio',
    targetId: 'eng_esp_geo_01',
    code: 'ESP-GEO',
    titleFa: 'مکانیک خاک، پی‌سازی و مهندسی ژئوتکنیک',
    titleEn: 'Geotechnical, Soil Mechanics & Foundations',
    groupFa: 'مسیر ۲ · انگلیسی تخصصی ۷ گرایش عمران (ESP)',
    groupEn: 'Track 2 · 7-Domain Civil Engineering ESP',
    englishTab: 'esp_civil',
    englishLessonId: 'eng_esp_geo_01',
  },
  {
    key: 'eng_studio:eng_esp_hyd_01',
    kind: 'english_studio',
    targetId: 'eng_esp_hyd_01',
    code: 'ESP-HYD',
    titleFa: 'مهندسی آب، مکانیک سیالات و هیدرولیک',
    titleEn: 'Water Resources, Fluid Mechanics & Hydraulics',
    groupFa: 'مسیر ۲ · انگلیسی تخصصی ۷ گرایش عمران (ESP)',
    groupEn: 'Track 2 · 7-Domain Civil Engineering ESP',
    englishTab: 'esp_civil',
    englishLessonId: 'eng_esp_hyd_01',
  },
  {
    key: 'eng_studio:eng_esp_trn_01',
    kind: 'english_studio',
    targetId: 'eng_esp_trn_01',
    code: 'ESP-TRN',
    titleFa: 'راه، ترافیک، روسازی و مهندسی حمل‌ونقل',
    titleEn: 'Highway, Traffic, Pavement & Transportation',
    groupFa: 'مسیر ۲ · انگلیسی تخصصی ۷ گرایش عمران (ESP)',
    groupEn: 'Track 2 · 7-Domain Civil Engineering ESP',
    englishTab: 'esp_civil',
    englishLessonId: 'eng_esp_trn_01',
  },
  {
    key: 'eng_studio:eng_esp_cem_01',
    kind: 'english_studio',
    targetId: 'eng_esp_cem_01',
    code: 'ESP-CEM',
    titleFa: 'اجرا، قراردادها، کنترل کیفیت و مدیریت ساخت',
    titleEn: 'Construction Methods, Scheduling, Contracts & QC',
    groupFa: 'مسیر ۲ · انگلیسی تخصصی ۷ گرایش عمران (ESP)',
    groupEn: 'Track 2 · 7-Domain Civil Engineering ESP',
    englishTab: 'esp_civil',
    englishLessonId: 'eng_esp_cem_01',
  },
  {
    key: 'eng_studio:eng_esp_env_01',
    kind: 'english_studio',
    targetId: 'eng_esp_env_01',
    code: 'ESP-ENV',
    titleFa: 'مهندسی محیط زیست، تصفیه آب و ساخت پایدار',
    titleEn: 'Environmental Engineering, Treatment & Sustainability',
    groupFa: 'مسیر ۲ · انگلیسی تخصصی ۷ گرایش عمران (ESP)',
    groupEn: 'Track 2 · 7-Domain Civil Engineering ESP',
    englishTab: 'esp_civil',
    englishLessonId: 'eng_esp_env_01',
  },
  {
    key: 'eng_studio:eng_esp_mth_01',
    kind: 'english_studio',
    targetId: 'eng_esp_mth_01',
    code: 'ESP-MTH',
    titleFa: 'ریاضیات مهندسی، واحدها، معادلات و نمودارها',
    titleEn: 'Engineering Math, Units, Equations & Graphs',
    groupFa: 'مسیر ۲ · انگلیسی تخصصی ۷ گرایش عمران (ESP)',
    groupEn: 'Track 2 · 7-Domain Civil Engineering ESP',
    englishTab: 'esp_civil',
    englishLessonId: 'eng_esp_mth_01',
  },

  // Group 3: M.Sc. 1264 Exam & Interactive Studio Tools
  {
    key: 'eng_tool:placement',
    kind: 'english_studio',
    targetId: 'eng_tool:placement',
    code: 'CEFR',
    titleFa: 'آزمون تعیین سطح استاندارد CEFR (۱۶ سؤال)',
    titleEn: 'CEFR Diagnostic Placement Test (16 Items)',
    groupFa: 'مسیر ۳ · ارشد ۱۲۶۴ و ابزارهای استودیو',
    groupEn: 'Track 3 · M.Sc. 1264 & Studio Labs',
    englishTab: 'placement',
  },
  {
    key: 'eng_tool:msc_1264',
    kind: 'english_studio',
    targetId: 'eng_tool:msc_1264',
    code: '1264',
    titleFa: 'شبیه‌ساز آزمون ارشد عمران (کد ۱۲۶۴)',
    titleEn: 'Civil M.Sc. Exam Simulator (Code 1264)',
    groupFa: 'مسیر ۳ · ارشد ۱۲۶۴ و ابزارهای استودیو',
    groupEn: 'Track 3 · M.Sc. 1264 & Studio Labs',
    englishTab: 'msc_1264',
  },
  {
    key: 'eng_tool:glossary',
    kind: 'english_studio',
    targetId: 'eng_tool:glossary',
    code: 'LEX',
    titleFa: 'واژه‌نامه تخصصی ۷۰ اصطلاح (IPA و تلفظ)',
    titleEn: '70-Term Civil Glossary (IPA & Audio)',
    groupFa: 'مسیر ۳ · ارشد ۱۲۶۴ و ابزارهای استودیو',
    groupEn: 'Track 3 · M.Sc. 1264 & Studio Labs',
    englishTab: 'glossary',
  },
  {
    key: 'eng_tool:review_studio',
    kind: 'english_studio',
    targetId: 'eng_tool:review_studio',
    code: 'SM-2',
    titleFa: 'مرور فاصله‌دار SM-2 و دفترچه اشتباهات',
    titleEn: 'SM-2 Spaced Repetition & Mistake Notebook',
    groupFa: 'مسیر ۳ · ارشد ۱۲۶۴ و ابزارهای استودیو',
    groupEn: 'Track 3 · M.Sc. 1264 & Studio Labs',
    englishTab: 'review_studio',
  },
  {
    key: 'eng_tool:smart_coach',
    kind: 'english_studio',
    targetId: 'eng_tool:smart_coach',
    code: 'COACH',
    titleFa: 'مربی هوشمند محلی (تحلیل متن و نگارش)',
    titleEn: 'Offline Smart Coach (Analyzer & Reviewer)',
    groupFa: 'مسیر ۳ · ارشد ۱۲۶۴ و ابزارهای استودیو',
    groupEn: 'Track 3 · M.Sc. 1264 & Studio Labs',
    englishTab: 'smart_coach',
  },
];

export function resolveFac13ActiveNodeKey(
  tab: EnglishSidebarTab,
  generalLessonId: string | null,
  espLessonId: string | null
): string {
  if (tab === 'general_lessons' && generalLessonId) {
    return `eng_studio:${generalLessonId}`;
  }
  if (tab === 'esp_civil' && espLessonId) {
    return `eng_studio:${espLessonId}`;
  }
  if (
    tab === 'placement' ||
    tab === 'msc_1264' ||
    tab === 'glossary' ||
    tab === 'review_studio' ||
    tab === 'smart_coach'
  ) {
    return `eng_tool:${tab}`;
  }
  return 'overview';
}

export function getFac13CompletedTargetIds(state: {
  completedLessonIds?: string[];
  placementResult?: unknown;
  examAttempts?: unknown[];
}): string[] {
  const out = new Set<string>(state.completedLessonIds || []);
  if (state.placementResult) {
    out.add('eng_tool:placement');
  }
  if (Array.isArray(state.examAttempts) && state.examAttempts.length > 0) {
    out.add('eng_tool:msc_1264');
  }
  return Array.from(out);
}

const MEC_CHAPTERS = (mecmoviesRaw as {
  chapters: { id: string; num: number | null; title: string; movies: unknown[] }[];
}).chapters;

const FAC01_CHAPTER_IDS = [
  'ch01',
  'ch02',
  'ch03',
  'ch04',
  'ch05',
  'ch06',
  'ch07',
  'ch08',
  'ch09',
  'ch10',
  'ch11',
  'ch12',
  'ch13',
  'ch14',
  'ch15',
  'ch16',
];

export function buildFacultyCurriculum(
  facultyId: string,
  allLessons: Record<string, StandardUniversityLesson>
): FacultyCurriculumNode[] {
  const faculty = UNIVERSITY_FACULTIES.find((f) => f.id === facultyId);
  if (!faculty) return [];

  if (facultyId === 'fac13') {
    return FAC13_CURRICULUM_NODES.slice();
  }

  const nodes: FacultyCurriculumNode[] = [];
  const seenLessonIds = new Set<string>();

  for (const sub of faculty.subtopics) {
    const lid = sub.lessonId || sub.id;
    const lesson = sub.hasLesson ? allLessons[lid] : undefined;
    if (lesson && !seenLessonIds.has(lid)) {
      seenLessonIds.add(lid);
      let groupFa =
        facultyId === 'fac01'
          ? 'الف · دروس استاتیک (۱۱ درس جامع)'
          : 'درسنامه‌های تخصصی';
      let groupEn =
        facultyId === 'fac01'
          ? 'Part A · Statics (11 Comprehensive Lessons)'
          : 'Core University Curriculum';

      if (sub.track === 'msc_graduate') {
        groupFa = 'ارشد · دروس تخصصی تحصیلات تکمیلی';
        groupEn = 'MSc · Graduate Specialist Lessons';
      } else if (facultyId === 'fac05') {
        const primarySub = faculty.subtopics.find((s) => s.id === lid) || sub;
        const isTech = primarySub.track === 'concrete_tech';
        groupFa = isTech
          ? 'الف · مسیر تکنولوژی بتن (Concrete Technology)'
          : 'ب · مسیر تحلیل و طراحی سازه‌های بتن‌آرمه (RC Design)';
        groupEn = isTech
          ? 'Track A · Concrete Technology'
          : 'Track B · Reinforced Concrete Analysis & Design';
      } else if (facultyId === 'fac07') {
        const primarySub = faculty.subtopics.find((s) => s.id === lid) || sub;
        if (primarySub.track === 'chopra_part1') {
          groupFa = 'بخش اول چوپرا · سیستم‌های یک درجه آزادی (فصل ۱ تا ۸)';
          groupEn = 'Chopra Part I · Single-Degree-of-Freedom Systems (Ch. 1–8)';
        } else if (primarySub.track === 'chopra_part2') {
          groupFa = 'بخش دوم چوپرا · سیستم‌های چند درجه آزادی (فصل ۹ تا ۱۸)';
          groupEn = 'Chopra Part II · Multi-Degree-of-Freedom Systems (Ch. 9–18)';
        } else if (primarySub.track === 'chopra_part3') {
          groupFa = 'بخش سوم چوپرا · ساختمان‌های چندطبقه و آیین‌نامه‌ها (فصل ۱۹ تا ۲۳)';
          groupEn = 'Chopra Part III · Multistory Buildings & Codes (Ch. 19–23)';
        } else if (primarySub.track === 'chopra_appendices') {
          groupFa = 'ضمائم کتاب چوپرا (A، B، C و نمایه)';
          groupEn = 'Chopra Book Appendices (A, B, C & Index)';
        } else {
          groupFa = 'مهندسی زلزله کاربردی و مرورهای فشرده (دروس پایه fac07)';
          groupEn = 'Applied Earthquake Engineering & Quick Bridges (fac07 Base)';
        }
      } else if (facultyId === 'fac12') {
        const primarySub = faculty.subtopics.find((s) => s.id === lid) || sub;
        const trackLabels: Record<string, { fa: string; en: string }> = {
          math_track_a: { fa: 'مسیر A · پیش‌نیازها و جبران پایه', en: 'Track A · Prerequisites' },
          math_track_b: { fa: 'مسیر B · ریاضی عمومی ۱', en: 'Track B · Calculus I' },
          math_track_c: { fa: 'مسیر C · ریاضی عمومی ۲', en: 'Track C · Calculus II' },
          math_track_d: { fa: 'مسیر D · جبر خطی و ماتریس‌ها', en: 'Track D · Linear Algebra' },
          math_track_e: { fa: 'مسیر E · معادلات دیفرانسیل معمولی', en: 'Track E · ODEs' },
          math_track_f: { fa: 'مسیر F · ریاضیات مهندسی', en: 'Track F · Engineering Math' },
          math_track_g: { fa: 'مسیر G · محاسبات عددی', en: 'Track G · Numerical Methods' },
          math_track_h: { fa: 'مسیر H · آمار و احتمال مهندسی', en: 'Track H · Probability & Statistics' },
          math_track_i: { fa: 'مسیر I · بهینه‌سازی و تصمیم‌گیری', en: 'Track I · Optimization' },
          math_track_j: { fa: 'مسیر J · محاسبات علمی و برنامه‌نویسی', en: 'Track J · Scientific Computing' },
          math_track_k: { fa: 'مسیر K · ریاضیات پیشرفته عمران', en: 'Track K · Advanced Civil Math' },
          msc_graduate: { fa: 'ارشد · هستهٔ مشترک تحصیلات تکمیلی', en: 'MSc · Graduate Core' },
        };
        const matched = primarySub.track ? trackLabels[primarySub.track] : undefined;
        if (matched) {
          groupFa = matched.fa;
          groupEn = matched.en;
        }
      } else if (facultyId === 'fac08') {
        if (lid === 'f8_water_zero' || lid === 'f8_fluids') {
          groupFa = 'گروه الف · پایه‌ها و مکانیک سیالات (از صفر)';
          groupEn = 'Group A · Foundations & Fluid Mechanics';
        } else if (
          lid === 'f8_hydraulics' ||
          lid === 'f8_open_channel' ||
          lid === 'f8_structures' ||
          lid === 'f8_sediment_river'
        ) {
          groupFa = 'گروه ب · هیدرولیک کاربردی، رسوب و سازه‌های آبی';
          groupEn = 'Group B · Hydraulics, Sediment & Hydraulic Structures';
        } else if (lid === 'f8_hydrology' || lid === 'f8_groundwater_iwrm') {
          groupFa = 'گروه پ · هیدرولوژی، آب زیرزمینی و منابع آب';
          groupEn = 'Group C · Hydrology, Groundwater & IWRM';
        } else if (lid === 'f8_water_treat') {
          groupFa = 'گروه ت · مهندسی آبرسانی و تصفیه آب شرب';
          groupEn = 'Group D · Potable Water Supply & Treatment';
        } else if (lid === 'f8_ww_treat') {
          groupFa = 'گروه ث · شبکه و تصفیه فاضلاب و بازچرخانی';
          groupEn = 'Group E · Wastewater Engineering & Reuse';
        } else if (lid === 'f8_env_eco') {
          groupFa = 'گروه ج · محیط‌زیست، کیفیت آب و اکوهیدرولیک';
          groupEn = 'Group F · Environmental Quality & Ecohydraulics';
        } else if (lid === 'f8_software_capstone') {
          groupFa = 'گروه چ · نرم‌افزارهای تخصصی و پروژه جامع';
          groupEn = 'Group G · Water Software Stack & Capstones';
        }
      } else if (facultyId === 'fac11') {
        const matchedPath = FAC11_SUBTOPIC_PATH_MAP[lid] || FAC11_SUBTOPIC_PATH_MAP[sub.id];
        if (matchedPath) {
          groupFa = matchedPath.groupLabelFa;
          groupEn = matchedPath.groupLabelEn;
        }
      }

      nodes.push({
        key: `lesson:${lid}`,
        kind: 'lesson',
        targetId: lid,
        code: lesson.code,
        titleFa: lesson.titleFa,
        titleEn: lesson.titleEn,
        groupFa,
        groupEn,
      });
    }
  }

  if (facultyId === 'fac11') {
    nodes.sort((a, b) => {
      const orderA = FAC11_SUBTOPIC_PATH_MAP[a.targetId]?.order ?? 99;
      const orderB = FAC11_SUBTOPIC_PATH_MAP[b.targetId]?.order ?? 99;
      return orderA - orderB;
    });
  }

  if (facultyId === 'fac01') {
    for (const chId of FAC01_CHAPTER_IDS) {
      const ch = MEC_CHAPTERS.find((c) => c.id === chId);
      if (!ch) continue;
      const faName = FA_CHAPTERS[ch.id] || ch.title;
      nodes.push({
        key: `chapter:${ch.id}`,
        kind: 'chapter',
        targetId: ch.id,
        code: ch.num !== null ? `Ch.${ch.num}` : 'App.',
        titleFa: ch.num !== null ? `فصل ${ch.num}: ${faName}` : faName,
        titleEn: ch.num !== null ? `Chapter ${ch.num}: ${ch.title}` : ch.title,
        groupFa: 'ب · کل مقاومت مصالح (۱۶ فصل و ۱۶۴ ماژول تعاملی)',
        groupEn: 'Part B · Complete Mechanics of Materials (16 Chapters · 164 Modules)',
        moduleCount: ch.movies.length,
      });
    }

    nodes.push(
      {
        key: 'advanced:buckling_columns',
        kind: 'advanced',
        targetId: 'buckling_columns',
        code: 'Adv.01',
        titleFa: 'کمانش ستون‌ها، اویلر و فرمول سکانت',
        titleEn: 'Column Buckling, Euler & Secant Formula',
        groupFa: 'ج · مباحث تکمیلی ستون و شکست',
        groupEn: 'Part C · Advanced Stability & Failure',
      },
      {
        key: 'advanced:failure_theories',
        kind: 'advanced',
        targetId: 'failure_theories',
        code: 'Adv.07',
        titleFa: 'تئوری‌های شکست (فون‌میسز، ترسکا و مور–کولمب)',
        titleEn: 'Failure Theories (Von Mises, Tresca & Mohr)',
        groupFa: 'ج · مباحث تکمیلی ستون و شکست',
        groupEn: 'Part C · Advanced Stability & Failure',
      }
    );
  }

  return nodes;
}

export interface ConcreteTrackProgressMetric {
  track: 'concrete_tech' | 'rc_design';
  lessonIds: string[];
  completedLessonIds: string[];
  completedCount: number;
  totalActiveLessons: number;
  totalPlannedModules: number;
  percentActiveLessons: number;
}

export interface ConcreteDualTrackProgress {
  concreteTech: ConcreteTrackProgressMetric;
  rcDesign: ConcreteTrackProgressMetric;
  overallCompletedCount: number;
  overallActiveLessons: number;
  overallPercentActive: number;
}

/**
 * Computes strictly independent completion percentages for Track A (Concrete Technology)
 * and Track B (RC Analysis & Design) while staying 100% compatible with existing `f5_*` storage.
 */
export function computeConcreteDualTrackProgress(
  completedIds: string[],
  allLessons: Record<string, StandardUniversityLesson>
): ConcreteDualTrackProgress {
  const faculty = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac05');
  const completedSet = new Set(completedIds);

  const techLessonIds: string[] = [];
  const rcLessonIds: string[] = [];
  const assigned = new Set<string>();

  if (faculty) {
    // First pass: direct primary lessons (sub.lessonId absent or equals sub.id)
    for (const sub of faculty.subtopics) {
      const lid = sub.lessonId || sub.id;
      if (!sub.hasLesson || !allLessons[lid]) continue;
      if (sub.lessonId && sub.lessonId !== sub.id) continue;
      if (assigned.has(lid)) continue;
      assigned.add(lid);
      if (sub.track === 'concrete_tech') techLessonIds.push(lid);
      else rcLessonIds.push(lid);
    }
    // Second pass: any lesson only referenced via alias
    for (const sub of faculty.subtopics) {
      const lid = sub.lessonId || sub.id;
      if (!sub.hasLesson || !allLessons[lid] || assigned.has(lid)) continue;
      assigned.add(lid);
      if (sub.track === 'concrete_tech') techLessonIds.push(lid);
      else rcLessonIds.push(lid);
    }
  }

  const buildMetric = (
    track: 'concrete_tech' | 'rc_design',
    ids: string[],
    plannedCount: number
  ): ConcreteTrackProgressMetric => {
    const done = ids.filter((id) => completedSet.has(id));
    const total = ids.length;
    return {
      track,
      lessonIds: ids,
      completedLessonIds: done,
      completedCount: done.length,
      totalActiveLessons: total,
      totalPlannedModules: plannedCount,
      percentActiveLessons: total > 0 ? Math.round((done.length / total) * 100) : 0,
    };
  };

  const concreteTech = buildMetric('concrete_tech', techLessonIds, 24);
  const rcDesign = buildMetric('rc_design', rcLessonIds, 21);
  const overallCompletedCount = concreteTech.completedCount + rcDesign.completedCount;
  const overallActiveLessons = concreteTech.totalActiveLessons + rcDesign.totalActiveLessons;

  return {
    concreteTech,
    rcDesign,
    overallCompletedCount,
    overallActiveLessons,
    overallPercentActive:
      overallActiveLessons > 0
        ? Math.round((overallCompletedCount / overallActiveLessons) * 100)
        : 0,
  };
}

export interface ChopraCourseProgressMetric {
  partId: 'part1_sdof' | 'part2_mdof' | 'part3_buildings' | 'appendices';
  completedCount: number;
  totalCount: number;
  percent: number;
}

export interface ChopraCourseProgressSummary {
  parts: ChopraCourseProgressMetric[];
  completedTotal: number;
  totalCanonicalNodes: number;
  overallPercent: number;
}

/**
 * Computes live progress across the 26 canonical Chopra nodes inside fac07
 * reading directly from the unified `daneshkade_completed_lessons_v1` storage.
 */
export function computeChopraCourseProgress(completedIds: string[]): ChopraCourseProgressSummary {
  const completedSet = new Set(completedIds);
  const faculty = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac07');
  const partMap: { id: ChopraCourseProgressMetric['partId']; track: string }[] = [
    { id: 'part1_sdof', track: 'chopra_part1' },
    { id: 'part2_mdof', track: 'chopra_part2' },
    { id: 'part3_buildings', track: 'chopra_part3' },
    { id: 'appendices', track: 'chopra_appendices' },
  ];

  const parts: ChopraCourseProgressMetric[] = partMap.map(({ id, track }) => {
    const ids = (faculty?.subtopics || [])
      .filter((s) => s.track === track && s.hasLesson)
      .map((s) => s.lessonId || s.id);
    const done = ids.filter((lid) => completedSet.has(lid)).length;
    return {
      partId: id,
      completedCount: done,
      totalCount: ids.length,
      percent: ids.length > 0 ? Math.round((done / ids.length) * 100) : 0,
    };
  });

  const completedTotal = parts.reduce((acc, p) => acc + p.completedCount, 0);
  const totalCanonicalNodes = parts.reduce((acc, p) => acc + p.totalCount, 0);

  return {
    parts,
    completedTotal,
    totalCanonicalNodes,
    overallPercent:
      totalCanonicalNodes > 0 ? Math.round((completedTotal / totalCanonicalNodes) * 100) : 0,
  };
}

export function getFacultyChapterIds(facultyId: string): string[] {
  if (facultyId === 'fac01') return FAC01_CHAPTER_IDS;
  return [];
}

export function getOwnerFacultyForChapter(_chapterId: string): 'fac01' {
  return 'fac01';
}
