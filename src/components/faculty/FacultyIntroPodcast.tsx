import React from 'react';
import { ChopraChapterAudioPlayer } from '../chopra/ChopraCh01AudioPlayer';
import { FAC01_INTRO_PODCASTS } from '../../lib/mechanics/fac01_podcasts';
import { facultyIntroPodcasts } from '../../lib/podcasts/faculty_podcasts';
import type { ChopraAudioEpisode } from '../../lib/chopra/chopra_ch01_audio';

export interface FacultyIntroPodcastProps {
  facultyId: string;
  isDark?: boolean;
  isFa: boolean;
}

/**
 * Faculty intro podcast(s) at the very top of the faculty page, before the
 * lesson list — same beautiful player as the Chopra podcasts.
 */
export const FacultyIntroPodcast: React.FC<FacultyIntroPodcastProps> = ({
  facultyId,
  isDark,
  isFa,
}) => {
  const episodes: readonly ChopraAudioEpisode[] =
    facultyId === 'fac01' ? FAC01_INTRO_PODCASTS : facultyIntroPodcasts(facultyId);
  if (episodes.length === 0) return null;
  return (
    <section
      data-testid={`faculty-intro-podcast-${facultyId}`}
      aria-label={isFa ? 'پادکست مقدمهٔ دانشکده' : 'Faculty intro podcast'}
      className={
        episodes.length > 1
          ? 'grid gap-3 lg:grid-cols-2 lg:gap-6'
          : undefined
      }
    >
      {episodes.map((episode) => (
        <ChopraChapterAudioPlayer
          key={episode.id}
          episode={episode}
          isDark={isDark}
          isFa={isFa}
        />
      ))}
    </section>
  );
};
