import type { Analysis, ritter, cremona } from '../../../lib/mechanics/truss/analysis';
import { number, paint, signed, type Translate } from './display';

export type Mode = 'joints' | 'sections' | 'cremona' | 'truck';
type Props = {
  analysis: Analysis;
  section: ReturnType<typeof ritter>;
  graphic: ReturnType<typeof cremona>;
  step: number;
  mode: Mode;
  t: Translate;
};

function equation(terms: number[]) {
  return terms.filter(x => Math.abs(x) > 1e-8).map((x, i) =>
    (i ? (x < 0 ? ' − ' : ' + ') : x < 0 ? '−' : '') + number(Math.abs(x))
  ).join('') || '0';
}

export function StepGuide({ analysis, step, mode, section, graphic, t }: Props) {
  const { model: { nodes, span, roller }, total, moment, left, right, steps, external, bars } = analysis;
  const joint = steps[step - 1];
  const final = step === steps.length;
  if (mode === 'truck') {
    const peak = bars.reduce((a, b) => Math.abs(a.force) > Math.abs(b.force) ? a : b);
    return <>
      <strong>{t('بیشترین نیروی محوری در این لحظه', 'Largest axial force now')}</strong>
      <bdi dir="ltr" style={{ color: paint(peak.force) }}>{peak.force === 0 ? '0 kN' : `${peak.name} = ${signed(peak.force)} kN`}</bdi>
      <span>{t('وزن تک‌محور بین دو گره مجاور عرشه تقسیم می‌شود. در محل تکیه‌گاه، کل وزن مستقیم به زمین می‌رسد.', 'A single axle transfers weight to adjacent deck joints. Over a support the entire load goes directly to ground.')}</span>
      <bdi dir="ltr">R({nodes[0].name}) + R({nodes[roller].name}) = {number(left)} + {number(right)} = {total.toFixed(0)} kN</bdi>
    </>;
  }
  if (mode === 'sections') {
    const { top, bottom, web, remaining, error } = section;
    const chord = step === 1 ? top : step === 2 ? bottom : undefined;
    if (chord) return <>
      <strong>{t('لنگر حول گره', 'Moments about')} {nodes[chord.center].name}</strong>
      <span>{t('دو عضو دیگر از این نقطه می‌گذرند. خط‌چین، بازوی عمود نیروی عضو را نشان می‌دهد.', 'The other two lines of action meet here. The dashed segment marks the perpendicular arm.')}</span>
      <bdi dir="ltr">ΣM = {number(chord.moment)} + ({number(chord.arm, 3)}) F({chord.bar.name}) = 0</bdi>
      <bdi dir="ltr">F({chord.bar.name}) = {signed(chord.force)} kN</bdi>
    </>;
    if (step === 3) return <>
      <strong>{t('تعادل قائم و نیروی قطر', 'Vertical balance of the cut')}</strong>
      <span>{t('مؤلفهٔ قائم یال‌های شیب‌دار را هم در جمع وارد کنید.', 'Include the vertical components of sloping chords.')}</span>
      <bdi dir="ltr">ΣFy = {number(remaining)} + ({number(web.dir.y, 3)}) F({web.bar.name}) = 0</bdi>
      <bdi dir="ltr">F({web.bar.name}) = {signed(web.force)} kN</bdi>
    </>;
    return <>
      <strong>{step ? t('کنترل با روش گره‌ها', 'Check against joints') : t('جسم آزادِ بخش سایه‌دار', 'Free body of the shaded side')}</strong>
      <span>{step ? t('با عوض کردن سمت برش، جهت پیکان‌ها معکوس می‌شود و علامت نیرو ثابت می‌ماند.', 'Changing sides reverses the arrows and preserves the axial signs.') : t('برش از سه عضو می‌گذرد. ابتدا لنگر بگیرید و سپس نیروی قطر را با تعادل قائم پیدا کنید.', 'The cut crosses three members. Take moments first, then use vertical balance for the diagonal.')}</span>
      <bdi dir="ltr">{section.results.map(r => r.bar.name + (step ? ' = ' + signed(r.force) : '')).join('  ·  ')} {step ? 'kN' : ''}</bdi>
      {step > 0 && <bdi dir="ltr">max |ΔF| = {number(error, 6)} kN</bdi>}
    </>;
  }
  if (mode === 'cremona') {
    return <>
      <strong>{final ? t('بسته شدن چندضلعی نیروها', 'Force polygon closure')
        : joint ? t('ترسیم گره', 'Construct joint') + ' ' + nodes[joint.node].name : t('خط بار قائم', 'Vertical load line')}</strong>
      <span>{final ? t('عضوی را انتخاب کنید تا پاره‌خط متناظر آن را ببینید. طول پاره‌خط با اندازهٔ نیروی محوری متناسب است.', 'Select a member to trace its reciprocal segment. Its length is proportional to axial force.')
        : joint?.solved.length === 1 ? t('دو انتهای عضو معلوم‌اند. پاره‌خط بین آن‌ها را با عضو متناظر مقایسه کنید.', 'Both endpoints are known. Check that the closing segment is parallel to its member.')
        : joint ? t('از نقاط معلوم، خطوطی موازی اعضا بکشید. محل تقاطع، نقطهٔ جدید نمودار است. نقاط منطبق را با یک برچسب نشان می‌دهیم.', 'Draw parallels to the members from known points. Their intersection defines a new point. Coincident labels are grouped.')
        : t('از B به‌ترتیب بارها را از راست به چپ روی خط قائم پایین بروید. واکنش چپ شما را به A برمی‌گرداند.', 'Starting at B, step down by the loads from right to left. The left reaction returns you to A.')}</span>
      {final ? <bdi dir="ltr">max |ΔF| = {number(graphic.closure, 6)} kN</bdi>
        : joint ? joint.solved.map(i => {
          const { bar, force } = graphic.lines[i];
          return <bdi key={i} dir="ltr">{bar.name} ↔ {bar.left}–{bar.right} · {signed(force)} kN</bdi>;
        }) : <bdi dir="ltr">{number(right)} − {total} + {number(left)} = 0 kN</bdi>}
    </>;
  }
  if (!joint) return <>
    <strong>{t('تعادل کل خرپا', 'Support reactions')}</strong>
    <span>{t('حول مفصل سمت چپ لنگر بگیرید. سپس با تعادل قائم، واکنش مفصل را بیابید.', 'Take moments about the left pin, then use vertical equilibrium to find its reaction.')}</span>
    <bdi dir="ltr">R({nodes[roller].name}) = ({analysis.loads.slice(1, roller).map((p, i) => p + '×' + nodes[i + 1].x).join(' + ')}) / {span} = {number(right)} kN</bdi>
    <bdi dir="ltr">R({nodes[0].name}) = {total} − {number(moment / span)} = {number(left)} kN</bdi>
  </>;
  function jointEquation(axis: 'x' | 'y') {
    const known = joint.terms.filter(v => !joint.solved.includes(v.bar.index));
    const constant = equation([axis === 'y' ? external[joint.node] : 0, ...known.map(v => v[axis] * v.bar.force)]);
    const terms = joint.terms.filter(v => joint.solved.includes(v.bar.index) && v[axis]);
    return constant + terms.map(v =>
      (v[axis] < 0 ? ' − ' : ' + ') + (Math.abs(v[axis]) === 1 ? '' : number(Math.abs(v[axis]), 3)) + 'F(' + v.bar.name + ')'
    ).join('');
  }
  return <>
    <strong>{final ? t('کنترل نهایی در گره', 'Closing check at') : t('تعادل گره', 'Joint equilibrium')} {nodes[joint.node].name}</strong>
    <span>{final ? t('همهٔ نیروها معلوم‌اند. هر دو جمع باید صفر شوند.', 'All forces are known. Check both residuals.')
      : t('مجهول‌ها را کششی فرض کنید. جواب منفی یعنی عضو به گره فشار می‌آورد.', 'Assume tension. A negative result means the member pushes on the joint.')}</span>
    <bdi dir="ltr">ΣFx = {jointEquation('x')} ≈ 0</bdi>
    <bdi dir="ltr">ΣFy = {jointEquation('y')} ≈ 0</bdi>
    {joint.solved.length > 0 && <bdi dir="ltr">{joint.solved.map(i => bars[i].name + ' = ' + signed(bars[i].force)).join('  ·  ')} kN</bdi>}
  </>;
}
