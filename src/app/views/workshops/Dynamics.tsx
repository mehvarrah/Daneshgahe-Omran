import { useState } from 'react';
import type { LangMode } from '../../../contracts/app';
import { ChopraMultimediaStudio } from '../../../components/chopra/ChopraMultimediaStudio';
import { CHOPRA_MULTIMEDIA_CATALOG } from '../../../data/faculties/fac07/chopra_multimedia_catalog';

export default function Dynamics({ lang }: { lang: LangMode }) {
  const [chapter, setChapter] = useState('f7_ch01');
  const fa = lang !== 'en';
  return (
    <>
      <select
        aria-label={fa ? 'فصل چوپرا' : 'Chopra chapter'}
        value={chapter}
        onChange={(event) => setChapter(event.target.value)}
      >
        {Object.values(CHOPRA_MULTIMEDIA_CATALOG).map((c) => (
          <option key={c.lessonId} value={c.lessonId}>
            {fa ? c.chapterBadgeFa + ' · ' + c.labTitleFa : c.chapterBadgeEn + ' · ' + c.labTitleEn}
          </option>
        ))}
      </select>
      <ChopraMultimediaStudio key={chapter} lessonId={chapter} langMode={lang} />
    </>
  );
}
