import { useState } from 'react';
import { beamTargets, type Ordinates } from '../../lib/journey/practice_labs';
import { answerFeedback } from './answerFeedback';

function Plot({ moment, position, values, update }: {
  moment: boolean; position: number; values: Ordinates; update: (index: number, value: number) => void;
}) {
  const x = 24 + 42 * position;
  const scale = moment ? 2.5 : 5;
  const bound = moment ? 20 : 10;
  const y = (v: number) => 70 - v * scale;
  const path = moment ? `M24 70 L${x} ${y(values[2])} L276 70` :
    `M24 70 V${y(values[0])} H${x} V${y(values[1])} H276 V70`;
  const indices = moment ? [2] : [0, 1];
  return <div dir="ltr">
    <svg viewBox="0 0 300 140" aria-hidden="true" className="qp-plot">
      {[20, 45, 70, 95, 120].map(v => <path key={v} d={`M24 ${v}H276`} stroke={v === 70 ? 'currentColor' : 'var(--edge)'}/>)}
      <path d={`M${x} 6V134`} stroke="currentColor" strokeDasharray="3 4"/>
      <path d={path} fill="var(--sea)" fillOpacity=".15" stroke="var(--sea)" strokeWidth="2.5"/>
      <text x="6" y="16" fill="currentColor">+</text><text x="6" y="132" fill="currentColor">−</text>
      {indices.map(i => <g key={i} style={{ cursor: 'ns-resize', touchAction: 'none' }}
        transform={`translate(${i === 2 ? x : i === 0 ? (24+x)/2 : (x+276)/2},${y(values[i])})`}
        onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={e => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const rect = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
          const v = Math.round((70 - (e.clientY - rect.top) * 140 / rect.height)/scale);
          update(i, Math.min(bound, Math.max(-bound, v)));
        }}>
        <circle r="26" fill="transparent"/>
        <circle r="13" fill="var(--sea)" stroke="var(--card)" strokeWidth="2"/>
        <text y="4" textAnchor="middle" fill="var(--card)" fontSize="12" fontWeight="bold">{values[i]}</text>
      </g>)}
    </svg>
    <div className="qp-tools">{indices.map(i => <label key={i} className="qp-slider">
      {['V₁ (kN)', 'V₂ (kN)', 'M (kN·m)'][i]} = {values[i]}
      <input type="range" min={-bound} max={bound} value={values[i]} onChange={e => update(i, Number(e.target.value))}/>
    </label>)}</div>
  </div>;
}

export function BeamDrawing({ fa }: { fa: boolean }) {
  const [position, setPosition] = useState(2);
  const [values, setValues] = useState<Ordinates>([0, 0, 0]);
  const [checked, setChecked] = useState(false);
  const targets = beamTargets(position);
  const wrong = targets.findIndex((v, i) => v !== values[i]);
  const update = (index: number, value: number) => {
    setChecked(false);
    setValues(prev => { const next: Ordinates = [...prev]; next[index] = value; return next; });
  };
  return <div data-testid="beam-drawing">
    <p>{fa ? 'تیر ساده و بی‌وزن با بار متمرکز. نقاط را بکش تا برش دو طرف بار و لنگر زیر آن را رسم کنی. برش مثبت در وجه چپ رو به بالا و لنگر ایجادکنندهٔ کشش در تار پایین مثبت است.'
      : 'Drag the points to plot shear either side of the load and moment underneath it. Assume a weightless simple beam. Positive shear acts up on the left face. Sagging is positive.'}</p>
    <svg viewBox="0 0 300 96" direction="ltr" role="img" aria-label="A · 6 m · B" className="qp-plot">
      <g fill="currentColor" fontSize="14"><text x="8" y="72">A</text><text x="286" y="72">B</text>
        <text x="150" y="87" textAnchor="middle">L = 6 m</text>
        <text x={24+42*position} y="18" textAnchor="middle">12 kN</text></g>
      <path d="M24 54H276" stroke="var(--sea)" strokeWidth="5"/>
      <path d="M24 56l10 15h-20z M276 56l10 15h-20z" fill="currentColor"/>
      <g fill="currentColor"><circle cx="271" cy="75" r="3"/><circle cx="281" cy="75" r="3"/></g>
      <path d={`M${24+42*position} 22v26l-6 -7m6 7l6 -7`} stroke="var(--orange)" strokeWidth="3" fill="none"/>
    </svg>
    <label className="qp-slider">{fa ? 'فاصلهٔ بار از A' : 'Distance from A'} <bdi>{position} m</bdi>
      <input dir="ltr" type="range" min="2" max="4" value={position} onChange={e => {
        setPosition(Number(e.target.value)); setValues([0, 0, 0]); setChecked(false);
      }}/>
    </label>
    {[false, true].map(moment => <Plot key={String(moment)} {...{ moment, position, values, update }}/>)}
    <button className="qp-tool" onClick={() => { setChecked(true); answerFeedback(wrong < 0); }}>{fa ? 'بررسی نمودارها' : 'Check diagrams'}</button>
    {checked && <p role="status">{wrong < 0 ? (fa ? 'درست است. شیب نمودار لنگر همان برش است.' : 'Correct. Moment slope equals shear.')
      : [fa ? 'از تعادل لنگر حول B، واکنش A را بیاب.' : 'Take moments about B to find the reaction at A.',
        fa ? 'در محل بار، برش ۱۲ کیلونیوتن افت می‌کند.' : 'Shear drops by 12 kN at the load.',
        fa ? 'مساحت زیر نمودار برش تا محل بار را حساب کن.' : 'Integrate shear from A to the load.'][wrong]}</p>}
  </div>;
}
