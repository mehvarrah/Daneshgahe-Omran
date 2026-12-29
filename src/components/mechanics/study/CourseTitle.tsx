import type { ReactNode } from 'react';
import { BookOpen } from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import './course.css';
import './figures/figures.css';

// Keep the source code available for notes and search, separate from the readable title.
export function moduleHeading(text: string) {
  const match = /^(M\d+\.\d+[a-z]?)\s*[:：–-]\s*(.+)$/i.exec(text.trim());
  return match ? { code: match[1], title: match[2] } : { code: '', title: text };
}

type Props = {
  lang: LangMode;
  code: string;
  subject?: string;
  position?: ReactNode;
  title: ReactNode;
  secondary?: ReactNode;
  children?: ReactNode;
};

export function CourseTitle({ lang, code, subject, position, title, secondary, children }: Props) {
  return (
    <header className="ce-title">
      <div className="ce-meta">
        <BookOpen aria-hidden size={17} strokeWidth={2.2} />
        <span>{subject ?? (lang === 'en' ? 'Mechanics of materials' : 'مقاومت مصالح')}</span>
        {code && <bdi dir="ltr">{code}</bdi>}
        {position && <span className="ce-position">{position}</span>}
      </div>
      <h1>{title}</h1>
      {lang === 'bi' && secondary && (
        <div dir="ltr" lang="en" className="ce-secondary">
          {secondary}
        </div>
      )}
      {children}
    </header>
  );
}
