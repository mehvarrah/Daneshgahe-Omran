import { useState } from 'react';
import type { LangMode } from '../../../contracts/app';
import { Advanced3DViewer } from '../../../components/animations/Advanced3DViewer';

const cases = {
  buckling: {
    fa: 'کمانش ستون',
    en: 'Column buckling',
    param: 'eccRatio',
    min: 0,
    max: 1,
    start: 0.3,
    label: ['خروج از مرکز نسبی', 'Normalized eccentricity'],
  },
  fracture: {
    fa: 'بازشدگی ترک',
    en: 'Mode I fracture',
    param: 'crackRatio',
    min: 0.15,
    max: 1.5,
    start: 0.5,
    label: ['نسبت شدت تنش به چقرمگی شکست', 'Stress intensity / fracture toughness'],
  },
  ltb: {
    fa: 'کمانش جانبی–پیچشی',
    en: 'Lateral-torsional buckling',
    param: 'ltbSlenderness',
    min: 0.35,
    max: 1.5,
    start: 1,
    label: ['نسبت طول مهارنشده به طول حدی', 'Unbraced / limiting length'],
  },
} as const;
type Mode = keyof typeof cases;

export default function Stability({ lang, theme }: { lang: LangMode; theme: 'dark' | 'light' }) {
  const [mode, setMode] = useState<Mode>('buckling');
  const [value, setValue] = useState<number>(cases.buckling.start);
  const locale = lang === 'en' ? 'en' : 'fa';
  const study = cases[mode];
  return (
    <>
      <select
        aria-label={locale === 'fa' ? 'نوع ناپایداری یا شکست' : 'Failure mode'}
        value={mode}
        onChange={(event) => {
          const next = event.target.value as Mode;
          setMode(next);
          setValue(cases[next].start);
        }}
      >
        {Object.entries(cases).map(([id, title]) => (
          <option value={id} key={id}>
            {title[locale]}
          </option>
        ))}
      </select>
      <div className="workshop-stability">
        <Advanced3DViewer
          key={mode}
          mode={mode}
          langMode={lang}
          theme={theme}
          {...{ [study.param]: value }}
        />
        <label>
          {study.label[locale === 'fa' ? 0 : 1]}
          <bdi>{value.toLocaleString(locale, { minimumFractionDigits: 2 })}</bdi>
          <input
            type="range"
            dir="ltr"
            min={study.min}
            max={study.max}
            step="0.05"
            value={value}
            onChange={(event) => setValue(event.target.valueAsNumber)}
          />
        </label>
      </div>
    </>
  );
}
