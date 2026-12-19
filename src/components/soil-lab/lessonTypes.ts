export interface LabProps {
  uiLang: 'fa' | 'en';
  onOpenLesson: (lesson: string) => void;
}

export type Translate = (fa: string, en: string) => string;
export interface Lesson {
  title: string;
  summary: string;
  ref: string;
  lessonId: string;
  tools: [string, string][];
  options: string[];
  prompt: string;
  answers: string[];
  correct: number;
  why: string;
}
