import { useState } from 'react';
import {
  Check, CircleCheck, Grid3X3, Hammer, NotebookPen, Pause, Play, RotateCcw, ScanEye, SkipForward,
  ThermometerSun, Weight, MoveHorizontal, Cylinder, Droplets, RotateCw, Scale,
} from 'lucide-react';
import { advance, duration, validRun, complete, freshRun, maxStep, moistureLevels, proctor, sections, stations, trialCount, type Station } from '../../lib/soil_lab/experiments';
import { failure, limits } from '../../lib/soil_lab/advanced';
import { instruction, lessons, type LabProps, type Lesson, type Translate } from './lessons';
import { loadingCurve } from './advancedReadings';
import { Chart, Meter, Notebook } from './Readings';
import { Quiz } from './Tools';
import { useLab, type LabSetup, type Lab } from './useLab';
import { LabWorkspace } from './LabWorkspace';
import { meshDemo, sieveRig } from './sieve';
import { proctorRig } from './proctor';
import { oedometerRig } from './oedometer';
import { shearRig, triaxialRig } from './strengthRigs';
import { atterbergRig, permeabilityRig } from './indexRigs';
import { ovenRig } from './oven';

const setup: LabSetup<Station> = {
  kind: 'soil', key: 'omran.soil-lab.v1', stations, sections, advance, duration, freshRun, validRun,
  sieveDemo: meshDemo,
  models: {
    sieve: sieveRig, proctor: proctorRig, oedometer: oedometerRig, oven: ovenRig,
    shear: shearRig, triaxial: triaxialRig, atterberg: atterbergRig, permeability: permeabilityRig,
  },
};
const icons = [Grid3X3, Hammer, Weight, ThermometerSun, MoveHorizontal, Cylinder, Scale, Droplets];

