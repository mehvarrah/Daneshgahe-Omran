type Pair = [fa: string, en: string];

export interface ReadingUnit<SectionId extends string = string> {
  id: SectionId;
  topic: Pair;
  title: Pair;
  lead: Pair;
  steps: { text: Pair; math?: string }[];
  question: Pair;
  choices: { label: Pair; why: Pair }[];
  correct: number;
}

export function readingText(units: ReadingUnit[], lang: 0 | 1) {
  return units.map(unit =>
    [unit.title[lang], unit.lead[lang], ...unit.steps.map(step => step.text[lang])].join(' ')
  );
}
