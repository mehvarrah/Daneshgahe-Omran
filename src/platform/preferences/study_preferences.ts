import { getSafe, setSafe } from '../storage/safe_storage';

export type StudyPlaybackRate = 0.75 | 1 | 1.25 | 1.5;
export type DailyReviewTarget = 5 | 10 | 20 | 30;
export type DeskSurfacePreference = 'theme' | 'sepia';
export type SiteFontPreference = 'vazirmatn' | 'mahin' | 'iransansx';

export interface StudyDeskPreferences {
  defaultPlaybackRate: StudyPlaybackRate;
  dailyReviewTarget: DailyReviewTarget;
  autoJumpReadingPart: boolean;
  autoCuePodcast: boolean;
  deskSurface: DeskSurfacePreference;
  siteFont: SiteFontPreference;
}

export const STUDY_PREFS_STORAGE_KEY = 'omran_study_prefs_v1';

export const DEFAULT_STUDY_PREFERENCES: StudyDeskPreferences = {
  defaultPlaybackRate: 1,
  dailyReviewTarget: 10,
  autoJumpReadingPart: true,
  autoCuePodcast: true,
  deskSurface: 'theme',
  siteFont: 'vazirmatn',
};

const ALLOWED_RATES: readonly StudyPlaybackRate[] = [0.75, 1, 1.25, 1.5];
const ALLOWED_TARGETS: readonly DailyReviewTarget[] = [5, 10, 20, 30];

export function normalizeStudyPreferences(raw: unknown): StudyDeskPreferences {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_STUDY_PREFERENCES };
  }
  const obj = raw as Partial<Record<keyof StudyDeskPreferences, unknown>>;

  const rate = ALLOWED_RATES.includes(obj.defaultPlaybackRate as StudyPlaybackRate)
    ? (obj.defaultPlaybackRate as StudyPlaybackRate)
    : DEFAULT_STUDY_PREFERENCES.defaultPlaybackRate;

  const target = ALLOWED_TARGETS.includes(obj.dailyReviewTarget as DailyReviewTarget)
    ? (obj.dailyReviewTarget as DailyReviewTarget)
    : DEFAULT_STUDY_PREFERENCES.dailyReviewTarget;

  const deskSurface: DeskSurfacePreference =
    obj.deskSurface === 'sepia' ? 'sepia' : 'theme';

  const siteFont: SiteFontPreference =
    obj.siteFont === 'iransansx' || obj.siteFont === 'mahin'
      ? obj.siteFont
      : 'vazirmatn';

  return {
    defaultPlaybackRate: rate,
    dailyReviewTarget: target,
    autoJumpReadingPart:
      typeof obj.autoJumpReadingPart === 'boolean'
        ? obj.autoJumpReadingPart
        : DEFAULT_STUDY_PREFERENCES.autoJumpReadingPart,
    autoCuePodcast:
      typeof obj.autoCuePodcast === 'boolean'
        ? obj.autoCuePodcast
        : DEFAULT_STUDY_PREFERENCES.autoCuePodcast,
    deskSurface,
    siteFont,
  };
}

export function applySiteFontPreference(font: SiteFontPreference): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (font === 'iransansx' || font === 'mahin') {
    root.dataset.siteFont = font;
  } else {
    delete root.dataset.siteFont;
  }
}

export function readStudyPreferences(): StudyDeskPreferences {
  const raw = getSafe(STUDY_PREFS_STORAGE_KEY);
  if (!raw) return { ...DEFAULT_STUDY_PREFERENCES };
  try {
    return normalizeStudyPreferences(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_STUDY_PREFERENCES };
  }
}

export function writeStudyPreferences(
  patch: Partial<StudyDeskPreferences>
): StudyDeskPreferences {
  const next = normalizeStudyPreferences({
    ...readStudyPreferences(),
    ...patch,
  });
  setSafe(STUDY_PREFS_STORAGE_KEY, JSON.stringify(next));
  applySiteFontPreference(next.siteFont);
  return next;
}

/**
 * Formats seconds as clean mm:ss (or h:mm:ss) using Latin digits for tabular clarity.
 */
export function formatMediaTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

export interface StudyFlashcardDescriptor {
  deckId: string;
  cardId: string;
  facultyId: string;
  contentId: string;
  sectionKey: string;
  promptFa: string;
  promptEn: string;
  answerFa: string;
  answerEn: string;
}

/**
 * Lightweight, zero-dependency Chopra Chapter 8 core flashcards for Today's Review
 * so /dashboard never pulls full faculty catalogs or Three.js.
 */
