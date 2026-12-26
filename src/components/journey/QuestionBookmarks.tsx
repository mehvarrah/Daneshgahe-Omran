import { useState } from 'react';
import { Bookmark, BookmarkCheck, Trash2 } from 'lucide-react';
import { missionTitle, type Item } from '../../lib/journey/missions';
import { toggleBookmark } from '../../lib/journey/study_records';
import type { Progress } from '../../lib/journey/progress';

export type BookmarkProps = { p: Progress; commit: (progress: Progress) => void; fa: boolean };

function toggle({ p, commit }: BookmarkProps, item: Item) {
  commit({ ...p, study: { ...p.study, bookmarks: toggleBookmark(p.study?.bookmarks, item) } });
}

export function SaveQuestion(props: BookmarkProps & { item: Item; session?: boolean }) {
  const { p, item, fa } = props;
  const saved = !!p.study?.bookmarks?.find(m => m.id === item.id && m.slot === item.slot)?.saved;
  const Icon = saved ? BookmarkCheck : Bookmark;
  const label = fa ? 'نشان‌گذاری سؤال' : 'Bookmark question';
  return <button className="qp-icon" type="button" aria-label={label} title={label} aria-pressed={saved}
    data-testid={props.session ? 'session-bookmark-btn' : 'save-question'} onClick={() => toggle(props, item)}><Icon size={21}/></button>;
}

export function SavedQuestions(props: BookmarkProps & { open: (items: Item[]) => void }) {
  const { p, fa, open } = props;
  const [limit, setLimit] = useState(5);
  const saved = p.study?.bookmarks?.filter(m => m.saved) ?? [];
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en', { useGrouping: false });
  return <section className="jy-panel" data-testid="saved-questions">
    <h2>{fa ? 'سؤال‌های نشان‌شده' : 'Saved questions'} · {n(saved.length)}</h2>
    {saved.length > 0 && <button className="qp-tool" data-testid="profile-review-bookmarks" onClick={() =>
      open(saved.slice(0, 5).map(({ id, slot }) => ({ id, slot })))}>
      {fa ? 'مرور نشان‌ها' : 'Review saved questions'}
    </button>}
    {!saved.length && <p>{fa ? 'برای مرور بعدی، نشان کنار سؤال را بزن.' : 'Tap the bookmark beside a question to save it for review.'}</p>}
    {saved.slice(0, limit).map(m => {
      const number = m.questionId ? Number(m.questionId.split('_').at(-1)) : m.slot + 1;
      const title = missionTitle(m.id)[fa ? 0 : 1] + (fa ? ' · سؤال ' : ' · Q') + n(number);
      return <div key={m.id + '.' + m.slot} className="qp-row">
        <button type="button" className="jy-row" onClick={() => open([{ id: m.id, slot: m.slot }])}>
          <Bookmark size={18}/><strong>{title}</strong>
        </button>
        <button className="qp-icon" type="button" aria-label={(fa ? 'حذف نشان ' : 'Remove bookmark ') + title}
          onClick={() => toggle(props, m)}><Trash2 size={18}/></button>
      </div>;
    })}
    {saved.length > limit && <button className="qp-tool" onClick={() => setLimit(limit + 10)}>{fa ? 'بیشتر' : 'Show more'}</button>}
  </section>;
}
