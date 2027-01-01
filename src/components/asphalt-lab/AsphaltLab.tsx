import { CircleCheck, Droplets, Gauge, NotebookPen, Pause, Play, RotateCcw, Scale, SkipForward, ThermometerSun } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { advance, complete, duration, freshRun, stations, validRun, type Station } from '../../lib/asphalt_lab/experiments';
import { LabWorkspace } from '../soil-lab/LabWorkspace';
import { useLab, type Lab, type LabSetup } from '../soil-lab/useLab';
import type { Translate } from '../soil-lab/lessonTypes';
import { Quiz } from '../soil-lab/Tools';
import { models } from './testRigs';
import { testLessons, titlesEn, type TestLesson } from './testLessons';
import { LoadPlot, TestMeter, TestNotebook } from './TestReadings';

const setup: LabSetup<Station> = {
  kind: 'asphalt', key: 'omran.asphalt-lab.v1', stations, sections: [stations],
  models, advance, duration, freshRun, validRun,
};
const icons = [Gauge, Scale, Droplets, ThermometerSun];

function Procedure({ lab, lesson, t }: { lab: Lab<Station>; lesson: TestLesson; t: Translate }) {
  const { busy, motion, p, toggle, update, show } = lab;
  const id = lab.id!, run = lab.run!;
  const done = complete(id, run);
  const [action, detail] = lesson.steps[run.step] ?? [];
  const count = lesson.steps.length;
  const loading = id === 'marshall' && run.step === 2;
  return <div className="sl-stack">
    {done ? <h3 className="sl-success" role="status"><CircleCheck size={21}/>{t('آزمایش کامل شد', 'Experiment complete')}</h3>
      : <div className="sl-progress">
        <div>
          <strong>{t('مرحلهٔ ', 'Step ')}{run.step + 1}{t(' از ', ' of ')}{count}</strong>
          <bdi>{lesson.options[run.option]}</bdi>
        </div>
        <div dir="ltr">{lesson.steps.map((step, i) =>
          <span key={step[0]} className={i < run.step ? 'passed' : i === run.step ? 'here' : ''} />)}</div>
      </div>}
    {(run.step === 0 || done) && <>
      {done && <p>{t('نمونهٔ دیگری را برای مقایسه انتخاب کن.', 'Select another specimen to compare results.')}</p>}
      <div className="sl-choice">{lesson.options.map((option, i) =>
        <button key={option} className="lg-btn-clear" aria-pressed={i === run.option} disabled={busy}
          onClick={() => update({ ...run, option: i, step: 0 })}>
          {run.trials.includes(i) && <CircleCheck size={15}/>} <bdi>{option}</bdi>
        </button>)}</div>
    </>}
    {!done && <>
      <p>{detail}</p>
      {loading && <label className="sl-scrub">{t('جابه‌جایی فک (میلی‌متر)', 'Head travel (mm)')}
        <input type="range" dir="ltr" min={0} max={5} step={0.01} value={5 * p} disabled={motion === 'moving'}
          onChange={e => lab.scrub(e.target.valueAsNumber / 5)} />
        <span dir="ltr"><b>0</b><b>5 mm</b></span>
      </label>}
      {busy && !loading && <progress max={1} value={p} aria-label={action}/>}
      <div className="sl-playback">
        <button className="sl-primary uni-btn-primary" data-testid="asphalt-action" onClick={toggle}>
          {motion === 'moving' ? <><Pause size={16}/>{t('مکث', 'Pause')}</> :
            <><Play size={16}/>{busy ? t('ادامه', 'Resume') : action}</>}
        </button>
        {busy && <button className="sl-outline lg-btn-clear" onClick={lab.finish}>
          <SkipForward size={16}/>{t('پایان مرحله', 'Finish step')}</button>}
      </div>
    </>}
    <TestMeter id={id} run={run} t={t} p={p} />
    {loading && <LoadPlot run={run} t={t} p={p}/>}
    {done && <>
      <button className="sl-primary uni-btn-primary" onClick={() => show('book')}>
        <NotebookPen size={17}/>{t('مشاهده و مقایسهٔ نتایج', 'View and compare results')}</button>
      <Quiz lesson={lesson} t={t}/>
    </>}
    {!busy && run.step > 0 && <button className="sl-link" onClick={() => update({ ...run, step: 0 })}>
      <RotateCcw size={14}/>{t('تکرار آزمایش', 'Repeat test')}</button>}
  </div>;
}

export default function AsphaltLab({ lang, onClose, onOpenLesson }: {
  lang: LangMode; onClose: () => void; onOpenLesson?: (id: string) => void;
}) {
  const t: Translate = (fa, en) => lang === 'en' ? en : fa;
  const lab = useLab(setup);
  const courses = testLessons(t);
  return <LabWorkspace lang={lang} lab={lab} t={t} courses={courses} icons={icons} complete={complete}
    onClose={onClose} onOpenLesson={onOpenLesson} titlesEn={lang === 'bi' ? titlesEn : undefined}
    title={t('آزمایشگاه آسفالت', 'Asphalt lab')}
    renderBench={id => lab.page === 'book'
      ? <TestNotebook id={id} run={lab.run!} lesson={courses[id]} t={t} />
      : <Procedure lab={lab} lesson={courses[id]} t={t} />} />;
}
