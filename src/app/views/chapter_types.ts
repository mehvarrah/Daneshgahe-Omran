import type { MouseEvent } from 'react';
import type { Chapter, LangMode, Movie } from '../../contracts/app';
import type { UniversityFaculty } from '../../data/university_faculties';
import type { FacultyCurriculumNode } from '../../lib/learning/study_progress';

export interface ChapterStudioViewProps {
  chapters: Chapter[];
  currentChapter: Chapter;
  prevChapter: Chapter | null;
  nextChapter: Chapter | null;
  ownerFaculty: UniversityFaculty;
  ownerFacultyNodes: FacultyCurriculumNode[];
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  isRtl: boolean;
  completedIds: string[];
  completedLessonIds: string[];
  completedSet: Set<string>;
  savedSet: Set<string>;
  chapterModuleKeysMap: Record<string, string[]>;
  getChapterProgress: (ch: Chapter) => { done: number; total: number };
  onOpenHome: () => void;
  onOpenIntro: () => void;
  onOpenChapter: (chId: string) => void;
  onOpenFaculties: (facId: string | null, lessonId?: string | null) => void;
  onOpenAdvancedTo: (topicId: string) => void;
  onOpenMoviePlayer: (
    chId: string,
    movie: Movie,
    idx?: number,
    initialScene?: number,
    initialPracticeTab?: 'tryone' | 'checkpoint' | 'game',
  ) => void;
  onToggleCompleted: (key: string, e?: MouseEvent) => void;
  onToggleSaved: (key: string, e?: MouseEvent) => void;
}
