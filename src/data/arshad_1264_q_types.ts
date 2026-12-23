import type { ArshadChoice, ArshadExamYear, ArshadSubjectId } from './arshad_1264_exams';
import type { StandardUniversityLesson } from './university_lessons_types';

export interface ArshadExtractedQuestion {
  readonly id: string;
  readonly missionId: string;
  readonly year: ArshadExamYear['year'];
  readonly bookletCode: string;
  readonly questionNumber: number;
  readonly subjectId: ArshadSubjectId;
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
  readonly questionIds: readonly [string, string];
}
