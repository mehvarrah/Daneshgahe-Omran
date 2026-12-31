import React, { useMemo, useState } from 'react';
import { BookOpen, Check, ChevronDown, Play, Search } from 'lucide-react';
import { ARSHAD_1264_SUBJECTS } from '../../data/arshad/arshad_1264_exams';
import { toLocaleDigits } from '../../lib/journey/arshad_1264_engine';
import {
  RADAR_ARCHIVE_YEARS, computePatternRadar, pickNextPriorityTopic,
  type PatternTopicRow, type RadarPriorityTier, type RadarSortMode,
} from '../../lib/journey/practice_radar';
import type { PracticeState } from '../../lib/journey/practice_studio';
import { PracticeSources, PracticeSubject, type PracticeFilterProps } from './PracticeParts';

interface PatternRadarPanelProps extends PracticeFilterProps {
  state: PracticeState;
  onPracticeTopic: (topic: PatternTopicRow) => void;
}

function RadarScope() {
  return <svg className="qs-radar" viewBox="-98 -98 196 196" aria-hidden="true">
    <defs>
      <radialGradient id="qs-screen"><stop stopColor="#0d96b1"/><stop offset="1" stopColor="#063958"/></radialGradient>
      <linearGradient id="qs-beam" x2="0" y2="1"><stop stopColor="#69ffe6" stopOpacity="0"/><stop offset="1" stopColor="#69ffe6" stopOpacity=".6"/></linearGradient>
    </defs>
    <circle r="88" fill="url(#qs-screen)" stroke="#59e8e4" strokeWidth="2"/>
    <g fill="none" stroke="#90fbff" strokeOpacity=".47">
      {[22,44,66].map(r => <circle key={r} r={r}/>)}
      <circle r="94" strokeDasharray="1 5" strokeWidth="5"/>
      <path d="M-88 0H88M0-88V88M-62-62L62 62M-62 62L62-62"/>
    </g>
    <g className="qs-sweep"><path d="M0 0V-87A87 87 0 0 1 87 0Z" fill="url(#qs-beam)"/><path d="M0 0H88" stroke="#adfff3" strokeWidth="2"/></g>
    {[[0,0],[32,-41],[-54,-19],[-21,44],[60,26],[4,-72]].map(([x,y],i) =>
      <g key={i} transform={`translate(${x} ${y})`} fill={i === 1 ? '#ffda83' : '#89fff0'}>
        <circle r={i === 1 ? 14 : 9} opacity=".22"/><circle r={i === 1 ? 6 : 4}/>
      </g>)}
  </svg>;
}

const clean = (s: string) => s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c]/g,'');

