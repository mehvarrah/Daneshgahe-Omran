import React from 'react';
import { ChopraChapterAudioPlayer } from '../chopra/ChopraCh01AudioPlayer';
import { fac01PodcastForLesson } from '../../lib/mechanics/fac01_podcasts';

export interface Fac01LessonPodcastPlayerProps {
  lessonId: string;
  isDark?: boolean;
  isFa: boolean;
}

/** Intro podcasts for fac01 lessons, using the same player as Chopra. */
export const Fac01LessonPodcastPlayer: React.FC<Fac01LessonPodcastPlayerProps> = ({
  lessonId,
  isDark,
  isFa,
}) => {
  const episode = fac01PodcastForLesson(lessonId);
  if (!episode) return null;
  return <ChopraChapterAudioPlayer episode={episode} isDark={isDark} isFa={isFa} />;
};
