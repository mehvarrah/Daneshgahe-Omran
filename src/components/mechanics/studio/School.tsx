import { useState, type ReactNode } from 'react';
import { ArrowUpRight, BookOpen, CheckCircle2, ChevronDown, PlayCircle } from 'lucide-react';
import { FAC01_STATICS_TRACK, FAC01_MOM_TRACK } from '../../../data/faculties/fac01/fac01_core_curriculum';
import type { LangMode } from '../../../contracts/app';
import { computeTrussForces } from '../../../lib/mechanics/statics_diagram_math';
import { TrussStage } from './TrussStage';
import { RichMathText } from '../../lesson/TextbookMath';
import './school.css';

export type MechanicsModules = (chapter: string) => { key: string; title: string; play: () => void }[];
type Props = {
  lang: LangMode;
  modules?: MechanicsModules;
  finished: string[];
  studied: string[];
  openLesson: (id: string) => void;
  openChapter: (id: string) => void;
  studyAction: ReactNode;
};
const chapters = FAC01_MOM_TRACK.filter((c) => c.chapterId);
const lessons = FAC01_STATICS_TRACK.filter((c) => c.subtopicId && c.hasFullLesson);
export default function School({
  lang,
  modules,
  openLesson,
  openChapter,
  studied,
  finished,
  studyAction,
}: Props) {
  const fa = lang !== 'en',
    num = (n: number) => n.toLocaleString(fa ? 'fa-IR' : 'en');
  const [id, choose] = useState('ch01');
  const [mom, set] = useState(true);
  const [more, reveal] = useState(false);
  const [height, change] = useState(3);
  const current = modules?.(id) ?? [];
  const items = mom
    ? current
    : lessons.map((c) => ({
        key: c.subtopicId!,
        title: fa ? c.titleFa : c.titleEn,
        play: () => openLesson(c.subtopicId!),
      }));
  const t = (a: string, b: string) => (fa ? a : b);
  return (
    <div className="me-school">
      <div className="me-feature">
        <div className="me-hub">
          <h1>{t('استاتیک و مقاومت مصالح', 'Statics & Mechanics of Materials')}</h1>
          {lang === 'bi' && <small dir="ltr">Statics & Mechanics of Materials</small>}
          <TrussStage res={computeTrussForces(24, 8, height)} fa={fa} interactive />
          <label className="me-height">
            <span>{t('ارتفاع خرپا را تغییر بده', 'Change the truss height')}</span>
            <bdi dir="ltr">{height.toFixed(1)} m</bdi>
            <input
              type="range"
              dir="ltr"
              min="1.8"
              max="4.8"
              step=".1"
              value={height}
              onChange={(e) => change(e.target.valueAsNumber)}
            />
          </label>
          <button className="me-why" onClick={() => openLesson('f1_trusses')}>
            <BookOpen size={16} />
            {t('چرا نیروی عضو CD صفر است؟', 'Why does CD carry no force?')}
            <ArrowUpRight size={17} />
          </button>
        </div>
        <div className="me-directory">
          <div className="me-switch">
            {[false, true].map((m) => (
              <button
                key={String(m)}
                aria-pressed={m === mom}
                onClick={() => {
                  set(m);
                  reveal(false);
                }}
              >
                {m ? t('مقاومت مصالح', 'Mechanics') : t('استاتیک', 'Statics')}
              </button>
            ))}
          </div>
          {mom && (
            <label className="me-picker">
              <select
                value={id}
                aria-label={t('فصل مقاومت مصالح', 'Mechanics chapter')}
                onChange={(e) => {
                  choose(e.target.value);
                  reveal(false);
                }}
              >
                {chapters.map((c) => (
                  <option value={c.chapterId} key={c.chapterId}>
                    {fa ? c.titleFa : c.titleEn}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
          )}
          <div className="me-list">
            {items.slice(0, more ? undefined : 3).map((item) => (
              <button key={item.key} onClick={item.play}>
                {(mom ? finished : studied).includes(item.key) ? (
                  <CheckCircle2 size={20} />
                ) : mom ? (
                  <PlayCircle size={20} />
                ) : (
                  <BookOpen size={18} />
                )}
                <span>
                  <RichMathText text={item.title} />
                </span>
              </button>
            ))}
          </div>
          <div className="me-listfoot">
            {items.length > 3 && (
              <button aria-expanded={more} onClick={() => reveal(!more)}>
                {more
                  ? t('بستن فهرست', 'Collapse')
                  : t('نمایش همهٔ ' + num(items.length) + ' درس', 'All ' + items.length + ' lessons')}
                <ChevronDown size={16} />
              </button>
            )}
            {mom && (
              <button onClick={() => openChapter(id)}>
                {t('صفحهٔ فصل', 'Open chapter')}
                <ArrowUpRight size={16} />
              </button>
            )}
          </div>
          {studyAction}
        </div>
      </div>
    </div>
  );
}
