import type { TrussUnit } from '../../../data/faculties/fac01/truss_reading';
import { analyse, truckLoads } from '../../../lib/mechanics/truss/analysis';
import { trusses } from '../../../lib/mechanics/truss/models';
import { Arrow, Truck } from './Drawings';
import { kind, number, signed, type Translate } from './display';

const blue = 'var(--ce-blue)', red = 'var(--tr-red)', gold = 'var(--tr-gold)', green = 'var(--ce-ok)';
const ink = 'var(--ce-ink)';
const bridge = trusses.lesson;
const axleDistances = [5, 6, 7];
export const axlePosition = (index: number) => axleDistances[index] / bridge.span;

function bridgeCase(index?: number) {
  const loads = index === undefined ? [0, ...bridge.defaults, 0] : truckLoads(bridge, axlePosition(index), 80);
  const a = analyse(bridge, loads);
  return { loads, a, diagonal: a.bars.find(b => b.name === 'BF')! };
}

const fixed = bridgeCase();
const moving = axleDistances.map((_, i) => bridgeCase(i));

function Joint({ x, y, support }: { x: number; y: number; support?: 'pin' | 'roller' }) {
  return <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth="2" fill="var(--ce-paper)">
    {support && <>
      <path d="M0 1L-10 14H10Z" />
      {support === 'roller' && [-5, 5].map(dx => <circle key={dx} cx={dx} cy="17" r="2.5"/>)}
      <path d={support === 'pin' ? 'M-15 17H15' : 'M-15 22H15'}/>
    </>}
    <circle r="6" /><circle r="1.5" fill={ink}/>
  </g>;
}

function Member({ d, color = blue }: { d: string; color?: string }) {
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={color} strokeWidth="7" />
    <path d={d} stroke="white" opacity=".35" strokeWidth="1.5" transform="translate(0,-1.5)"/>
  </g>;
}

function Panel({ braced }: { braced: boolean }) {
  // Both pin-ended uprights keep the same length as the mechanism sways.
  const shift = braced ? 0 : 44;
  const y = 172 - Math.sqrt(110 ** 2 - shift ** 2);
  return <>
    <path className="tr-guide" d="M70 172V62H260V172"/>
    <path d={`M70 172 L${70 + shift} ${y} h190 L260 172Z`} fill={blue} fillOpacity=".08"/>
    <Member d={`M70 172 L${70 + shift} ${y} h190 L260 172Z`}/>
    {braced ? <Member d="M70 172L260 62" color={green}/> :
      <path d="M70 172L304 71" stroke={red} strokeWidth="2" strokeDasharray="5 6" />}
    <Arrow x={shift + 13} y={y} dx={46} dy={0} color={gold}/>
    <text x={shift + 34} y={y - 12} fill={gold}>P</text>
    <Joint x={70} y={172} support="pin"/><Joint x={260} y={172} support="roller"/>
    <Joint x={70 + shift} y={y}/><Joint x={260 + shift} y={y}/>
    <text x={165 + shift} y={y - 21}>m = {braced ? 5 : 4}</text>
  </>;
}

function Axial({ compression, t }: { compression: boolean; t: Translate }) {
  const c = compression ? red : blue;
  return <>
    <text x="180" y="27">{t('نیروهای وارد بر میله', 'Forces on the bar')}</text>
    <Member d="M112 65H248" color={c}/>
    {[112, 248].map((x, i) => {
      const dx = (i ? 1 : -1) * (compression ? -1 : 1);
      return <g key={x}>
        <Joint x={x} y={65}/><Joint x={x} y={162}/>
        <Arrow x={x + (i ? 1 : -1) * (compression ? 64 : 10)} y={65} dx={dx * 54} dy={0} color={c}/>
        <Arrow x={x - dx * 10} y={162} dx={-dx * 54} dy={0} color={c}/>
        <text x={x} y="187">{i ? 'B' : 'A'}</text>
      </g>;
    })}
    <path d="M22 100H338" className="tr-guide"/>
    <text x="180" y="127">{t('نیروهای میله بر گره‌ها', 'Forces on the pins')}</text>
    <text x="180" y="86" fill={c}>{compression ? 'N < 0' : 'N > 0'}</text>
  </>;
}

