import React, { useState } from 'react';
import { ChopraChapterAudioPlayer } from '../chopra/ChopraCh01AudioPlayer';
import { FAC01_INTRO_PODCASTS } from '../../lib/mechanics/fac01_podcasts';
import { facultyIntroPodcasts } from '../../lib/podcasts/faculty_podcasts';
import { formatAudioTime, type ChopraAudioEpisode } from '../../lib/chopra/chopra_ch01_audio';
import { toPersianDigits } from '../../lib/chopra/chopra_chapter_cards';

export interface FacultyIntroPodcastProps {
  facultyId: string;
  isDark?: boolean;
  isFa: boolean;
}

function shortEpisodeLabel(episode: ChopraAudioEpisode, isFa: boolean, index: number): string {
  if (episode.id === 'fac01-statics-intro-ep01') return isFa ? 'استاتیک' : 'Statics';
  if (episode.id === 'fac01-strength-intro-ep01') return isFa ? 'مقاومت مصالح' : 'Strength';
  return isFa ? `اپیزود ${toPersianDigits(index + 1)}` : `Episode ${index + 1}`;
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
  const [activeIndex, setActiveIndex] = useState(0);
  const episodes: readonly ChopraAudioEpisode[] =
    facultyId === 'fac01' ? FAC01_INTRO_PODCASTS : facultyIntroPodcasts(facultyId);
  if (episodes.length === 0) return null;
  const safeIndex = activeIndex < episodes.length ? activeIndex : 0;

  return (
    <section
      data-testid={`faculty-intro-podcast-${facultyId}`}
      aria-label={isFa ? 'پادکست مقدمهٔ دانشکده' : 'Faculty intro podcast'}
      className={episodes.length > 1 ? 'space-y-2.5 lg:space-y-0' : undefined}
    >
      {episodes.length > 1 && (
        <div
          role="tablist"
          aria-label={isFa ? 'انتخاب پادکست مقدمه' : 'Choose intro podcast'}
          className="lg:hidden grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#102b42]/[0.06] dark:bg-white/[0.08] border border-[#102b42]/[0.08] dark:border-white/[0.12]"
        >
          {episodes.map((episode, idx) => {
            const active = idx === safeIndex;
            const timeText = formatAudioTime(episode.defaultDurationSec);
            return (
              <button
                key={episode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[44px] rounded-xl px-2.5 py-1.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#13293d] text-[#0056b8] dark:text-[#8dcaff] shadow-sm'
                    : 'text-[#476177] dark:text-[#b4ccdf] hover:text-[#102b42] dark:hover:text-white'
                }`}
              >
                <span className="whitespace-nowrap">{shortEpisodeLabel(episode, isFa, idx)}</span>
                <bdi dir="ltr" className="hidden min-[360px]:inline font-mono-tabular font-semibold opacity-80 shrink-0">
                  {isFa ? toPersianDigits(timeText) : timeText}
                </bdi>
              </button>
            );
          })}
        </div>
      )}
      <div className={episodes.length > 1 ? 'grid gap-3 lg:grid-cols-2 lg:gap-6' : undefined}>
        {episodes.map((episode, idx) => (
          <div
            key={episode.id}
            className={episodes.length > 1 && idx !== safeIndex ? 'hidden lg:block' : undefined}
          >
            <ChopraChapterAudioPlayer
              episode={episode}
              isDark={isDark}
              isFa={isFa}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
