import React from 'react';
import { ChopraChapterAudioPlayer } from '../chopra/ChopraCh01AudioPlayer';
import { facultyPodcastForLesson } from '../../lib/podcasts/faculty_podcasts';

export interface FacultyLessonPodcastPlayerProps {
  lessonId: string;
  isDark?: boolean;
  isFa: boolean;
}

/** Faculty NotebookLM podcasts, using the same player as Chopra. */
export const FacultyLessonPodcastPlayer: React.FC<FacultyLessonPodcastPlayerProps> = ({
  lessonId,
  isDark,
  isFa,
}) => {
  const episode = facultyPodcastForLesson(lessonId);
  if (!episode) return null;
  return <ChopraChapterAudioPlayer episode={episode} isDark={isDark} isFa={isFa} />;
};
