import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, ChevronLeft, ChevronRight, Lightbulb, PanelsTopLeft } from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import { TRUSS_UNITS, type TrussUnit } from '../../../data/faculties/fac01/truss_reading';
import { BilingualSubtitle } from '../../lesson/BilingualSubtitle';
import { LessonEquation } from '../../lesson/LessonEquation';
import { RichMathText } from '../../lesson/TextbookMath';
import { useAcademicReader } from '../../reader/AcademicReaderContext';
import { axlePosition, TrussFigure } from './TrussFigure';
import TrussStudio, { type StudioStart } from './TrussStudio';
import './course.css';

const demonstrations: Partial<Record<TrussUnit['id'], StudioStart>> = {
  reactions: { mode: 'joints', step: 0 },
  pin: { mode: 'joints', step: 1 },
  transfer: { mode: 'joints', step: 3 },
  section: { mode: 'sections', step: 2 },
  graphic: { mode: 'cremona', step: 1 },
  moving: { mode: 'truck', step: 0 },
};

function focusBlock(block: HTMLElement | null) {
  block?.focus({ preventScroll: true });
  block?.scrollIntoView({ block: 'start', behavior: 'instant' });
}

export default function TrussCourse({ lang, onPractice }: { lang: LangMode; onPractice: () => void }) {
  const fa = lang !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const local = fa ? 0 : 1;
  const num = new Intl.NumberFormat(fa ? 'fa-IR' : 'en').format;
  const { isReaderActive } = useAcademicReader();
  const [chapter, setChapter] = useState(0);
  const [all, setAll] = useState(false);
  const [figures, setFigures] = useState<Record<string, number>>({});
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [demo, setDemo] = useState<{ start?: StudioStart; key: number }>({ key: 0 });
  const lesson = useRef<HTMLDivElement>(null);
  const lab = useRef<HTMLDivElement>(null);
  const continuous = all || isReaderActive;
  const Next = fa ? ChevronLeft : ChevronRight;
  const Back = fa ? ChevronRight : ChevronLeft;
  const move = (index: number) => {
    setChapter(index);
    focusBlock(lesson.current);
  };
  const solved = TRUSS_UNITS.filter(u => answers[u.id] === u.correct).length;
  const last = chapter === TRUSS_UNITS.length - 1;
  return <>
    <div className="tr-reading" dir={fa ? 'rtl' : 'ltr'} ref={lesson} tabIndex={-1}>
      {!isReaderActive && <div className="tr-tools">
        <label>
          {!all && <select aria-label={t('بخش درس خرپا', 'Truss lesson section')} value={chapter}
            onChange={event => setChapter(+event.target.value)}>
            {TRUSS_UNITS.map((part, i) => <option key={part.id} value={i}>
              {num(i + 1)} · {part.topic[local]}
            </option>)}
          </select>}
        </label>
        <button type="button" aria-pressed={all} onClick={() => setAll(!all)}>
          {all ? t('گام‌به‌گام', 'Step by step') : t('متن کامل', 'Full text')}
        </button>
        <button type="button" className="tr-open" onClick={() => focusBlock(lab.current)}>
          <ArrowDown size={16} aria-hidden/>{t('استودیو', 'Studio')}
        </button>
      </div>}
      {!continuous && <div className="tr-index">
        <div aria-hidden>{TRUSS_UNITS.map((part, i) => <span key={part.id}
          className={chapter === i ? 'current' : answers[part.id] === part.correct ? 'solved' : undefined}/>)}</div>
        <span>{t('بخش', 'Part')} {num(chapter + 1)} {t('از', 'of')} {num(TRUSS_UNITS.length)}</span>
      </div>}
      {TRUSS_UNITS.map((unit, i) => {
        if (!continuous && chapter !== i) return null;
        const chosen = answers[unit.id];
        const correct = chosen === unit.correct;
        const figure = figures[unit.id] ?? 0;
        const example = demonstrations[unit.id];
        return <article key={unit.id} data-truss-unit={unit.id}>
          <div className="tr-lead">
            <div>
              <h2>{continuous && num(i + 1) + '. '}{unit.title[local]}</h2>
              <BilingualSubtitle langMode={lang} fa={unit.title[0]} en={unit.title[1]} as="div" className="ce-secondary" />
              <p><RichMathText text={unit.lead[local]} /></p>
            </div>
            <TrussFigure unit={unit} t={t} state={figure}
              onChange={value => setFigures(prev => ({ ...prev, [unit.id]: value }))}/>
          </div>
          <div className="tr-explain">
            {unit.steps.map(({ text, math }, j) => <div key={j}>
              <p><RichMathText text={text[local]} /></p>
              {math && <LessonEquation expr={math} fa={fa}/>}
            </div>)}
          </div>
          <section aria-labelledby={'tr-q-' + unit.id} className="tr-check">
            <strong><Lightbulb size={18} aria-hidden/>{t('خودت امتحان کن', 'Check your reasoning')}</strong>
            <p id={'tr-q-' + unit.id}><RichMathText text={unit.question[local]}/></p>
            <div className="tr-choices">
              {unit.choices.map(({ label }, k) => <button key={k} type="button" aria-pressed={chosen === k}
                onClick={() => setAnswers(prev => ({ ...prev, [unit.id]: k }))}>
                <RichMathText text={label[local]}/>
              </button>)}
            </div>
            <div role="status">{chosen !== undefined && <div className="tr-feedback" data-correct={correct}>
              <b>{correct ? t('درست است. ', 'Correct. ') : t('دوباره بررسی کن. ', 'Try again. ')}</b>
              <RichMathText text={unit.choices[chosen].why[local]}/>
            </div>}</div>
          </section>
          {example && !isReaderActive && <button className="tr-link" type="button" onClick={() => {
            const start = example.mode === 'truck' ? { ...example, position: axlePosition(figure) } : example;
            setDemo(prev => ({ start, key: prev.key + 1 }));
            focusBlock(lab.current);
          }}><PanelsTopLeft size={18} aria-hidden/>{t('بارگذاری همین مثال در استودیو', 'Load this example in the studio')}</button>}
        </article>;
      })}
      {!isReaderActive && <div className="tr-footer">
        {!all && <button type="button" disabled={!chapter} onClick={() => move(chapter - 1)}>
          <Back size={18} aria-hidden/>{t('قبلی', 'Back')}
        </button>}
        <span><CheckCircle2 size={16} aria-hidden/>{num(solved)} {t('پاسخ درست', 'correct')}</span>
        <button type="button" className="tr-next" onClick={all || last ? onPractice : () => move(chapter + 1)}>
          {all || last ? t('حل تمرین', 'Practice') : TRUSS_UNITS[chapter + 1].topic[local]}<Next size={18} aria-hidden/>
        </button>
      </div>}
    </div>
    <div className="tr-lab" ref={lab} tabIndex={-1}>
      {!isReaderActive && <button type="button" className="tr-link" onClick={() => focusBlock(lesson.current)}>
        <ArrowUp size={16} aria-hidden/>{t('برگشت به درس', 'Back to lesson')}
      </button>}
      <TrussStudio key={demo.key} lang={lang} start={demo.start}/>
    </div>
  </>;
}
