import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import { MOMENT_UNITS, type MomentUnit } from '../../../data/faculties/fac01/moment_reading';
import { GuidedCourse, type CourseProps, type FigureProps } from '../study/GuidedCourse';
import { Slider } from '../study/StudioSlider';
import { preset, results, type Scene, type Translate } from './examples';
import { MomentDiagram } from './MomentDiagram';

function MomentFigure({ unit, t, state, onChange }: FigureProps<MomentUnit>) {
  const options = {
    lever: ['1 m', '2 m'],
    sign: [t('پایین', 'Down'), t('بالا', 'Up')],
    line: [t('از مبدأ', 'Through O'), t('افقی', 'Horizontal')],
    varignon: [t('نیروی مایل', 'Inclined force'), t('مؤلفه‌ها', 'Components')],
    arm: [t('کشش کامل', 'Full tension'), t('نصف کشش', 'Half tension')],
    couple: [t('مبدأ پایین', 'Lower origin'), t('مبدأ وسط', 'Midpoint')],
    shift: [t('بار اولیه', 'Original'), t('معادل', 'Equivalent')],
    cross: [t('رو به پایین', 'Downward'), t('رو به بالا', 'Upward')],
    axis: [t('جهت اصلی', 'Forward'), t('جهت معکوس', 'Reverse')],
  }[unit.id];
  return <figure className="tr-figure vf-figure">
    <div className="tr-toggle">
      {options.map((name, i) => <button key={i} type="button" aria-pressed={i === state} onClick={() => onChange(i)}>
        <bdi>{name}</bdi>
      </button>)}
    </div>
    <MomentDiagram scene={preset(unit.id, state)} t={t}/>
  </figure>;
}

function Settings({ s, t, set }: { s: Scene; t: Translate; set: (s: Scene) => void }) {
  const toggle = (label: string, active: boolean, next: Scene) =>
    <button type="button" aria-pressed={active} onClick={() => set(next)}>{label}</button>;
  if (s.mode === 'couple') return <>
    <p>{t('علامت مثبت نیروی بالا یعنی به راست. نیروی پایین همیشه برابر و مخالف آن است.', 'Positive top force points right. The lower force is equal and opposite.')}</p>
    <div className="vf-inputs">
      <Slider name={t('نیروی بالا', 'Top force')} min={-25} max={25} value={s.topFx} unit="kN" set={topFx => set({ ...s, topFx })}/>
      <Slider name={t('فاصله', 'Gap')} max={2} step={.1} value={s.gap} unit="m" set={gap => set({ ...s, gap })}/>
    </div>
    <div className="vf-modes">{toggle(t('مبدأ در وسط', 'Origin at midpoint'), s.middle, { ...s, middle: !s.middle })}</div>
  </>;
  if (s.mode === 'shift') return <>
    <p>{t('بار را از راست به چپ مرکز پی ببرید. دو نمایش را عوض کنید و گشتاور کل را مقایسه کنید.', 'Move the load across the footing centre. Compare total moments before and after transfer.')}</p>
    <div className="vf-inputs">
      <Slider name={t('خروج از مرکز', 'Offset')} min={-3} max={3} step={.25} value={s.offset} unit="m" set={offset => set({ ...s, offset })}/>
      <Slider name={t('بار قائم', 'Load')} min={1} max={30} value={s.load} unit="kN" set={load => set({ ...s, load })}/>
    </div>
    <div className="vf-modes">{toggle(t('نیرو و زوج در مرکز', 'Force and couple at O'), s.moved, { ...s, moved: !s.moved })}</div>
  </>;
  const space = s.mode === 'space';
  return <>
    <p>{space ? t('نیرو قائم است. جهت مثبت محور لولا را تغییر دهید تا علامت تصویر را ببینید.', 'The force is vertical. Reverse the hinge axis to check the projection sign.')
      : t('مختصات نقطهٔ A و مؤلفه‌های نیرو را تنظیم کنید. پادساعتگرد مثبت است.', 'Set the coordinates of A and the signed force components. Counterclockwise is positive.')}</p>
    <div className="vf-inputs">
      <Slider name="x" min={space ? 1 : -4} max={4} step={.5} value={s.x} unit="m" set={x => set({ ...s, x })}/>
      <Slider name="y" min={space ? 0 : -3} max={3} step={.5} value={s.y} unit="m" set={y => set({ ...s, y })}/>
      {space ? <Slider name="Fz" min={-10} max={10} value={s.fz} unit="kN" set={fz => set({ ...s, fz })}/> : <>
        <Slider name="Fx" min={-24} max={24} value={s.fx} unit="kN" set={fx => set({ ...s, fx })}/>
        <Slider name="Fy" min={-24} max={24} value={s.fy} unit="kN" set={fy => set({ ...s, fy })}/>
      </>}
    </div>
    <div className="vf-modes">
      {space ? <>
        {toggle(t('گشتاور حول محور', 'Axis moment'), s.axis, { ...s, axis: !s.axis })}
        {s.axis && toggle(t('معکوس کردن محور', 'Reverse axis'), s.reverse, { ...s, reverse: !s.reverse })}
      </> : <>
        {toggle(t('نیرو', 'Force'), s.view === 'force', { ...s, view: 'force' })}
        {toggle(t('مؤلفه‌ها', 'Components'), s.view === 'components', { ...s, view: 'components' })}
        {toggle(t('بازوی عمود', 'Moment arm'), s.view === 'arm', { ...s, view: 'arm' })}
      </>}
    </div>
  </>;
}

const modes = [
  ['varignon', 'وارینیون', 'Varignon'], ['couple', 'زوج نیرو', 'Couple'],
  ['shift', 'انتقال بار', 'Transfer'], ['axis', 'گشتاور فضایی', 'Spatial moment'],
] as const;

function MomentStudio({ lang, start }: { lang: LangMode; start?: Scene }) {
  const t: Translate = (fa, en) => lang === 'en' ? en : fa;
  const [scene, set] = useState(() => start ?? preset('varignon'));
  return <section className="vf-studio moment-studio" dir={lang === 'en' ? 'ltr' : 'rtl'}>
    <header>
      <h2>{t('استودیوی گشتاور و زوج نیرو', 'Moment and couple studio')}</h2>
      <button type="button" onClick={() => set(start ?? preset('varignon'))}>
        <RotateCcw size={16} aria-hidden/>{t('بازنشانی مثال', 'Reset example')}
      </button>
    </header>
    <div className="vf-modes">
      {modes.map(([id, fa, en]) => <button type="button" key={id}
        aria-pressed={scene.mode === preset(id).mode} onClick={() => set(preset(id))}>{t(fa, en)}</button>)}
    </div>
    <div className="vf-workspace">
      <div>
        <figure className="tr-figure vf-figure"><MomentDiagram scene={scene} t={t}/></figure>
        <div className="vf-results" dir="ltr">
          {results(scene).details.map(detail => <span key={detail}>{detail}</span>)}
        </div>
      </div>
      <div className="vf-settings"><Settings s={scene} t={t} set={set}/></div>
    </div>
  </section>;
}

export default function MomentCourse(props: CourseProps) {
  return <GuidedCourse {...props} units={MOMENT_UNITS} Figure={MomentFigure} Studio={MomentStudio}
    label={['بخش درس گشتاور', 'Moment lesson section']} exampleFor={(unit, state) => preset(unit.id, state)}/>;
}