function Zero({ bottom }: { bottom: boolean }) {
  return <>
    <Member d="M40 147L180 42L320 147H40" color={ink}/>
    <Member d="M180 42V147" color={bottom ? blue : 'var(--ce-quiet)'}/>
    <Joint x={40} y={147} support="pin"/><Joint x={320} y={147} support="roller"/>
    <Joint x={180} y={42}/><Joint x={180} y={147}/>
    <text x="22" y="143">A</text><text x="338" y="143">B</text>
    <text x="163" y="37">C</text><text x="164" y="170">D</text>
    <Arrow x={180} y={bottom ? 156 : 6} dx={0} dy={bottom ? 36 : 27} color={gold}/>
    <text x="220" y={bottom ? 186 : 25} fill={gold}>24 kN</text>
    <text x="230" y="102" fill={bottom ? blue : ink}>{bottom ? '+24 kN' : '0 kN'}</text>
  </>;
}

function Pin({ actual }: { actual: boolean }) {
  return <>
    <path className="tr-guide" d="M106 102H210V24Z"/>
    <text x="158" y="120">4</text><text x="223" y="70">3</text><text x="148" y="48">5</text>
    <Arrow x={106} y={184} dx={0} dy={-72} color={green}/>
    <text x="70" y="166" fill={green}>30 kN</text>
    <Arrow x={116} y={102} dx={154} dy={0} color={blue}/>
    <text x="301" y="106" fill={blue}>{actual ? '40 kN' : 'AB'}</text>
    <Arrow x={actual ? 210 : 114} y={actual ? 24 : 96} dx={actual ? -96 : 96} dy={actual ? 72 : -72} color={actual ? red : blue}/>
    <text x="248" y="27" fill={actual ? red : blue}>{actual ? '50 kN' : 'AE'}</text>
    <Joint x={106} y={102}/><text x="88" y="97">A</text>
  </>;
}

function Transfer({ lower }: { lower: boolean }) {
  return <>
    <Joint x={161} y={109}/><text x="146" y="94">{lower ? 'B' : 'E'}</text>
    {lower ? <>
      <Arrow x={151} y={109} dx={-106} dy={0} color={blue}/><text x="70" y="96">AB · 40</text>
      <Arrow x={161} y={99} dx={0} dy={-69} color={blue}/><text x="119" y="32">BE · 30</text>
      <Arrow x={161} y={119} dx={0} dy={69} color={gold}/><text x="190" y="183" fill={gold}>36</text>
      <Arrow x={171} y={109} dx={120} dy={0} color={blue}/><text x="279" y="130">BC · 32</text>
      <Arrow x={169} y={103} dx={96} dy={-72} color={blue}/><text x="296" y="31">BF · 10</text>
    </> : <>
      <Arrow x={65} y={181} dx={88} dy={-66} color={red}/><text x="63" y="154">AE · 50</text>
      <Arrow x={282} y={109} dx={-111} dy={0} color={red}/><text x="256" y="96">EF · 40</text>
      <Arrow x={161} y={119} dx={0} dy={70} color={blue}/><text x="205" y="183">BE · 30</text>
      <path className="tr-guide" d="M65 181V109H153"/>
      <text x="104" y="94">40</text><text x="46" y="141">30</text>
    </>}
    <text x="321" y="189">kN</text>
  </>;
}

