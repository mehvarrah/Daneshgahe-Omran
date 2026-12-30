import { useState } from 'react';
import { FlaskConical, Headphones, Spline } from 'lucide-react';
import { CHOPRA_CH01_AUDIO_EPISODE, CHOPRA_CH01_AUDIO_CHAPTERS } from '../../lib/chopra/chopra_ch01_audio';
import { parseSignedEngineeringNumber } from '../../lib/journey/interactive_engine';
import { moisturePercent } from '../../lib/journey/practice_labs';
import { RichMathText } from '../lesson/TextbookMath';
import { BeamDrawing } from './BeamDrawing';
import { answerFeedback } from './answerFeedback';

function SoilExperiment({ fa }: { fa: boolean }) {
  const [wet, setWet] = useState(145);
  const [dry, setDry] = useState(false);
  const [text, setText] = useState('');
  const [checked, setChecked] = useState(false);
  const tare = 25;
  const dryMass = 125;
  const answer = moisturePercent(tare, wet, dryMass);
  const value = parseSignedEngineeringNumber(text);
  const ok = value === answer;
  return <form data-testid="soil-experiment" onSubmit={e => {
    e.preventDefault();
    if (dry && value !== undefined) { setChecked(true); answerFeedback(ok); }
  }}>
    <p>{fa ? 'در این شبیه‌سازی، جرم خاک خشک ثابت است. به نمونه آب اضافه کن و پس از خشک‌کردن تا جرم ثابت، درصد رطوبت وزنی اولیه را به دست بیاور.'
      : 'Add water to a soil sample with fixed solids mass. Dry it to constant mass and calculate its original gravimetric water content.'}</p>
    <svg viewBox="0 0 300 150" direction="ltr" className="qp-plot" role="img" aria-label={fa ? 'ترازوی آزمایشگاه' : 'Lab scale'}>
      <path d="M75 15H225L210 95H90Z" fill="var(--card)" stroke="currentColor" strokeWidth="2"/>
      <path d="M85 58H215L209 93H91Z" fill="#c5864d"/>
      {!dry && <path d={`M85 57h130l${(wet-dryMass)/6} -${wet-dryMass}H${85-(wet-dryMass)/6}Z`} fill="#47bbed" opacity=".8"/>}
      <rect x="50" y="95" width="200" height="44" rx="14" fill="var(--foam)"/>
      <text x="150" y="124" textAnchor="middle" fill="var(--sea)" fontSize="22" fontWeight="bold">{dry ? dryMass : wet} g</text>
    </svg>
    <p>{fa ? 'جرم ظرف خالی' : 'Empty tin'} · <bdi>{tare} g</bdi></p>
    <label className="qp-slider">{fa ? 'ظرف و خاک مرطوب' : 'Tin + wet soil'} · <bdi>{wet} g</bdi>
      <input type="range" dir="ltr" min="130" max="165" value={wet} onChange={e => {
        setWet(+e.target.value); setDry(false); setChecked(false); setText('');
      }}/>
    </label>
    {!dry ? <button className="qp-tool" type="button" onClick={() => setDry(true)}>{fa ? 'خشک کردن در آون' : 'Oven dry'}</button>
      : <>
        <label>{fa ? 'رطوبت اولیه به درصد' : 'Original water content (%)'}
          <input className="qp-value" type="text" inputMode="decimal" dir="ltr" value={text}
            onChange={e => { setText(e.target.value); setChecked(false); }}/>
        </label>
        <button className="qp-tool" type="submit" disabled={value === undefined}>{fa ? 'بررسی' : 'Check'}</button>
        {checked && <div role="status">{ok ? (fa ? 'درست است' : 'Correct') : (fa ? 'جرم ظرف را از جرم نهایی کم کن.' : 'Subtract the tin mass from the final reading.')}
          <div dir="ltr"><RichMathText text={`$w = \\frac{${wet}-${dryMass}}{${dryMass}-${tare}} \\times 100\\%$`}/></div>
        </div>}
      </>}
  </form>;
}

function Listen({ fa }: { fa: boolean }) {
  const [choice, setChoice] = useState<number>();
  const [failed, setFailed] = useState(false);
  const chapter = CHOPRA_CH01_AUDIO_CHAPTERS[2];
  const end = CHOPRA_CH01_AUDIO_CHAPTERS[3].timeSec;
  return <div data-testid="podcast-exercise">
    <strong>{fa ? 'پادکست فارسی چوپرا · فصل ۱' : 'Chopra · Chapter 1 · Persian audio'}</strong>
    <audio controls preload="metadata" className="w-full my-3" onError={() => setFailed(true)}
      src={`${CHOPRA_CH01_AUDIO_EPISODE.localAudioUrl}#t=${chapter.timeSec},${end}`}/>
    {failed && <p role="status">{fa ? 'صدا در دسترس نیست. خلاصهٔ متن را بخوان.' : 'Audio unavailable. Use the summary below.'}</p>}
    <details><summary>{fa ? 'خلاصهٔ این بخش' : 'Section summary'}</summary>
      <RichMathText text={fa ? chapter.summaryFa : chapter.summaryEn}/>
    </details>
    <p>{fa ? 'در مدل خطی یک درجه آزادی، نیروی مقاوم میرایی لزج با کدام کمیت متناسب است؟'
      : 'In a linear single-degree-of-freedom model, which quantity is proportional to the viscous damping force?'}</p>
    <div className="trip-options">
      {(fa ? ['تغییرمکان', 'سرعت نسبی دو سر میراگر', 'شتاب مطلق'] : ['Displacement', 'Relative velocity across the damper', 'Absolute acceleration']).map((option, i) =>
        <button type="button" key={i} className={choice !== i ? '' : i === 1 ? 'correct' : 'incorrect'}
          onClick={() => { setChoice(i); answerFeedback(i === 1); }}>{option}</button>)}
    </div>
    {choice !== undefined && <p role="status">{choice === 1 ? (fa ? 'درست است.' : 'Correct.') :
      (fa ? 'به تفاوت فنر و میراگر دقت کن.' : 'Compare a spring with a dashpot.')} <RichMathText text={'$f_D = c \\dot{u}$'}/></p>}
  </div>;
}

const labs = [
  ['beam', 'رسم برش و لنگر', 'Shear & moment', Spline, BeamDrawing],
  ['soil', 'آزمایش رطوبت خاک', 'Soil moisture', FlaskConical, SoilExperiment],
  ['audio', 'تمرین شنیداری', 'Listening', Headphones, Listen],
] as const;

export function PracticeLabs({ fa }: { fa: boolean }) {
  const [selected, setSelected] = useState('');
  const Lab = labs.find(([id]) => id === selected)?.[4];
  return <section className="qp-labs workshop-free">
    <h2>{fa ? 'تمرین آزاد' : 'Practice lab'}</h2>
    <div className="workshop-tools">{labs.map(([id, titleFa, titleEn, Icon]) =>
      <button key={id} type="button" aria-expanded={id === selected} data-testid={'lab-' + id}
        onClick={() => setSelected(selected === id ? '' : id)}>
        <span className="workshop-icon"><Icon size={22}/></span>{fa ? titleFa : titleEn}
      </button>)}</div>
    {Lab && <Lab fa={fa}/>}
  </section>;
}
