import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import { VECTOR_UNITS, type VectorUnit } from '../../../data/faculties/fac01/vector_reading';
import { cable, planar, type Triple } from '../../../lib/mechanics/vector_lesson';
import { GuidedCourse, type CourseProps, type FigureProps } from '../study/GuidedCourse';
import { description, palette, VectorDiagram } from './VectorDiagram';
import { format as f, sceneFor, tuple, type Scene, type Translate } from './examples';
import './vectors.css';

function VectorFigure({ unit, t, state, onChange }: FigureProps<VectorUnit>) {
  const options = {
    sense: [t('به راست', 'Right'), t('به چپ', 'Left')],
    sum: [t('متوازی‌الاضلاع', 'Parallelogram'), t('سر به ته', 'Head to tail')],
    angle: ['60°', '120°', '180°'],
    resolve: [t('از افق', 'From x'), t('از قائم', 'From y')],
    sign: ['150°', '210°'],
    joint: ['C = 12 kN', 'C = 6 kN'],
    balance: [t('برآیند', 'Resultant'), t('افزودن متعادل‌کننده', 'Add equilibrant')],
    cable: [t('مهار اصلی', 'Anchor'), t('مهار قرینه', 'Opposite anchor')],
    project: [t('سوی ریل', 'Rail direction'), t('سوی معکوس', 'Reverse direction')],
  }[unit.id];
  const scene = sceneFor(unit.id, state);
  return <figure className="tr-figure vf-figure">
    <VectorDiagram scene={scene} t={t}/>
    <div className="tr-toggle">
      {options.map((name, i) => <button key={i} type="button" aria-pressed={i === state} onClick={() => onChange(i)}>
        <bdi>{name}</bdi>
      </button>)}
    </div>
    <figcaption dir="ltr" aria-live="polite">{description(scene, t)}</figcaption>
  </figure>;
}

function Slider({ name, value, min = 0, max, unit, set }: {
  name: string; value: number; min?: number; max: number; unit: string; set: (value: number) => void;
}) {
  return <label>
    <span>{name}</span><bdi dir="ltr">{value} {unit}</bdi>
    <input type="range" dir="ltr" min={min} max={max} value={value}
      aria-label={name} aria-valuetext={value + ' ' + unit} onChange={event => set(event.target.valueAsNumber)}/>
  </label>;
}

function Readout({ scene, t }: { scene: Scene; t: Translate }) {
  if (scene.mode === 'space') {
    const m = cable(scene.offset, scene.tension, !!scene.reverseRail);
    if (!m) return null;
    return <div dir="ltr" className="vf-results">
      <span>L = {f(m.length)} m</span><span>u = {tuple(m.unit)}</span>
      <strong>F = {tuple(m.force)} kN</strong>
      {scene.projection && <>
        <span>e = {tuple(m.rail)}</span><strong>F∥ = {tuple(m.parallel)} kN</strong>
        <span>F⊥ = {tuple(m.perpendicular)} kN</span>
      </>}
    </div>;
  }
  const { entries, magnitude, resultant, opposite, angle } = planar(scene.forces);
  const summed = scene.mode !== 'resolve';
  return <div className="vf-results">
    <table dir="ltr" aria-label={t('مؤلفه‌های نیرو بر حسب کیلونیوتن', 'Force components in kN')}>
      <thead><tr><th>kN</th><th>x</th><th>y</th><th>|F|</th></tr></thead>
      <tbody>
        {entries.map(([x, y], i) => <tr key={i}>
          <th style={{ color: palette[i] }}>{summed ? 'ABC'[i] : 'F'}</th>
          <td>{f(x)}</td><td>{f(y)}</td><td>{f(scene.forces[i].magnitude)}</td>
        </tr>)}
        {summed && <tr className="vf-total"><th>R</th><td>{f(resultant[0])}</td><td>{f(resultant[1])}</td><td>{f(magnitude)}</td></tr>}
        {scene.balance && <tr><th>E</th><td>{f(opposite[0])}</td><td>{f(opposite[1])}</td><td>{f(magnitude)}</td></tr>}
      </tbody>
    </table>
    {scene.balance && angle !== null && <span dir="ltr">θᴱ = {f((angle + 180) % 360)}°</span>}
    {summed && <small>{t('R جای نیروهای ورودی را می‌گیرد. آن را دوباره در جمع وارد نکنید.', 'R replaces the input forces. Count it only once.')}</small>}
  </div>;
}