export const CHOPRA_CH08_FLASHCARDS: readonly StudyFlashcardDescriptor[] = [
  {
    deckId: 'chopra_ch08',
    cardId: 'ch08_c1',
    facultyId: 'fac07',
    contentId: 'f7_ch08',
    sectionKey: '§8.1',
    promptFa: 'در سیستم یک‌درجهٔ تعمیم‌یافته، فرض پایهٔ تغییرشکل u(x,t) چیست؟',
    promptEn: 'What is the core displacement assumption u(x,t) in a generalized SDOF system?',
    answerFa: 'u(x,t) = ψ(x)·z(t)؛ تابع شکل فرضی ψ(x) در طول زمان ثابت است و تنها مختصات تعمیم‌یافته z(t) تغییر می‌کند.',
    answerEn: 'u(x,t) = ψ(x)·z(t); the assumed shape ψ(x) stays fixed while only generalized coordinate z(t) varies with time.',
  },
  {
    deckId: 'chopra_ch08',
    cardId: 'ch08_c2',
    facultyId: 'fac07',
    contentId: 'f7_ch08',
    sectionKey: '§8.3',
    promptFa: 'چرا یک خط مستقیم مایل برای تابع شکل دودکش طره‌ای نامعتبر است؟',
    promptEn: 'Why is a tilted straight line invalid as a shape function for a cantilever chimney?',
    answerFa: 'در پایهٔ گیردار، علاوه بر جابه‌جایی، شیب نیز باید صفر باشد؛ همچنین انحنای خط مستقیم صفر است و سختی خمشی صفر می‌دهد.',
    answerEn: 'At a fixed base both displacement and slope must vanish; a straight line also has zero curvature, yielding spurious zero flexural stiffness.',
  },
  {
    deckId: 'chopra_ch08',
    cardId: 'ch08_c3',
    facultyId: 'fac07',
    contentId: 'f7_ch08',
    sectionKey: '§8.3.4–8.3.6',
    promptFa: 'تفاوت وزن‌دهی تابع شکل ψ(x) در جرم تعمیم‌یافته و نیروی زلزله چیست؟',
    promptEn: 'How does ψ(x) weight generalized mass versus earthquake excitation force?',
    answerFa: 'در جرم تعمیم‌یافته m̃ مربع تابع شکل (ψ²) می‌آید، اما در ضریب تحریک زلزله L̃ تابع شکل با توان یک (ψ) ظاهر می‌شود.',
    answerEn: 'Generalized mass m̃ integrates ψ², whereas earthquake excitation L̃ integrates ψ to the first power.',
  },
  {
    deckId: 'chopra_ch08',
    cardId: 'ch08_c4',
    facultyId: 'fac07',
    contentId: 'f7_ch08',
    sectionKey: '§8.5–8.6',
    promptFa: 'خواص کلیدی بسامد به دست آمده از روش ریلی (Rayleigh) چیست؟',
    promptEn: 'What is the key upper-bound property of Rayleigh’s frequency estimate?',
    answerFa: 'بسامد ریلی ω_R همواره کران بالای بسامد طبیعی واقعی اول است (ω_R ≥ ω₁) و هرچه شکل فرضی به مود اول نزدیک‌تر باشد، خطا کمتر است.',
    answerEn: 'Rayleigh’s frequency ω_R is always an upper bound to the true fundamental frequency (ω_R ≥ ω₁); closer shapes yield lower, more accurate estimates.',
  },
];

export interface StudyQuestionDescriptor {
  examId: string;
  questionId: string;
  facultyId: string;
  contentId: string;
  sectionKey: string;
  labelFa: string;
  labelEn: string;
}

export const CHOPRA_CH08_CHECKPOINT_QUESTIONS: readonly StudyQuestionDescriptor[] = [
  {
    examId: 'chopra_ch08_checkpoint',
    questionId: 'ch08_q1',
    facultyId: 'fac07',
    contentId: 'f7_ch08',
    sectionKey: '§8.1',
    labelFa: 'پرسش ۱ فصل ۸: اثر مقیاس‌گذاری تابع شکل ψ(x) بر دورهٔ تناوب',
    labelEn: 'Ch. 8 Q1: Effect of scaling shape function ψ(x) on natural period',
  },
  {
    examId: 'chopra_ch08_checkpoint',
    questionId: 'ch08_q2',
    facultyId: 'fac07',
    contentId: 'f7_ch08',
    sectionKey: '§8.5',
    labelFa: 'پرسش ۲ فصل ۸: مقایسهٔ بسامد روش ریلی با بسامد واقعی مود اول',
    labelEn: 'Ch. 8 Q2: Comparing Rayleigh’s frequency with true fundamental frequency',
  },
  {
    examId: 'chopra_ch08_checkpoint',
    questionId: 'ch08_q3',
    facultyId: 'fac07',
    contentId: 'f7_ch08',
    sectionKey: '§8.6',
    labelFa: 'پرسش ۳ فصل ۸: انتخاب تابع شکل سازگار با شرایط مرزی پایهٔ گیردار',
    labelEn: 'Ch. 8 Q3: Choosing a kinematically admissible shape at a clamped base',
  },
];

export function findFlashcardDescriptor(
  deckId: string,
  cardId: string
): StudyFlashcardDescriptor | null {
  return (
    CHOPRA_CH08_FLASHCARDS.find((c) => c.deckId === deckId && c.cardId === cardId) ?? null
  );
}

export function findExamQuestionDescriptor(
  examId: string,
  questionId: string
): StudyQuestionDescriptor | null {
  return (
    CHOPRA_CH08_CHECKPOINT_QUESTIONS.find(
      (q) => q.examId === examId && q.questionId === questionId
    ) ?? null
  );
}

export function formatExamTitle(examId: string, isFa: boolean): string {
  if (examId === 'chopra_ch08_checkpoint') {
    return isFa ? 'خودآزمایی فصل ۸ چوپرا (سیستم‌های یک‌درجه تعمیم‌یافته)' : 'Chopra Ch. 8 Checkpoint (Generalized SDOF)';
  }
  const chMatch = examId.match(/chopra[_-]?ch0?([1-9]|1[0-9]|2[0-3])/i);
  if (chMatch) {
    const n = Number.parseInt(chMatch[1], 10);
    return isFa
      ? `آزمون فصل ${n.toLocaleString('fa-IR')} چوپرا`
      : `Chopra Ch. ${n} Quiz`;
  }
  return examId;
}