function Procedure({ lab, lesson, t }: { lab: Lab<Station>; lesson: Lesson; t: Translate }) {
  const { busy, motion, p, update, finish, toggle, show } = lab;
  const r = lab.run!, id = lab.id!;
  const done = complete(id, r);
  const [reset, setReset] = useState(false);
  const [action, detail] = done ? ['', ''] : instruction(id, r, t);
  const options = id === 'proctor' ? moistureLevels.map(w => w + '%') : lesson.options;
  const count = maxStep(id);
  const compact = id === 'proctor';
  const strength = id === 'shear' || id === 'triaxial';
  const cup = id === 'atterberg' && r.step >= 2 && r.step <= 4;
  const repeated = trialCount(id) > 1;
  const last = compact && r.trials.length ? proctor(r.trials.at(-1)!) : null;
  const n = done ? count : r.step + 1;
  return <div className="sl-stack">
    {done ? <>
      <h3 className="sl-success"><CircleCheck size={21}/>{t('آزمایش کامل شد', 'Experiment complete')}</h3>
      <Meter id={id} run={r} t={t} progress={0} />
      <button className="sl-primary uni-btn-primary" onClick={() => show('book')}><NotebookPen size={17} />{t('مشاهدهٔ نتایج', 'View results')}</button>
      <Quiz lesson={lesson} t={t}/>
    </> : <>
      <div className="sl-progress">
        <div>
          <strong>{t('مرحلهٔ ', 'Step ')}{n}{t(' از ', ' of ')}{count}</strong>
          <span>{repeated ? t('نمونهٔ ', 'Trial ') + (r.trials.length + 1) + t(' از ', ' of ') + trialCount(id)
            : r.step > 0 && options[r.option]}</span>
        </div>
        <div dir="ltr">{Array.from({ length: count }, (_, i) =>
          <span key={i} className={i < r.step ? 'passed' : i === r.step ? 'here' : ''} />)}</div>
      </div>
      {r.step === 0 && <div className="sl-choice" dir={repeated ? 'ltr' : undefined}>
        {options.map((x, i) => <button className="lg-btn-clear" key={i} onClick={() => update({ ...r, option: i })}
          disabled={busy || r.trials.includes(i)} aria-pressed={i === r.option}>
          {r.trials.includes(i) && <Check size={12}/>} {x}
        </button>)}
      </div>}
      <p>{detail}</p>
      {strength && r.step === 3 && <label className="sl-scrub">
        {id === 'shear' ? t('جابه‌جایی افقی (میلی‌متر)', 'Horizontal travel (mm)') : t('کرنش محوری (٪)', 'Axial strain (%)')}
        <input className="home-eng-slider" type="range" dir="ltr" min={0} max={id === 'shear' ? 6 : 15} step={0.01}
          data-testid="soil-travel" value={(id === 'shear' ? 6 : 15) * p} disabled={motion === 'moving'}
          onChange={event => lab.scrub(event.target.valueAsNumber / Number(event.target.max))} />
        <span dir="ltr"><b>0</b><b>{id === 'shear' ? '6 mm' : '15%'}</b></span>
      </label>}
      {busy ? <>
        {!(strength && r.step === 3) && <progress value={p} max={1} aria-label={action} />}
        <div className="sl-playback">
          <button className="sl-primary uni-btn-primary" onClick={toggle}>
            {motion === 'moving' ? <><Pause size={17}/>{t('مکث', 'Pause')}</> : <><Play size={17}/>{t('ادامهٔ خودکار', 'Resume')}</>}
          </button>
          <button className="sl-outline lg-btn-clear" onClick={finish}><SkipForward size={15}/>{t('پایان مرحله', 'Finish step')}</button>
        </div>
      </> : <button className="sl-primary uni-btn-primary" data-testid="soil-action" onClick={toggle}><Play size={16} fill="currentColor"/><bdi>{action}</bdi></button>}
      {(cup || (compact && r.step >= 1 && r.step <= 3)) && motion !== 'moving' &&
        <button className="sl-outline lg-btn-clear" onClick={lab.strike} data-testid="soil-strike">
          {cup ? <><RotateCw size={17}/>{t('یک دور دسته', 'One revolution')}</>
            : <><Hammer size={17}/>{t('یک ضربه با چکش', 'Strike once')}</>}
        </button>}
      <Meter id={id} run={r} t={t} progress={p} />
      {strength && (r.step === 3 || r.step === 4) &&
        <Chart {...loadingCurve(id, r.option, r.step === 4 ? 1 : p, t)} />}
      {strength && r.trials.length > 0 && !r.step && <p role="status">
        {t('آخرین نقطهٔ گسیختگی', 'Last failure point')} · <bdi dir="ltr">{failure(id, r.trials.at(-1)!).map(n => n.toFixed(1)).join(' → ')} kPa</bdi>
      </p>}
      {id === 'atterberg' && r.step >= 3 && <button className="sl-help uni-callout-gold" disabled={busy} onClick={() => show('book')}>
        <NotebookPen size={16}/>{t('آخرین قرائت', 'Last reading')} · <bdi dir="ltr">{limits(r.option).points[Math.min(2, r.step - 3)].map(n => n.toFixed(0)).join(' → ')}%</bdi>
      </button>}
      {last && !r.step && <p role="status">{t('آخرین توزین', 'Last weighing')} · <bdi dir="ltr">w = {last.w}% · {last.gross} g · ρd = {last.dry.toFixed(3)} g/cm³</bdi></p>}
      {id === 'sieve' && r.step === 0 && !busy && <button className="sl-help uni-callout-gold" onClick={() => show('tools', 0)}>
        <ScanEye size={18}/>{t('چشمهٔ الک چیست؟', 'What is a sieve opening?')}</button>}
      {repeated && r.trials.length > 0 && <button className="sl-help uni-callout-gold" disabled={busy} onClick={() => show('book')}>
        <NotebookPen size={16}/>{compact ? t('منحنی تراکم', 'Compaction curve') : t('نقاط گسیختگی', 'Failure points')} · <bdi dir="ltr">{r.trials.map(i => options[i]).join(' / ')}</bdi>
      </button>}
    </>}
    {!busy && (r.trials.length > 0 || r.step > 0) && (reset ? <div className="sl-confirm uni-callout">
      <p>{t('نتایج همین میز پاک شود؟', 'Clear the results for this bench?')}</p>
      <div className="sl-playback">
        <button className="sl-outline lg-btn-clear" onClick={() => { update(freshRun(id)); setReset(false); }}>{t('شروع دوباره', 'Restart')}</button>
        <button className="sl-outline lg-btn-clear" onClick={() => setReset(false)}>{t('لغو', 'Cancel')}</button>
      </div>
    </div> : <button className="sl-link" onClick={() => setReset(true)}><RotateCcw size={14}/>{t('تکرار آزمایش', 'Reset experiment')}</button>)}
  </div>;
}

export default function SoilLab({ uiLang, ...props }: LabProps & { onClose: () => void }) {
  const t: Translate = (fa, en) => uiLang === 'fa' ? fa : en;
  const lab = useLab(setup);
  return <LabWorkspace {...props} lang={uiLang} lab={lab} t={t} courses={lessons(t)} icons={icons} complete={complete}
    title={t('آزمایشگاه مکانیک خاک', 'Soil mechanics lab')}
    renderBench={(id, lesson) => lab.page === 'book'
      ? <Notebook id={id} run={lab.run!} t={t} lesson={lesson} />
      : <Procedure lab={lab} lesson={lesson} t={t} />} />;
}