const modes = [
  ['resolve', 'تجزیه', 'Resolve'], ['sum', 'جمع دو نیرو', 'Add two'],
  ['joint', 'سه نیرو', 'Three forces'], ['cable', 'کابل فضایی', 'Space cable'],
] as const;

function VectorStudio({ lang, start }: { lang: LangMode; start?: Scene }) {
  const t: Translate = (fa, en) => lang === 'en' ? en : fa;
  const [scene, setScene] = useState(() => start ?? sceneFor('sum'));
  const { mode, forces } = scene;
  const update = (patch: Partial<Scene>) => setScene(prev => ({ ...prev, ...patch }));
  const toggle = (key: 'balance' | 'triangle' | 'projection' | 'vertical' | 'reverseRail', label: string) =>
    <button type="button" aria-pressed={!!scene[key]} onClick={() => update({ [key]: !scene[key] })}>{label}</button>;
  return <section className="vf-studio" dir={lang === 'en' ? 'ltr' : 'rtl'}>
    <header>
      <h2>{t('استودیوی بردارهای نیرو', 'Force vector studio')}</h2>
      <button type="button" onClick={() => setScene(start ?? sceneFor('sum'))}>
        <RotateCcw size={16} aria-hidden/>{t('بازنشانی مثال', 'Reset example')}
      </button>
    </header>
    <div className="vf-modes">
      {modes.map(([id, fa, en]) => <button type="button" key={id}
        aria-pressed={mode === (id === 'cable' ? 'space' : id)}
        onClick={() => setScene(sceneFor(id))}>{t(fa, en)}</button>)}
    </div>
    <div className="vf-workspace">
      <div>
        <figure className="tr-figure vf-figure">
          <VectorDiagram scene={scene} t={t}/>
          <figcaption dir="ltr" aria-live="polite">{description(scene, t)}</figcaption>
        </figure>
        <Readout scene={scene} t={t}/>
      </div>
      <div className="vf-settings">
        <p>{mode === 'space'
          ? t('مبدأ روی حلقه است. مکان مهار را تغییر دهید. برای تصویر، ریل در راستای (۳، ۴، ۰) قرار دارد.', 'The ring is at the origin. Move the anchor or project onto the rail along (3, 4, 0).')
          : t('زاویهٔ هر نیرو را از محور مثبت افقی، پادساعتگرد تنظیم کنید. همهٔ نیروها بر حسب کیلونیوتن‌اند.', 'Set angles counterclockwise from positive x. All forces are in kilonewtons.')}</p>
        {forces.map((p, i) => {
          const label = mode === 'resolve' ? 'F' : 'ABC'[i];
          const change = (key: 'angle' | 'magnitude', value: number) =>
            update({ forces: forces.map((other, j) => i === j ? { ...p, [key]: value } : other) });
          return <div key={i} className="vf-inputs" style={{ borderInlineStartColor: palette[i] }}>
            <Slider name={t('نیروی ', 'Force ') + label} max={100} value={p.magnitude} unit="kN" set={v => change('magnitude', v)}/>
            <Slider name={t('زاویهٔ ', 'Angle ') + label} max={359} value={p.angle} unit="°" set={v => change('angle', v)}/>
          </div>;
        })}
        {mode === 'space' && <div className="vf-inputs">
          {scene.offset.map((n, i) => <Slider key={i} name={'xyz'[i] + ' B'} value={n} min={-10} max={10} unit="m"
            set={v => {
              const offset: Triple = [...scene.offset];
              offset[i] = v;
              update({ offset });
            }}/>)}
          <Slider name={t('کشش', 'Tension')} max={100} unit="kN" value={scene.tension} set={tension => update({ tension })}/>
        </div>}
        <div className="vf-modes">
          {mode === 'sum' && toggle('triangle', t('رسم سر به ته', 'Head to tail'))}
          {mode === 'resolve' && toggle('vertical', t('زاویه با قائم مثبت', 'Angle to positive y'))}
          {mode === 'joint' && toggle('balance', t('افزودن متعادل‌کننده', 'Add equilibrant'))}
          {mode === 'space' && toggle('projection', t('تصویر روی ریل', 'Project onto rail'))}
          {scene.projection && toggle('reverseRail', t('معکوس کردن ریل', 'Reverse rail'))}
        </div>
      </div>
    </div>
  </section>;
}

export default function VectorCourse(props: CourseProps) {
  return <GuidedCourse {...props} units={VECTOR_UNITS} Figure={VectorFigure} Studio={VectorStudio}
    label={['بخش درس بردارها', 'Vector lesson section']} exampleFor={(unit, state) => sceneFor(unit.id, state)}/>;
}
