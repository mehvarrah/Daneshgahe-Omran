import { Gamepad2, Search, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { SUBJECTS } from '../../data/konkoor_reverse/exam_meta';

export function StudyHeading({icon: Icon, title, note, children}: {
  icon: LucideIcon; title: string; note?: string; children?: ReactNode;
}) {
  return <header className="kr-study-heading">
    <div><span><Icon size={24}/></span><h2>{title}</h2></div>
    {note && <p>{note}</p>}
    {children && <div className="kr-heading-actions">{children}</div>}
  </header>;
}

export function GameLink({testId, open}: {testId: string; open?: () => void}) {
  return open && <button className="kr-game-link" type="button" onClick={open} data-testid={testId}>
    <Gamepad2 size={19}/>حفظ با بازی
  </button>;
}

export function StudySearch({value, change, label}: {
  value: string; change: (value: string) => void; label: string;
}) {
  return <label className="kr-search"><Search size={18}/>
    <input type="search" value={value} onChange={e => change(e.target.value)}
      placeholder={label} aria-label={label}/>
  </label>;
}

export const subjectOptions = [
  {id: 'all', label: 'همهٔ درس‌ها'} as const,
  ...SUBJECTS.map(s => ({id: s.id, label: s.shortName})),
];

export function StudyFilter<T extends string>({label, value, options, change}: {
  label: string; value: T; options: {id: T; label: string}[]; change: (value: T) => void;
}) {
  return <div className="kr-filter">
    <select aria-label={label} value={value} onChange={e => change(e.target.value as T)}>
      {options.map(o => <option value={o.id} key={o.id}>{o.label}</option>)}
    </select>
    <div role="group" aria-label={label}>
      {options.map(o => <button key={o.id} type="button" aria-pressed={o.id === value}
        onClick={() => change(o.id)}>{o.label}</button>)}
    </div>
  </div>;
}
