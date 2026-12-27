import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { toPersianDigits as digits } from '../../lib/konkoor_reverse/scoring';

type Props<T> = {
  items: T[];
  size: number;
  children: (item: T) => ReactNode;
  grid?: boolean;
  initialPage?: number;
};

export function ResultsPage<T>({ items, size, grid, initialPage, children }: Props<T>) {
  const count = Math.ceil(items.length / size);
  const [index, setIndex] = useState(initialPage ?? 0);
  const page = Math.max(0, Math.min(index, count - 1));
  const top = useRef<HTMLDivElement>(null);
  const scroll = useRef(false);

  useLayoutEffect(() => {
    if (page !== index) setIndex(page);
    if (!scroll.current) return;
    scroll.current = false;
    top.current?.focus({preventScroll: true});
    top.current?.scrollIntoView({block: 'start'});
  }, [page, index]);

  function controls() {
    return count > 1 && <div className="kr-pager">
      <button type="button" disabled={!page} onClick={() => {scroll.current = true; setIndex(page - 1);}}>
        <ChevronRight size={17}/>قبلی
      </button>
      <span>صفحهٔ {digits(page + 1)} از {digits(count)}</span>
      <button type="button" disabled={page === count - 1} onClick={() => {scroll.current = true; setIndex(page + 1);}}>
        بعدی<ChevronLeft size={17}/>
      </button>
    </div>;
  }

  return <div ref={top} tabIndex={-1} className="kr-results">
    {controls()}
    <div key={page} className={grid ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}>
      {items.slice(page * size, (page + 1) * size).map(children)}
    </div>
    {controls()}
  </div>;
}
