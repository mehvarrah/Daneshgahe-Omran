import { StudyHeading } from './StudyControls';
import { Play, Target, Timer, Zap, SlidersHorizontal } from 'lucide-react';
import type { QuizMode, SubjectId } from '../../contracts/konkoor_reverse';
import { SUBJECTS } from '../../data/konkoor_reverse/exam_meta';
import { QUESTION_BANK } from '../../data/konkoor_reverse/question_bank';
import { toPersianDigits as digits } from '../../lib/konkoor_reverse/scoring';

const years = Array.from(new Set(QUESTION_BANK.map(q => q.year))).sort((a,b) => b-a);
export const modes = {
  adaptive: { icon: Target, name: 'رفع ضعف', limit: 8, note: 'اولویت با اشتباه‌ها و مباحثی است که کمتر تمرین کرده‌ای.' },
  sprint: { icon: Zap, name: 'دور سریع', limit: 8, note: 'سؤال‌های کوتاه‌تر را زودتر می‌بینی.' },
  simulator: { icon: Timer, name: 'زمان‌دار', limit: 10, note: '۲ دقیقه برای هر سؤال، با نمرهٔ منفی و تصحیح در پایان.' },
  custom: { icon: SlidersHorizontal, name: 'انتخابی', limit: 15, note: 'درس و سال الگو را برای تمرین انتخاب کن.' },
};

interface Props {
  mode: QuizMode;
  change: (mode: QuizMode) => void;
  subject: SubjectId | 'all';
  changeSubject: (s: SubjectId | 'all') => void;
  year: number | 'all';
  changeYear: (y: number | 'all') => void;
  count: number;
  start: () => void;
  savedCount: number;
  saved: boolean;
  toggleSaved: () => void;
}
export function QuizSetup({mode,change,subject,changeSubject,year,changeYear,count,start,savedCount,saved,toggleSaved}: Props) {
  return <section className="kr-setup">
    <StudyHeading icon={Target} title="آزمون هوشمند"
      note="شیوهٔ تمرین، درس و سال را انتخاب کن.">
      <strong>{digits(count)} سؤال</strong>
    </StudyHeading>
    <div className="kr-modes">
      {(Object.keys(modes) as QuizMode[]).map(id => {
        const {icon: Icon, name} = modes[id];
        return <button key={id} type="button" aria-pressed={mode === id} data-testid={'reverse-mode-'+id} onClick={() => change(id)}>
          <Icon size={23}/>{name}
        </button>;
      })}
    </div>
    <p className="kr-mode-note" aria-live="polite">{modes[mode].note}</p>
    <div className="kr-selects">
      <label>درس
        <select id="quiz-subject-select" value={subject} onChange={e => changeSubject(e.target.value as SubjectId | 'all')}>
          <option value="all">همهٔ درس‌ها</option>
          {SUBJECTS.map(s => <option key={s.id} value={s.id}>{s.shortName}</option>)}
        </select>
      </label>
      <label>سال الگو
        <select id="quiz-year-select" value={year} onChange={e => changeYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}>
          <option value="all">همهٔ سال‌ها</option>
          {years.map(y => <option key={y} value={y}>{digits(y)}</option>)}
        </select>
      </label>
    </div>
    {(saved || savedCount > 0) && <label className="kr-only-saved">
      <input type="checkbox" checked={saved} onChange={toggleSaved}/>فقط نشان‌شده‌ها ({digits(savedCount)})
    </label>}
    <button className="kr-start" type="button" disabled={!count} data-testid="reverse-quiz-start" onClick={start}>
      <Play size={16} fill="currentColor"/>شروع آزمون · {digits(count)} سؤال
    </button>
    <p role="status">{count ? 'این سؤال‌ها تمرینی‌اند. متن اصلی دفترچه‌ها در بانک سؤال است.' : 'سؤالی پیدا نشد. درس یا سال دیگری را انتخاب کن.'}</p>
  </section>;
}
