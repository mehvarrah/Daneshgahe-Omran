import type { LangMode } from '../../../contracts/app';

export interface NativeModulePlayerProps {
  chapterTitleFa: string;
  chapterTitleEn: string;
  modKey: string;
  titleFa: string;
  titleEn: string;
  commentFa: string;
  commentEn: string;
  categoryFa: string;
  categoryEn: string;
  langMode: LangMode;
  onLangModeChange: (m: LangMode) => void;
  isCompleted: boolean;
  onToggleCompleted: () => void;
  onMarkCompleted: () => void;
  isSaved: boolean;
  onToggleSaved: () => void;
  onBackToChapter: () => void;
  onOpenChapters: () => void;
  onSelectAdjacentModule?: (delta: -1 | 1) => void;
  hasPrevModule?: boolean;
  hasNextModule?: boolean;
  initialScene?: number;
  initialPracticeTab?: PracticeSubTab;
  theme?: 'light' | 'dark';
  facultyTitleFa?: string;
  facultyTitleEn?: string;
  onOpenFaculty?: () => void;
  moduleIndex?: number;
  totalModulesInChapter?: number;
  onNextChapter?: () => void;
  nextChapterLabel?: string;
}

export type PracticeSubTab = 'tryone' | 'checkpoint' | 'game';