function Bridge({ cut, index }: { cut: boolean; index?: number }) {
  const x = (n: number) => 36 + n * 24;
  const y = (n: number) => 122 - n * 24;
  const axle = index === undefined ? undefined : axleDistances[index];
  const { loads, a, diagonal } = index === undefined ? fixed : moving[index];
  return <>
    {cut && <rect x="8" y="22" width="172" height="172" rx="8" fill={blue} fillOpacity=".09"/>}
    {a.bars.map(({ u, v, name }) => {
      const from = bridge.nodes[u], to = bridge.nodes[v];
      const highlight = name === 'BF' && axle !== undefined;
      return <g key={name} opacity={cut && (from.x > 6 || to.x > 6) ? .18 : 1}>
        <Member d={`M${x(from.x)} ${y(from.y)}L${x(to.x)} ${y(to.y)}`}
          color={highlight ? diagonal.force < 0 ? red : diagonal.force > 0 ? blue : 'var(--ce-quiet)' : ink}/>
      </g>;
    })}
    {cut && <>
      <path className="tr-guide" d="M180 20V192M228 50V122" />
      <text x="262" y="92">3 m</text>
      <Arrow x={132} y={50} dx={67} dy={0} color={blue}/>
      <Arrow x={132} y={122} dx={68} dy={0} color={blue}/>
      <Arrow x={140} y={116} dx={56} dy={-42} color={blue}/>
      <circle cx="228" cy="50" r="12" stroke={gold} fill="none" strokeWidth="3" />
    </>}
    {bridge.nodes.map((n, i) => <g key={n.name} opacity={cut && n.x > 6 && i !== 5 ? .3 : 1}>
      <Joint x={x(n.x)} y={y(n.y)} support={i === 0 ? 'pin' : i === 3 ? 'roller' : undefined}/>
      <text x={x(n.x) + (i === 3 ? 17 : -16)} y={y(n.y) + (i === 1 || i === 2 ? 18 : -10)}>{n.name}</text>
      {loads[i] > 0 && (!cut || n.x < 6) && <>
        <Arrow x={x(n.x)} y={131} dx={0} dy={38} color={gold}/>
        <text x={x(n.x)} y="189" fill={gold}>{number(loads[i])}</text>
      </>}
      {(i === 0 || (i === 3 && !cut)) && <>
        <Arrow x={x(n.x)} y={173} dx={0} dy={-25} color={green}/>
        <text x={x(n.x)} y="189" fill={green}>{number(i ? a.right : a.left)}</text>
      </>}
    </g>)}
    {axle !== undefined && <>
      <Truck x={x(axle)} y={116} />
      <text x="180" y="20" fill={diagonal.force < 0 ? red : blue}>BF = {signed(diagonal.force)} kN</text>
    </>}
    {axle === undefined && !cut && <text x="180" y="22">3 × 4 m</text>}
  </>;
}

function ForceTriangle() {
  return <>
    <path d="M100 164L260 44V164Z" fill={blue} opacity=".08"/>
    <Arrow x={260} y={164} dx={0} dy={-120} color={green}/>
    <Arrow x={260} y={44} dx={-160} dy={120} color={red}/>
    <Arrow x={100} y={164} dx={160} dy={0} color={blue}/>
    <text x="260" y="29">A</text><text x="274" y="170">D</text><text x="85" y="170">1</text>
    <text x="183" y="187" fill={blue}>AB · 20 mm</text>
    <text x="300" y="112" fill={green}>15 mm</text>
    <text transform="translate(171,93) rotate(-36.87)" fill={red}>AE · 25 mm</text>
  </>;
}

