/**
 * Faculty 13 (ENG-000) shared English & M.Sc. 1264 exam contracts.
 * Zero runtime dependencies — shared cleanly across data banks and exam engines.
 */

export type CefrLevel = 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export const CEFR_ORDER: readonly CefrLevel[] = [
  'Pre-A1',
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
] as const;

export type EnglishTrackId = 'general' | 'esp_civil' | 'msc_1264';

export type EnglishSkillKind =
  | 'reading'
  | 'writing'
  | 'listening'
  | 'speaking'
  | 'grammar'
  | 'vocabulary'
  | 'pronunciation'
  | 'academic'
  | 'esp';

export type CivilDomainId =
  | 'structural'
  | 'geotechnical'
  | 'water_hydraulic'
  | 'transportation'
  | 'construction_mgmt'
  | 'environmental'
  | 'engineering_math';

export type MscExamSectionId =
  | 'general_vocab'
  | 'grammar_structure'
  | 'cloze_passage'
  | 'civil_esp_reading';

export interface MscQuestion {
  id: string;
  section: MscExamSectionId;
  cefrLevel: CefrLevel;
  civilDomain?: CivilDomainId;
  passageId?: string;
  passageTitleEn?: string;
  passageEn?: string;
  promptEn: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationFa: string;
  explanationEn: string;
  sourceBibId: string;
}

export interface MscMockExam {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  recommendedMinutes: number;
  origin: 'original_exam_style';
  questions: MscQuestion[];
}
