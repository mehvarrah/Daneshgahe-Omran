/**
 * Advanced Mechanics of Materials topic guide contracts.
 * Breaks the circular type import between advanced_topics_data and advanced_topics_extra.
 */

export interface AdvancedParameterDef {
  symbol: string;
  nameFa: string;
  nameEn: string;
  unit: string;
  meaningFa: string;
  meaningEn: string;
}

export interface AdvancedLessonSection {
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
  formula?: string;
}

export interface AdvancedWorkedExample {
  titleFa: string;
  titleEn: string;
  problemFa: string;
  problemEn: string;
  steps: { labelFa: string; labelEn: string; latex: string }[];
  conclusionFa: string;
  conclusionEn: string;
}

export interface AdvancedTopicRichGuide {
  parameters: AdvancedParameterDef[];
  lessonSections: AdvancedLessonSection[];
  solvingStepsFa: string[];
  solvingStepsEn: string[];
  workedExample: AdvancedWorkedExample;
  pitfallsFa: string[];
  pitfallsEn: string[];
  applicationsFa: string[];
  applicationsEn: string[];
}
