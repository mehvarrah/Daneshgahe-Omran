import React from 'react';
import { Check, X } from 'lucide-react';
import { ARSHAD_1264_SUBJECTS, type ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import type { PracticeCard, PracticeSourceFilter } from '../../lib/journey/practice_studio';
import { RADAR_ARCHIVE_YEARS } from '../../lib/journey/practice_radar';
import { RichMathText } from '../lesson/TextbookMath';
import { NativeEnglishExamCard } from './NativeEnglishExamCard';
import { NativeTechnicalExamCard } from './NativeTechnicalExamCard';

export interface PracticeFilterProps {
  fa: boolean;
  source: PracticeSourceFilter;
  subject: ArshadSubjectId | 'all';
  onChangeSource: (source: PracticeSourceFilter) => void;
  onChangeSubject: (subject: ArshadSubjectId | 'all') => void;
}

export function PracticeSources({fa, source, onChangeSource}: Pick<PracticeFilterProps, 'fa' | 'source' | 'onChangeSource'>) {
  const first = toLocaleDigits(RADAR_ARCHIVE_YEARS[0], fa);
  const last = toLocaleDigits(RADAR_ARCHIVE_YEARS[RADAR_ARCHIVE_YEARS.length - 1], fa);
  return <div className="qs-sources" role="group" aria-label={fa ? 'منبع کارت‌ها' : 'Card source'}>
    {([
      ['all', fa ? 'همه' : 'All'],
      ['university', fa ? 'دانشگاهی' : 'University'],
      ['archive', fa ? `آرشیو ${first} تا ${last}` : `Archive ${first}–${last}`],
    ] as const).map(([id, label]) => (
      <button key={id} type="button" data-testid={`qp-source-${id}`} aria-pressed={source === id}
        onClick={() => onChangeSource(id)}>{label}</button>
    ))}
  </div>;
}

export function PracticeSubject({fa, subject, onChangeSubject}: Pick<PracticeFilterProps, 'fa' | 'subject' | 'onChangeSubject'>) {
  return <label className="qs-field">{fa ? 'درس' : 'Subject'}
    <select value={subject} onChange={e => onChangeSubject(e.target.value as PracticeFilterProps['subject'])}>
      <option value="all">{fa ? 'همهٔ درس‌ها' : 'All subjects'}</option>
      {ARSHAD_1264_SUBJECTS.map(s => <option key={s.id} value={s.id}>{fa ? s.shortFa : s.shortEn}</option>)}
    </select>
  </label>;
}

export function PracticePrompt({card, fa}: {card: PracticeCard; fa: boolean}) {
  const {arshadQuestion: q, arshadPdfUrl: pdfUrl} = card;
  if (q && pdfUrl) {
    return q.english ? <NativeEnglishExamCard q={q} pdfUrl={pdfUrl} fa={fa} defaultOpenPassage={false}/>
      : <NativeTechnicalExamCard q={q} pdfUrl={pdfUrl} fa={fa}/>;
  }
  return <div className="qs-prompt">
    <h2>{fa ? card.titleFa : card.titleEn}</h2>
    <div dir={card.id.startsWith('uni_vocab_') || !fa ? 'ltr' : 'rtl'}>
      <RichMathText text={fa ? card.promptFa : card.promptEn}/>
    </div>
  </div>;
}

export function PracticeChoices({card, fa, selected, reveal, onSelect, prefix}: {
  card: PracticeCard; fa: boolean; selected?: number | null; reveal: boolean;
  onSelect?: (index: number) => void; prefix?: 'qp' | 'sr';
}) {
  const english = card.arshadQuestion?.english || card.id.startsWith('uni_vocab_');
  return <div className="qs-options" dir={english || !fa ? 'ltr' : 'rtl'}>
    {(fa ? card.optionsFa : card.optionsEn)?.map((text, idx) => {
      const picked = idx === selected;
      const mark = reveal ? idx === card.correctIndex ? 'hit' : picked ? 'miss' : 'muted' : picked ? 'picked' : '';
      return <button key={idx} type="button" className="qs-option" data-mark={mark}
        aria-pressed={picked} disabled={reveal} onClick={() => onSelect?.(idx)}
        data-testid={prefix && `${prefix}-option-${idx}`}>
        <b>{toLocaleDigits(idx+1, fa && !english)}</b>
        <span><RichMathText text={text} disableInteractive/></span>
        {mark === 'hit' && <Check size={19} aria-label={fa ? 'پاسخ درست' : 'Correct answer'}/>}
        {mark === 'miss' && <X size={19} aria-label={fa ? 'پاسخ نادرست' : 'Incorrect answer'}/>}
      </button>;
    })}
  </div>;
}

export function ScoreDial({value, label, fa}: {value: number | null; label: string; fa: boolean}) {
  return <div className="qs-dial">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="52" stroke="#ffffff30"/>
      <circle cx="60" cy="60" r="52" pathLength="100" stroke={value && value < 0 ? '#ffc493' : '#74f6d5'}
        strokeDasharray={`${Math.abs(value ?? 0)} 100`} strokeLinecap="round" transform="rotate(-90 60 60)"/>
    </svg>
    <strong dir="ltr">{value === null ? '—' : toLocaleDigits(value, fa) + (fa ? '٪' : '%')}</strong>
    <span>{label}</span>
  </div>;
}

export function choiceKey(key: string) {
  return '1234۱۲۳۴١٢٣٤'.indexOf(key) % 4;
}

export interface ReviewEntry {
  card: PracticeCard;
  status: 'correct' | 'wrong' | 'blank' | 'skipped' | 'known';
  selectedIndex?: number | null;
  numericInput?: string;
  riskyFlag?: boolean;
  elapsedSeconds: number;
}

export function PracticeReview({fa, items}: {fa: boolean; items: readonly ReviewEntry[]}) {
  const [filter, setFilter] = React.useState<'all' | 'missed' | 'flagged'>('all');
  const label = fa ? {correct:'درست', wrong:'غلط', blank:'سفید', skipped:'فردا', known:'بلدم'}
    : {correct:'Correct',wrong:'Missed',blank:'Blank',skipped:'Tomorrow',known:'Known'};
  const n = (value: number) => toLocaleDigits(value, fa);
  const tabs = [
    {id:'all', title:fa ? 'همه' : 'All', test: () => true},
    {id:'missed', title:fa ? 'نیاز به مرور' : 'Review', test:(item: ReviewEntry) =>
      ['wrong','blank','skipped'].includes(item.status) || (item.status === 'correct' && item.elapsedSeconds > item.card.slowThresholdSec)},
    {id:'flagged', title:fa ? 'شک‌دار' : 'Flagged', test:(item: ReviewEntry) => item.riskyFlag},
  ] as const;
  const tab = tabs.find(item => item.id === filter)!;
  return <section className="qs-box qs-stack">
    <div className="qs-line"><h2>{fa ? 'مرور پاسخ‌ها' : 'Review answers'}</h2>
      <div className="qs-segment">
        {tabs.filter(item => items.some(item.test)).map(item =>
          <button key={item.id} type="button" aria-pressed={item.id === filter} onClick={() => setFilter(item.id)}>{item.title}</button>)}
      </div>
    </div>
    <div className="qs-review">
      {items.map((item, idx) => {
        if (!tab.test(item)) return null;
        const {card, status} = item;
        return <details key={card.id} name="practice-review">
          <summary>
            <b>{n(idx+1)}</b><span>{item.riskyFlag && '⚑ '}{fa ? card.titleFa : card.titleEn}</span>
            <small>{n(item.elapsedSeconds)} {fa ? 'ث' : 's'}</small><strong data-result={status}>{label[status]}</strong>
          </summary>
          <div className="qs-stack">
            <PracticePrompt card={card} fa={fa}/>
            {card.kind === 'mcq' ? <PracticeChoices card={card} selected={item.selectedIndex} reveal fa={fa}/> :
              <div className="qs-line">
                {item.numericInput && <span>{fa ? 'پاسخ تو' : 'Yours'} <bdi dir="ltr">{item.numericInput}</bdi></span>}
                <strong>{fa ? 'پاسخ درست' : 'Correct'} <bdi dir="ltr">{n(card.numericAnswer ?? 0)}</bdi></strong>
              </div>}
            <div className="qs-solution"><RichMathText text={fa ? card.solutionFa : card.solutionEn}/></div>
            <a className="qs-btn" href={card.lessonUrl}>{fa ? card.lessonLabelFa : card.lessonLabelEn}</a>
          </div>
        </details>;
      })}
    </div>
  </section>;
}