export function TrussFigure({ unit, t, state, onChange }: {
  unit: TrussUnit; t: Translate; state: number; onChange: (value: number) => void;
}) {
  const alternate = state === 1;
  let drawing, caption: string, controls: string[] = [];
  switch (unit.id) {
    case 'shape':
      drawing = <Panel braced={alternate}/>;
      controls = [t('بدون قطر', 'Unbraced'), t('با قطر', 'Braced')];
      caption = alternate ? t('قطر، فاصلهٔ دو گوشه را ثابت نگه می‌دارد.', 'The diagonal fixes the distance between opposite corners.') : t('خط‌چین‌های عمودی جای اولیهٔ ضلع‌ها را نشان می‌دهند. خط‌چین قرمز فاصلهٔ دو گوشه را نشان می‌دهد و عضو سازه نیست.', 'Vertical dashes mark the original sides. The dashed red line measures the changing corner distance and carries no force.');
      break;
    case 'axial':
      drawing = <Axial compression={alternate} t={t}/>;
      controls = [t('کشش', 'Tension'), t('فشار', 'Compression')];
      caption = t('در هر اتصال، پیکان بالا و پایین خلاف جهت یکدیگرند.', 'At each connection the upper and lower arrows point in opposite directions.');
      break;
    case 'zero':
      drawing = <Zero bottom={alternate}/>;
      controls = [t('بار در رأس', 'Apex load'), t('بار در گره D', 'Load at D')];
      caption = alternate ? t('اکنون عضو قائم کل بار گره پایین را تحمل می‌کند.', 'The vertical now carries the entire lower joint load.') : t('دو عضو افقی هیچ مؤلفهٔ قائمی ندارند.', 'The two horizontal bars have no vertical component.');
      break;
    case 'reactions':
      drawing = <Bridge cut={false}/>;
      caption = t('بارها نارنجی و واکنش‌ها سبزند. همهٔ نیروها بر حسب کیلونیوتن‌اند.', 'Loads are amber and reactions are green. All forces are in kN.');
      break;
    case 'pin':
      drawing = <Pin actual={alternate}/>;
      controls = [t('فرض کشش', 'Assume tension'), t('جهت واقعی', 'Actual directions')];
      caption = alternate ? t('نیروی ۵۰ کیلونیوتنی به سوی گره است. عضو مایل فشاری است.', 'The 50 kN force points into the joint. The inclined bar is compressed.') : t('مجهول‌ها از گره دور می‌شوند. مثلث خط‌چین شیب عضو را نشان می‌دهد.', 'Unknowns point away from the pin. The dashed triangle gives the slope.');
      break;
    case 'transfer':
      drawing = <Transfer lower={alternate}/>;
      controls = [t('گره E', 'Joint E'), t('گره B', 'Joint B')];
      caption = t('جهت واقعی پیکان‌ها را مقایسه کنید. نیروی عضو BE در هر دو گره ۳۰ کیلونیوتن است.', 'Compare the actual arrow directions. BE carries 30 kN at both ends.');
      break;
    case 'section':
      drawing = <Bridge cut/>;
      caption = t('پیکان‌های آبی فرض کشش‌اند. حول F فقط یال پایین بازوی غیرصفر دارد.', 'Blue arrows assume tension. Of the three cut bars only the bottom chord has a moment arm about F.');
      break;
    case 'graphic':
      drawing = <ForceTriangle/>;
      caption = t('مثلث نیروهای گره چپ با مقیاس فرضی ۲ کیلونیوتن بر میلی‌متر روی کاغذ.', 'Force triangle of the left pin at a paper scale of 2 kN per millimetre.');
      break;
    case 'moving': {
      const force = moving[state].diagonal.force;
      drawing = <Bridge cut={false} index={state}/>;
      controls = axleDistances.map(x => x + ' m');
      caption = t(
        `فاصله از A برابر ${axleDistances[state]} متر است. نیروی قطر BF برابر ${number(Math.abs(force))} کیلونیوتن (${kind(force, t)}) است.`,
        `At ${axleDistances[state]} m from A, BF carries ${number(Math.abs(force))} kN (${kind(force, t).toLowerCase()}).`
      );
      break;
    }
  }
  return <figure className="tr-figure">
    <svg viewBox="0 0 360 207" direction="ltr" role="img" aria-label={caption}>{drawing}</svg>
    {controls.length > 0 && <div className="tr-toggle" dir={unit.id === 'moving' ? 'ltr' : undefined}>
      {controls.map((label, i) => <button type="button" key={i} aria-pressed={i === state} onClick={() => onChange(i)}>{label}</button>)}
    </div>}
    <figcaption aria-live="polite">{caption}</figcaption>
  </figure>;
}
