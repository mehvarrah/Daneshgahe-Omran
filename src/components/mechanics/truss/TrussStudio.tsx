import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CircleDot, Pause, Pentagon, Play, RotateCcw, Scissors, Table2, Truck, Volume2, VolumeX } from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import { analyse, cremona, direction, ritter, truckLoads, type Bar } from '../../../lib/mechanics/truss/analysis';
import { trusses } from '../../../lib/mechanics/truss/models';
import { BilingualSubtitle } from '../../lesson/BilingualSubtitle';
import { animateVisible } from '../studio/animateVisible';
import { Structure, Polygon } from './Drawings';
import { StepGuide, type Mode } from './StepGuide';
import { kind, number, paint, signed } from './display';
import './studio.css';

const modes = [
  ['joints', 'روش گره‌ها', 'Joints', CircleDot],
  ['sections', 'روش مقطع', 'Sections', Scissors],
  ['cremona', 'کرمونا', 'Cremona', Pentagon],
  ['truck', 'بار متحرک', 'Moving load', Truck],
] as const;

export interface StudioStart {
  mode: Mode;
  step: number;
  position?: number;
}

export default function TrussStudio({ lang, start }: { lang: LangMode; start?: StudioStart }) {
  const fa = lang !== 'en';
  const t = (a: string, b: string) => fa ? a : b;
  const [preset, setPreset] = useState<keyof typeof trusses>('lesson');
  const model = trusses[preset];
  const [loads, setLoads] = useState(model.defaults);
  const [mode, setMode] = useState<Mode>(start?.mode ?? 'joints');
  const [step, setStep] = useState(start?.step ?? 0);
  const [cut, setCut] = useState(0);
  const [side, setSide] = useState<'left' | 'right'>('left');
  const [selectedId, setSelectedId] = useState<number>();
  const [values, setValues] = useState(false);
  const [colors, setColors] = useState(true);
  const [components, setComponents] = useState(false);
  const [position, setPosition] = useState(start?.position ?? .36);
  const [weight, setWeight] = useState(80);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const table = useRef<HTMLDetailsElement>(null);
  const moving = mode === 'truck';
  const dual = mode === 'cremona' || moving;
  const sectionMode = mode === 'sections';
  const end = sectionMode ? 4 : model.order.length;
  const analysis = analyse(model, moving ? truckLoads(model, position, weight) : [0, ...loads, 0]);
  const { bars, steps } = analysis;
  const section = ritter(analysis, model.cuts[cut], side);
  const graphic = cremona(analysis);
  const selected = selectedId === undefined ? undefined : bars[selectedId];
  const visible = sectionMode ? section.results.map(r => r.bar.index)
    : moving || (mode === 'joints' && !step) ? bars.map(b => b.index) : steps.slice(0, step).flatMap(s => s.solved);

  function pick(bar: Bar) {
    setSelectedId(bar.index);
    if (!moving) setPlaying(false);
  }
  function seek(value: number) {
    setPlaying(false);
    if (moving) setPosition(value);
    else { setStep(value); setSelectedId(undefined); }
  }
  function reset(nextMode: Mode, nextPreset = preset) {
    setPlaying(false);
    setMode(nextMode);
    setStep(nextMode === 'cremona' ? trusses[nextPreset].order.length : 0);
    if (preset !== nextPreset) {
      setSelectedId(undefined);
      setPreset(nextPreset);
      setLoads(trusses[nextPreset].defaults);
      setCut(0);
    }
  }

  useEffect(() => {
    if (!playing) return;
    let cursor = moving ? position : step;
    return animateVisible(stage.current, dt => {
      cursor += dt * speed / (moving ? 10 : 3.5);
      if (moving) setPosition(Math.min(1, cursor));
      else setStep(Math.min(end, Math.floor(cursor)));
      if (cursor >= (moving ? 1 : end)) {
        setPlaying(false);
        return false;
      }
    });
  }, [playing, speed, moving, end]);

  useEffect(() => () => { void audio.current?.close(); }, []);
  useEffect(() => {
    const ctx = audio.current;
    if (!sound || !ctx) return;
    const tick = ctx.createOscillator(), gain = ctx.createGain();
    tick.frequency.value = 900;
    gain.gain.value = .035;
    gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .06);
    tick.connect(gain).connect(ctx.destination);
    tick.start();
    tick.stop(ctx.currentTime + .07);
  }, [sound, step, mode]);

  const drawing = { analysis, selected, pick, visible, colors, step, t };
  const action = playing ? t('مکث', 'Pause') : t('پخش', 'Play');
  const modeTitle = modes.find(m => m[0] === mode)!;
  const progress = moving ? position * model.span : step;
  const limit = moving ? model.span : end;
  const inspector = selected ?? (sectionMode ? section.results[step - 1]?.bar : undefined) ?? (components ? bars[0] : undefined);
  const unit = inspector && direction(model, inspector);
  return <section className="truss-studio" dir={fa ? 'rtl' : 'ltr'} aria-label={t('استودیو تحلیل خرپا', 'Truss analysis studio')}>
    <div className="ts-heading">
      <div>
        <h2>{t('استودیوی تحلیل خرپا', 'Truss analysis studio')}</h2>
        <BilingualSubtitle langMode={lang} fa={modeTitle[1]} en={modeTitle[2]} as="div" className="ce-secondary" />
      </div>
      <select aria-label={t('نوع خرپا', 'Truss model')} value={preset} onChange={e => reset(mode, e.target.value as keyof typeof trusses)}>
        {Object.entries(trusses).map(([id, m]) => <option key={id} value={id}>{t(m.fa, m.en)} · {m.members.length} {t('عضو', 'bars')}</option>)}
      </select>
    </div>
    <div className="ts-methods" role="group" aria-label={t('روش تحلیل', 'Analysis method')}>
      {modes.map(([id, a, b, Icon]) => <button key={id} type="button" aria-pressed={mode === id} onClick={() => { if (id !== mode) reset(id); }}>
        <Icon size={18} aria-hidden />{t(a, b)}
      </button>)}
    </div>
    {sectionMode && <div className="ts-row ts-cut">
      <select aria-label={t('محل برش', 'Section location')} value={cut} onChange={e => {
        setCut(+e.target.value); setSelectedId(undefined); seek(0);
      }}>
        {model.cuts.map((x, i) => <option value={i} key={x}>{t('برش', 'Cut')} {i + 1} · {x} m</option>)}
      </select>
      {(['left', 'right'] as const).map(s => <button key={s} type="button" aria-pressed={side === s}
        onClick={() => setSide(s)}>{s === 'left' ? t('سمت چپ', 'Left') : t('سمت راست', 'Right')}</button>)}
    </div>}
    <div ref={stage} className={'ts-stage' + (dual ? ' ts-dual' : '')}>
      <div className="ts-board">
        <div className="ts-key">
          {colors && [1, -1, 0].map(n => <span key={n} style={{ color: paint(n) }}>{kind(n, t)}</span>)}
          <bdi dir="ltr">kN</bdi>
        </div>
        <Structure {...drawing} section={sectionMode ? section : undefined} truck={moving ? position : undefined}
          graphic={dual} values={values} />
        {dual && <div className="ts-reciprocal">
          <strong>{t('نمودار کرمونا', 'Cremona diagram')}</strong>
          <Polygon {...drawing} diagram={graphic} />
        </div>}
      </div>
      <div className="ts-guide" aria-live={moving ? 'off' : 'polite'}>
        <StepGuide {...drawing} mode={mode} section={section} graphic={graphic}/>
      </div>
      <div className="ts-transport" dir="ltr">
        <button type="button" aria-label={t('از ابتدا', 'Restart')} onClick={() => seek(0)}><RotateCcw size={17}/></button>
        {!moving && <button type="button" aria-label={t('گام قبل', 'Previous step')} disabled={!step} onClick={() => seek(step - 1)}><ChevronLeft size={20}/></button>}
        <button type="button" className="ts-primary" aria-label={action} onClick={() => {
          if (progress === limit) seek(0);
          if (!moving) setSelectedId(undefined);
          setPlaying(!playing);
        }}>{playing ? <Pause size={18} /> : <Play size={18} fill="currentColor"/>}</button>
        {!moving && <button type="button" aria-label={t('گام بعد', 'Next step')} disabled={step === end} onClick={() => seek(step + 1)}><ChevronRight size={20}/></button>}
        <input type="range" min="0" max={limit} step={moving ? .01 : 1} value={progress}
          aria-label={moving ? t('موقعیت کامیون', 'Truck position') : t('گام حل', 'Solution step')} aria-valuetext={moving ? number(progress) + ' m' : (step + 1) + ' / ' + (end + 1)}
          onChange={e => seek(+e.target.value / (moving ? model.span : 1))}/>
        <bdi>{moving ? number(position * model.span) + ' m' : (step + 1) + ' / ' + (end + 1)}</bdi>
        <button type="button" aria-label={t('سرعت پخش', 'Playback speed')} onClick={() => setSpeed(speed === 2 ? .5 : speed * 2)}>{speed}×</button>
      </div>
    </div>
    <div className="ts-loads">
      {moving ? <label>
        <span>{t('وزن کامیون', 'Truck weight')}</span> <bdi dir="ltr">{weight} kN</bdi>
        <input type="range" dir="ltr" min="20" max="160" step="10" value={weight} onChange={e => setWeight(+e.target.value)}/>
      </label> : loads.map((p, i) => <label key={i}>
        <span>{t('بار', 'Load')} {model.nodes[i + 1].name}</span> <bdi dir="ltr">{p} kN</bdi>
        <input type="range" dir="ltr" min="0" max="100" step="1" value={p} onChange={e => {
          const next = [...loads]; next[i] = +e.target.value; setLoads(next);
        }}/>
      </label>)}
      <button type="button" aria-label={t('بازنشانی بارها', 'Reset loads')} title={t('بازنشانی بارها', 'Reset loads')}
        onClick={() => { if (moving) { seek(.36); setWeight(80); } else setLoads(model.defaults); }}><RotateCcw size={17}/></button>
    </div>
    <div className="ts-row ts-inspect">
      <select aria-label={t('بررسی عضو', 'Inspect member')} dir="ltr" value={selectedId ?? ''} onChange={e => {
        if (e.target.value === '') setSelectedId(undefined);
        else pick(bars[+e.target.value]);
      }}>
        <option value="">{t('انتخاب عضو', 'Select bar')}</option>
        {bars.map(b => <option key={b.index} value={b.index}>{b.name}</option>)}
      </select>
      {inspector && unit ? <>
        <strong style={{ color: paint(inspector.force) }}>{kind(inspector.force, t)} <bdi dir="ltr">{inspector.name} = {signed(inspector.force)} kN</bdi></strong>
        <bdi dir="ltr">L = {number(inspector.length)} m</bdi>
        {components && <bdi dir="ltr">F({model.nodes[inspector.u].name}) = ({signed(unit.x * inspector.force)}, {signed(unit.y * inspector.force)}) kN</bdi>}
        {dual && <bdi dir="ltr">{inspector.left} ↔ {inspector.right}</bdi>}
      </> : <span>{t('برای بررسی نیرو، روی یک عضو بزنید.', 'Select a member to inspect its force.')}</span>}
    </div>
    <div className="ts-row ts-options">
      <label><input type="checkbox" checked={values} onChange={() => setValues(!values)}/>{t('مقادیر', 'Values')}</label>
      <label><input type="checkbox" checked={colors} onChange={() => setColors(!colors)}/>{t('رنگ نیروها', 'Colors')}</label>
      <label><input type="checkbox" checked={components} onChange={() => {
        if (!components && !inspector) pick(bars[0]);
        setComponents(!components);
      }}/>{t('مؤلفه‌ها', 'Components')}</label>
      {typeof AudioContext !== 'undefined' && <button type="button" aria-pressed={sound}
        aria-label={t('صدای گام‌ها', 'Step sounds')} onClick={() => {
          if (!sound) {
            audio.current ??= new AudioContext();
            void audio.current.resume();
          }
          setSound(!sound);
        }}>{sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}</button>}
    </div>
    <details ref={table} className="ts-results">
      <summary><Table2 size={18}/>{t('جدول نیروها و مقایسهٔ روش‌ها', 'Compare member forces')} <bdi dir="ltr">kN</bdi></summary>
      <div className="table-scroll-box">
        <table>
          <thead><tr>
            <th>{t('عضو', 'Bar')}</th><th>{t('گره‌ها', 'Joints')}</th><th>{t('کرمونا', 'Cremona')}</th>
            <th>{t('مقطع', 'Cut')} <bdi dir="ltr">{section.cut} m</bdi></th><th>{t('وضعیت', 'State')}</th>
          </tr></thead>
          <tbody>{bars.map(b => {
            const result = section.results.find(r => r.bar === b);
            return <tr key={b.index} aria-selected={selected === b}>
              <th scope="row"><button dir="ltr" type="button" onClick={() => {
                pick(b); if (table.current) table.current.open = false;
                stage.current?.scrollIntoView({ block: 'center' });
              }}>{b.name}</button></th>
              <td dir="ltr">{signed(b.force)}</td><td dir="ltr">{signed(graphic.lines[b.index].force)}</td>
              <td dir="ltr">{result ? signed(result.force) : '—'}</td>
              <td style={{ color: paint(b.force) }}>{kind(b.force, t)}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      <p className="uni-muted">{t('خط تیره یعنی عضو از مقطع انتخابی نمی‌گذرد. اعداد پس از محاسبه گرد شده‌اند.', 'A dash means the member does not cross the chosen cut. Values are rounded after calculation.')}</p>
    </details>
  </section>;
}
