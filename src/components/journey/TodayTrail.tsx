import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Flag, LockKeyhole, Map, RotateCcw, Star, Trophy } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { buildChapterNodes, type NodeMetadata, type StageMetadata } from '../../lib/journey/journey_plan';
import type { Progress } from '../../lib/journey/progress';
import { BilingualSubtitle } from '../lesson/BilingualSubtitle';
import './today-trail.css';

type TrailProps = {
  p: Progress;
  now: Date;
  lang: LangMode;
  chapter: StageMetadata;
  onPath: () => void;
  onLaunchNode: (node: NodeMetadata) => void;
};

const icons = { current: Star, available: Star, done: Check, locked: LockKeyhole, review: RotateCcw };

export function TodayTrail({ p, now, lang, chapter, onPath, onLaunchNode }: TrailProps) {
  const fa = lang !== 'en';
  const i = fa ? 0 : 1;
  const n = (value: number) => value.toLocaleString(fa ? 'fa-IR' : 'en');
  const Go = fa ? ChevronLeft : ChevronRight;
  const { stageIndex, stage, completedCount, totalCount, built } = chapter;
  const nodes = useMemo(() => buildChapterNodes(p, stageIndex, now), [p, stageIndex, now]);
  const [picked, pick] = useState('');
  const selected = nodes.find(node => node.id === picked);
  const rail = useRef<HTMLDivElement>(null);
  const details = useId();
  const currentId = nodes.find(node => node.status === 'current')?.id;
  const detailRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (picked) detailRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [picked]);

  // Center the next step inside long chapters without scrolling the whole page.
  useLayoutEffect(() => {
    const track = rail.current;
    const current = track?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!track || !current) return;
    track.scrollLeft += current.getBoundingClientRect().left - track.getBoundingClientRect().left
      + (current.offsetWidth - track.clientWidth) / 2;
  }, [currentId, fa]);

  return (
    <section className="jy-panel jt-map" data-testid="today-trail">
      <div className="jy-between jt-head">
        <div>
          <div className="jt-caption">
            <Map size={17} aria-hidden="true" />
            {fa ? 'فصل ' : 'Chapter '}{n(stageIndex + 1)}
            <span>{fa ? `${n(completedCount)} از ${n(totalCount)} گام` : `${n(completedCount)} of ${n(totalCount)} steps`}</span>
          </div>
          <h2>{stage.title[i]}</h2>
          <BilingualSubtitle langMode={lang} fa={stage.title[0]} en={stage.title[1]} as="div" className="jt-subtitle text-sm" />
        </div>
        <button type="button" className="jt-link" onClick={onPath} data-testid="today-open-map">
          {fa ? 'نقشهٔ کامل' : 'Full map'}<Go size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="jt-rail" ref={rail}>
        <div className="jt-land" style={{ minWidth: (totalCount + 1) * 72 }}>
          {nodes.map((node, idx) => {
            const Icon = icons[node.status];
            const active = selected === node;
            const label = fa ? 'گام ' + n(idx + 1) : 'Step ' + n(idx + 1);
            return (
              <div className="jt-stop" key={node.id} data-status={node.status}>
                <svg className="jt-road" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 47 C42 47 58 1 100 1" />
                  <path d="M0 47 C42 47 58 1 100 1" />
                </svg>
                <button type="button" aria-expanded={active} aria-controls={details}
                  aria-current={node.status === 'current' ? 'step' : undefined}
                  aria-label={[label, node.title[i], node.statusLabel[i]].join(' · ')}
                  onClick={() => pick(active ? '' : node.id)}>
                  <span className="jt-medal"><Icon aria-hidden="true" strokeWidth={2.8} /></span>
                  <span>{label}</span>
                </button>
              </div>
            );
          })}
          <div className="jt-stop" data-status={built ? 'done' : 'finish'}>
            <div className="jt-prize">
              <span className="jt-medal"><Trophy aria-hidden="true" /></span>
              <span>{built ? (fa ? 'تکمیل شد' : 'Complete') : (fa ? 'پایان فصل' : 'Finish')}</span>
            </div>
          </div>
        </div>
      </div>
      <div id={details} aria-live="polite">
        {selected && <div className="jt-detail" ref={detailRef}>
          <div>
            <strong>{selected.title[i]}</strong>
            <BilingualSubtitle langMode={lang} fa={selected.title[0]} en={selected.title[1]} as="div" className="jt-subtitle text-sm" />
            <span>{selected.clickable
              ? selected.statusLabel[i] + ' · ' + n(selected.questionCount) + (fa ? ' پرسش' : ' questions')
              : fa ? `اول گام ${n(selected.indexInStage)} را کامل کن.` : `Complete step ${n(selected.indexInStage)} first.`}
            </span>
          </div>
          {selected.clickable && <button type="button" onClick={() => onLaunchNode(selected)}>
            <Flag size={16} aria-hidden="true" />
            {selected.status === 'review' || selected.status === 'done'
              ? (fa ? 'مرور' : 'Review') : (fa ? 'شروع' : 'Start')}
          </button>}
        </div>}
      </div>
    </section>
  );
}
