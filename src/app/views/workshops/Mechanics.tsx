import { useState } from 'react';
import type { LangMode } from '../../../contracts/app';
import {
  Mechanics3DViewer,
  ASSEMBLY_TITLES,
  type Mode3D,
} from '../../../components/mechanics/Mechanics3DViewer';

export default function Mechanics({ lang, theme }: { lang: LangMode; theme: 'dark' | 'light' }) {
  const [mode, setMode] = useState<Mode3D>('truss');
  const locale = lang === 'en' ? 'en' : 'fa';
  return (
    <>
      <select
        aria-label={locale === 'fa' ? 'مدل مکانیکی' : 'Assembly'}
        value={mode}
        onChange={(event) => setMode(event.target.value as Mode3D)}
      >
        {Object.entries(ASSEMBLY_TITLES).map(([id, title]) => (
          <option value={id} key={id}>
            {title[locale]}
          </option>
        ))}
      </select>
      <div className="workshop-assembly">
        <Mechanics3DViewer
          key={mode}
          mode={mode}
          langMode={lang}
          params={{}}
          showModeSwitcher
          isDarkTheme={theme === 'dark'}
        />
      </div>
    </>
  );
}
