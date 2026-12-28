import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Languages,
  Layers,
} from 'lucide-react';
import type { NativeModulePlayerProps } from './player_types';

export function Header({
  player: v,
  mode,
  change,
}: {
  player: NativeModulePlayerProps;
  mode: number;
  change: (n: number) => void;
}) {
  const fa = v.langMode !== 'en',
    Back = fa ? ArrowRight : ArrowLeft;
  const tabs = fa ? ['انیمیشن', 'مثال', 'تمرین', 'مبانی'] : ['Animate', 'Example', 'Practice', 'Theory'];
  return (
    <header className="me-bar">
      <div className="me-nav">
        <button className="me-back" onClick={v.onBackToChapter}>
          <Back size={18} />
          <span>{fa ? v.chapterTitleFa : v.chapterTitleEn}</span>
        </button>
        <button onClick={v.onOpenChapters} aria-label={fa ? 'فهرست فصول' : 'Chapters'}>
          <Layers size={18} />
        </button>
        {v.onOpenFaculty && (
          <button className="me-faculty" onClick={v.onOpenFaculty}>
            {fa ? 'دانشکده' : 'Faculty'}
          </button>
        )}
        {v.onSelectAdjacentModule && (
          <div className="me-adjacent">
            {([-1, 1] as const).map((n) => (
              <button
                key={n}
                aria-label={
                  n === 1 ? (fa ? 'ماژول بعدی' : 'Next module') : fa ? 'ماژول قبلی' : 'Previous module'
                }
                disabled={n === 1 ? !v.hasNextModule : !v.hasPrevModule}
                onClick={() => v.onSelectAdjacentModule?.(n)}
              >
                {(n === 1) === fa ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
              </button>
            ))}
          </div>
        )}
        <label>
          <Languages size={18} />
          <select
            aria-label={fa ? 'زبان' : 'Language'}
            value={v.langMode}
            onChange={(e) => v.onLangModeChange(e.target.value as typeof v.langMode)}
          >
            <option value="fa">فارسی</option>
            <option value="bi">دوزبانه</option>
            <option value="en">English</option>
          </select>
        </label>
        <button
          aria-pressed={v.isSaved}
          aria-label={fa ? 'نشان‌گذاری' : 'Bookmark'}
          onClick={v.onToggleSaved}
        >
          <Bookmark size={18} fill={v.isSaved ? 'currentColor' : 'none'} />
        </button>
        <button
          aria-pressed={v.isCompleted}
          aria-label={v.isCompleted ? (fa ? 'تکمیل شد' : 'Completed') : fa ? 'تکمیل ماژول' : 'Mark done'}
          onClick={v.onToggleCompleted}
        >
          {v.isCompleted ? <CheckCircle2 size={20} /> : <Circle size={19} />}
        </button>
      </div>
      <nav className="me-tabs">
        {tabs.map((tab, i) => (
          <button key={i} aria-pressed={mode === i} onClick={() => change(i)}>
            {tab}
          </button>
        ))}
      </nav>
    </header>
  );
}
