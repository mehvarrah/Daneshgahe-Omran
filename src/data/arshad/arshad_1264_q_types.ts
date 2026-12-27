import type { ArshadChoice, ArshadExamYear, ArshadSubjectId } from './arshad_1264_exams';
import type { StandardUniversityLesson } from '../university_lessons_types';

export interface ArshadPassageCrop {
  readonly pdfPage: number;
  readonly band: readonly [number, number];
  readonly pdfPage2?: number;
  readonly band2?: readonly [number, number];
}

export interface ArshadPassage {
  readonly id: string;
  readonly titleEn: string;
  readonly titleFa: string;
  readonly summaryFa: string;
  readonly crop: ArshadPassageCrop;
  /** Optional verbatim English directions shown above the redesigned passage */
  readonly directionsEn?: string;
  /** Optional verbatim English paragraphs; use [[word]] for underlined targets and __(8)__ for numbered cloze blanks */
  readonly bodyEn?: readonly string[];
}

export interface ArshadExtractedQuestion {
  readonly id: string;
  readonly missionId: string;
  readonly year: ArshadExamYear['year'];
  readonly bookletCode: string;
  readonly questionNumber: number;
  readonly subjectId: ArshadSubjectId;
  readonly pdfPage: number;
  readonly figureBand?: readonly [number, number];
  readonly passageId?: string;
  readonly passageTitleFa?: string;
  readonly passageTitleEn?: string;
  readonly passageSummaryFa?: string;
  readonly passageCrop?: ArshadPassageCrop;
  readonly promptFa: string;
  readonly promptEn: string;
  readonly english?: boolean;
  readonly optionsFa: readonly [string, string, string, string];
  readonly optionsEn: readonly [string, string, string, string];
  readonly correctChoice: ArshadChoice;
  readonly solutionFa: string;
  readonly solutionEn: string;
  readonly examTipFa: string;
  readonly examTipEn: string;
  readonly facultyId: string;
  readonly lessonId: string;
  readonly chapterId?: string;
  readonly facultyNameFa: string;
  readonly facultyNameEn: string;
  readonly lessonTitleFa: string;
  readonly lessonTitleEn: string;
  readonly curriculumAdded?: boolean;
  /** Optional redesigned native English passage & stem metadata (piloted on 1405 English Q1–Q25) */
  readonly passageDirectionsEn?: string;
  readonly passageBodyEn?: readonly string[];
  readonly englishPartLabel?: string;
  readonly englishDirectionsEn?: string;
  readonly englishStemEn?: string;
  readonly englishTargetWord?: string;
  readonly englishBlankNumber?: number;
  /** Optional redesigned Persian technical question card metadata (piloted on 1405 Geotech Q56–Q70) */
  readonly nativeCard?: boolean;
  readonly techTopic?: string;
  readonly nativeDiagramId?: string;
  /** Phase 7 honest language & key-alignment metadata (strictly separate from scientific verification) */
  readonly availableLanguages: readonly ('fa' | 'en')[];
  readonly translationStatus: 'bilingual' | 'en_stem_fa_solution' | 'fa_only';
  readonly keyAlignmentStatus: 'matched_final' | 'matched_preliminary' | 'solved_from_booklet';
}

export interface CompactArshadFlags {
  readonly en?: boolean;
  /** Vertical slice [topRatio, bottomRatio] (0..1) of pdfPage containing the question's diagram/figure */
  readonly fig?: readonly [number, number];
  readonly passage?: string;
  readonly added?: boolean;
  readonly ch?: string;
  readonly partLabel?: string;
  readonly directionsEn?: string;
  readonly stemEn?: string;
  readonly targetWord?: string;
  readonly blankNum?: number;
  readonly nativeCard?: boolean;
  readonly techTopic?: string;
  readonly diagramId?: string;
}

export type CompactArshadQ = readonly [
  qNum: number,
  subject: ArshadSubjectId,
  pdfPage: number,
  key: ArshadChoice,
  promptFa: string,
  optionsFa: readonly [string, string, string, string],
  solutionFa: string,
  examTipFa: string,
  lessonId: string,
  flags?: CompactArshadFlags,
];

export interface ArshadYearBankSpec {
  readonly year: ArshadExamYear['year'];
  readonly bookletCode: string;
  readonly passages: Readonly<Record<string, ArshadPassage>>;
  readonly items: readonly CompactArshadQ[];
}

export interface ArshadMissionSpec {
  readonly id: string;
  readonly year: ArshadExamYear['year'];
  readonly bookletCode: string;
  readonly subjectId: ArshadSubjectId;
  readonly title: readonly [string, string];
  readonly facultyId: string;
  readonly lessonId: string;
  readonly chapterId?: string;
  readonly notesFa: readonly string[];
  readonly notesEn: readonly string[];
  readonly hintFa: string;
  readonly hintEn: string;
  readonly worked: NonNullable<StandardUniversityLesson['workedExample']>;
  readonly questionIds: readonly string[];
}
