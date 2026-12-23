import type { ArshadChoice, ArshadExamYear, ArshadSubjectId } from './arshad_1264_exams';
import type { StandardUniversityLesson } from './university_lessons_types';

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
}

export interface CompactArshadFlags {
  readonly en?: boolean;
  /** Vertical slice [topRatio, bottomRatio] (0..1) of pdfPage containing the question's diagram/figure */
  readonly fig?: readonly [number, number];
  readonly passage?: string;
  readonly added?: boolean;
  readonly ch?: string;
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