export function PatternRadarPanel(props: PatternRadarPanelProps) {
  const {fa, state, source, subject, onPracticeTopic} = props;
  const t = (a: string,b: string) => fa ? a : b;
  const n = (v: number) => toLocaleDigits(v,fa);
  const [sortBy, setSort] = useState<RadarSortMode>('frequency');
  const [tierFilter, setTier] = useState<RadarPriorityTier | 'all'>('all');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(12);
  const {summary, rows} = useMemo(() => computePatternRadar(state, {source, subjectId:subject, sortBy, tierFilter}),
    [state, source, subject, sortBy, tierFilter]);
  const matches = rows.filter(row => clean(row.titleFa + row.titleEn).includes(clean(query)));
  const next = pickNextPriorityTopic(matches);
  const tiers = { high:t('اولویت بالا','High'), medium:t('اولویت متوسط','Medium'), low:t('اولویت پایین','Low') };
  const highPct = summary.highPriorityCards ? Math.round(100 * summary.highPriorityMastered / summary.highPriorityCards) : 0;
  const title = (row: PatternTopicRow) => t(row.titleFa, row.titleEn);

  return <div className="qs-stack" data-testid="pattern-radar-panel">
    <section className="quick-panel">
      <div className="qs-scope">
        <RadarScope/>
        <h1>{t('رادار مباحث','Topic radar')}</h1>
        <span>{t('پیشنهاد تمرین','Recommended topic')}</span>
        <strong dir="auto">{next ? title(next) : t('مبحثی پیدا نشد','No matching topic')}</strong>
        <button type="button" className="qs-white" disabled={!next} onClick={() => next && onPracticeTopic(next)} data-testid="radar-start-priority">
          <Play size={16} fill="currentColor"/>{t('تمرین پیشنهادی','Start practice')}
        </button>
      </div>
      <dl className="quick-stats">
        <div><dt>{t('اولویت بالا','High priority')}</dt><dd><strong>{n(summary.highPriorityCount)}</strong> {t('از','of')} {n(summary.totalTopics)}</dd></div>
        <div><dt>{t('سهم از کارت‌ها','Pool share')}</dt><dd><strong>{n(summary.highPriorityShare)}%</strong> {n(summary.highPriorityCards)} {t('کارت','cards')}</dd></div>
        <div><dt>{t('تسلط اولویت بالا','Priority mastery')}</dt><dd><strong>{n(highPct)}%</strong> {n(summary.highPriorityMastered)} {t('کارت','cards')}</dd></div>
        <div><dt>{t('مباحث کامل','Completed')}</dt><dd><strong>{n(summary.completedTopics)}</strong> {n(summary.highPriorityCompletedTopics)} {t('اولویت بالا','high priority')}</dd></div>
      </dl>
    </section>
    <section className="qs-box qs-stack">
      <div className="qs-line"><h2>{t('جست‌وجوی مبحث','Find a topic')}</h2><span role="status">{n(matches.length)} {t('مبحث','topics')}</span></div>
      <PracticeSources {...props}/>
      <div className="qs-filters">
        <label className="qs-query"><Search size={18}/><input type="search" aria-label={t('نام مبحث','Topic name')}
          placeholder={t('نام مبحث…','Topic name…')} value={query} onChange={e => setQuery(e.target.value)}/></label>
        <PracticeSubject {...props}/>
        <label className="qs-field">{t('چیدمان','Sort')}
          <select value={sortBy} onChange={e => setSort(e.target.value as RadarSortMode)}>
            <option value="frequency">{t('پرتکرار','Frequency')}</option>
            <option value="weakest">{t('نقاط ضعف','Weakest')}</option>
            <option value="progress">{t('تسلط کمتر','Mastery')}</option>
          </select>
        </label>
      </div>
      <div className="qs-segment" role="group" aria-label={t('اولویت','Priority')}>
        {(['all','high','medium','low'] as const).map((id,i) =>
          <button type="button" key={id} aria-pressed={tierFilter === id} onClick={() => setTier(id)}>
            {[t('همه','All'),t('بالا','High'),t('متوسط','Medium'),t('پایین','Low')][i]}
          </button>)}
      </div>
    </section>
    <div className="qs-topics">
      {matches.slice(0,limit).map(row => {
        const meta = ARSHAD_1264_SUBJECTS.find(s => s.id === row.subjectId)!;
        return <article key={row.key} className="qs-box qs-topic" data-testid={`radar-row-${row.key}`}>
          <div className="qs-line">
            <span>{t(meta.shortFa, meta.shortEn)} · {n(row.total)} {t('کارت','cards')}</span>
            <span className="qs-badge" data-tier={row.priorityTier}>{row.completed && <Check size={15}/>}{tiers[row.priorityTier]}</span>
          </div>
          <h3 dir="auto">{title(row)}</h3>
          {row.source === 'archive' ? <>
            <div className="qs-line"><span>{t('تکرار در آزمون‌ها','Years present')}</span>
              <strong>{n(row.yearCount)} {t('از','of')} {n(RADAR_ARCHIVE_YEARS.length)}</strong></div>
            <div className="qs-years" dir="ltr">
              {RADAR_ARCHIVE_YEARS.map(y => <span key={y} data-on={row.yearsPresent.includes(y)} title={n(y)}
                aria-label={n(y) + (row.yearsPresent.includes(y) ? ' ✓' : ' —')}>{toLocaleDigits(String(y).slice(-2),fa)}</span>)}
            </div>
          </> : <span>{t('دانشگاهی','University')} · {n(row.seen)} {t('دیده‌شده','seen')}</span>}
          <div className="qs-line"><span>{t('تسلط','Mastery')} {n(row.masteryPercent)}%</span>
            <span>{row.mistakes + row.slow > 0 ? t(`${n(row.mistakes+row.slow)} برای مرور`,`${row.mistakes+row.slow} for review`) : t(`سهم ${n(row.sharePercent)}٪`,`${row.sharePercent}% of pool`)}</span>
          </div>
          <div className="qs-track"><i style={{width:row.masteryPercent+'%'}}/></div>
          <div className="qs-actions"><button type="button" className="qs-primary" onClick={() => onPracticeTopic(row)}><Play size={16}/>{t('تمرین','Practice')}</button>
            <a className="qs-btn" href={row.lessonUrl} title={t(row.lessonLabelFa,row.lessonLabelEn)}><BookOpen size={16}/>{t('درس','Lesson')}</a></div>
        </article>;
      })}
    </div>
    {!matches.length && <button className="qs-btn" type="button" onClick={() => {
      setQuery(''); setTier('all'); props.onChangeSource('all'); props.onChangeSubject('all');
    }}>{t('پاک کردن فیلترها','Clear filters')}</button>}
    {limit < matches.length && <button type="button" className="qs-btn" onClick={() => setLimit(limit+12)}>
      {t('مباحث بیشتر','More topics')} ({n(matches.length-limit)})<ChevronDown size={16}/></button>}
  </div>;
}
