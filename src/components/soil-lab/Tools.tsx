import { useState } from 'react';
import { ScanEye } from 'lucide-react';
import { grainDrop, sieves } from '../../lib/soil_lab/experiments';
import type { Lesson, Translate } from './lessons';

type Drop = (diameter: number | null, opening: number) => void;

function MeshDetail({ t, drop }: { t: Translate; drop: Drop }) {
  const [grain, setGrain] = useState<number | null>(null);
  const [i, choose] = useState(0);
  const opening = sieves[i].mm;
  const examples = [[3, 6], [1.5, 3], [0.3, 0.6], [0.05, 0.1]];
  return <figure className="sl-mesh lg-card">
    <svg viewBox="0 0 280 98" role="img" aria-label={t('فاصلهٔ آزاد بین دو سیم', 'Clear space between wires')} direction="ltr">
      {[15, 95, 175, 255].map(x => <rect key={x} x={x} width="10" height="98" fill="#c6944f"/>)}
      {[5, 83].map(y => <rect key={y} y={y} width="280" height="10" fill="#ebc584"/>)}
      <rect x="105" y="15" width="70" height="68" fill="#3291ff" opacity=".45"/>
      <path d="M105 36h70m-8 -5 8 5-8 5m-54 -10-8 5 8 5" fill="none" stroke="#f8ffff" strokeWidth="2"/>
      <text x="140" y="63" textAnchor="middle" fill="white" fontSize="13">{sieves[i].mm} mm</text>
    </svg>
    <div className="sl-choice" dir="ltr">{sieves.slice(0, -1).map((s, j) =>
      <button className="lg-btn-clear" key={s.no} aria-pressed={i === j} onClick={() => { choose(j); setGrain(null); drop(null, sieves[j].mm); }}>{s.no}</button>)}</div>
    <figcaption>{t('طرح بزرگ‌نمایی‌شدهٔ چشمه · شمارهٔ الک را تغییر بده.', 'Opening schematic, enlarged. Select a sieve number.')}</figcaption>
    <div className="sl-practice">
      <strong>{t('کدام دانهٔ کروی از چشمه می‌گذرد؟', 'Which round grain fits through?')}</strong>
      <div className="sl-choice" dir="ltr">
        {examples[i].map(d => <button className="lg-btn-clear" key={d} aria-pressed={grain === d} onClick={() => { setGrain(d); drop(d, opening); }}>
          {d} mm
        </button>)}
      </div>
      {grain !== null && <p role="status">{grainDrop(grain, opening, 0).passes
        ? t('قطر دانه از عرض چشمه کمتر است و عبور می‌کند.', 'The grain passes because its diameter is smaller than the opening.')
        : t('قطر دانه از عرض چشمه بیشتر است و روی توری می‌ماند.', 'This grain is wider than the opening and stays on the mesh.')}</p>}
    </div>
  </figure>;
}

export function Tools({ lesson, t, index, select, sieve, drop, back }: {
  lesson: Lesson; t: Translate; index: number | null; select: (i: number) => void; sieve: boolean; drop: Drop; back: () => void;
}) {
  return <div className="sl-stack">
    {index === null ? <p>{t('روی خود ابزار یا شماره‌اش بزن تا از نزدیک ببینی چه کار می‌کند.', 'Tap a tool or its number to inspect it up close.')}</p> : <>
      <h3><ScanEye size={21}/>{lesson.tools[index][0]}</h3>
      <p>{lesson.tools[index][1]}</p>
      {sieve && index === 0 && <MeshDetail t={t} drop={drop}/>}
      <button className="sl-primary uni-btn-primary" onClick={back}>{t('بازگشت به آزمایش', 'Back to experiment')}</button>
    </>}
    <div className="sl-parts">{lesson.tools.map(([name], i) =>
      <button className="lg-btn-clear" key={name} onClick={() => select(i)} aria-pressed={i === index}><b>{i + 1}</b>{name}</button>)}</div>
  </div>;
}

export function Quiz({ lesson, t }: { lesson: Lesson; t: Translate }) {
  const [answer, choose] = useState<number | null>(null);
  const right = answer === lesson.correct;
  return <section className="sl-quiz">
    <h3>{t('خودآزمایی', 'Check your understanding')}</h3>
    <p>{lesson.prompt}</p>
    {lesson.answers.map((x, i) => <button className="lg-btn-clear" key={i} onClick={() => choose(i)} aria-pressed={answer === i}>{x}</button>)}
    {answer !== null && <p role="status"><strong>{right ? t('درست است.', 'Correct.') : t('دوباره امتحان کن.', 'Try again.')}</strong> {lesson.why}</p>}
  </section>;
}
