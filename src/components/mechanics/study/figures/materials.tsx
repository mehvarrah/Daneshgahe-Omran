import { deflectionShape, rotatePlane } from '../../../../lib/mechanics/lesson_motion';
import { cyan, fmt, gold, mint, pale, red, Vector } from '../../studio/Drawing';
import { Bar, Beam, Datum, type Frame, Load, Pivot, Support, Text } from './Parts';

function tension({ topic, t, blue, steel }: Frame) {
  const stress = topic === 'ch01',
    strain = topic === 'ch02';
  const length = stress ? 178 : 154 + 52 * t;
  const h = stress ? 32 + 48 * t : 44;
  const x = 180 - length / 2,
    X = 180 + length / 2;
  const area = h * 10;
  return {
    fa: stress
      ? 'سطح مقطع را زیاد کن. نیروی کششی ۴۰ کیلونیوتن است.'
      : strain
        ? 'فاصلهٔ دو نشانه را مقایسه کن. تغییر طول بزرگ‌نمایی شده است.'
        : 'سختی محوری ۱۰۰ کیلونیوتن بر میلی‌متر است. افزایش طول بزرگ‌نمایی شده است.',
    en: stress
      ? 'Increase the area under a constant 40 kN tensile force.'
      : strain
        ? 'Compare the gauge marks. Extension is exaggerated.'
        : 'Axial stiffness is 100 kN/mm. Extension is exaggerated.',
    value: stress
      ? `A = ${fmt(area)} mm²   ·   σ = ${fmt(40000 / area)} MPa`
      : strain
        ? `ε = ${fmt(t * 2000)} µε`
        : `P = ${fmt(40 * t)} kN   ·   δ = ${fmt(0.4 * t, 3)} mm`,
    art: (
      <>
        <rect x={x} y={112 - h / 2} width={length} height={h} fill={blue} stroke={cyan} />
        {[x, X].map((i, n) => (
          <g key={i}>
            <rect x={i - 13} y={101 - h / 2} width="26" height={h + 22} rx="5" fill={steel} stroke={pale} />
            {[104, 120].map((y) => (
              <circle key={y} cx={i} cy={y} r={4} fill="#234365" stroke={pale} />
            ))}
            {stress || strain || t > 0.01 ? (
              <Vector
                x={i + (n ? 15 : -15)}
                y={112}
                X={i + (n ? 1 : -1) * (stress ? 68 : 16 + 48 * t)}
                Y={112}
              />
            ) : null}
            <Text x={i + (n ? 36 : -36)} y={100} color={gold}>
              P
            </Text>
          </g>
        ))}
        {stress ? (
          <>
            <path d={`M180 ${105 - h / 2}v${h + 14}`} stroke={gold} strokeDasharray="5 3" strokeWidth="3" />
            <Text x={180} y={49}>
              A
            </Text>
            <Text x={180} y={194}>
              σ = P / A
            </Text>
          </>
        ) : (
          <>
            {[-1, 1].map((n) => (
              <g key={n}>
                <path d={`M${180 + n * 45} 68V154`} stroke={pale} strokeDasharray="4 4" />
                <path d={`M${180 + n * length * 0.2922} 90V134`} stroke={mint} strokeWidth="4" />
              </g>
            ))}
            <Datum x={135} X={225} y={43} label="L₀" />
            <Datum x={180 - length * 0.2922} X={180 + length * 0.2922} y={164} label="L₀ + δ" />
          </>
        )}
      </>
    ),
  };
}
function curve({ topic, t, blue }: Frame) {
  const design = topic === 'ch04',
    n = 1.2 + 1.8 * t;
  const points = Array.from({ length: 101 }, (_, i) => [
    56 + i * 2.35,
    190 - Math.min(i, 30) * 4 - Math.max(0, i - 45) * 0.55,
  ]);
  const path = 'M' + points.map((pt) => pt.join(' ')).join('L');
  const [x, y] = design ? [56 + 70.5 / n, 190 - 120 / n] : points[Math.round(t * 100)];
  return {
    fa: design
      ? 'تنش تسلیم ۲۴۰ مگاپاسکال است. با افزایش ضریب اطمینان، تنش مجاز چه تغییری می‌کند؟'
      : 'روی منحنی شماتیک فولاد، پایان رفتار خطی را پیدا کن.',
    en: design
      ? 'Yield stress is 240 MPa. Increase the safety factor and compare the allowable stress.'
      : 'Locate the end of linear response on this idealized steel curve.',
    value: design ? `n = ${fmt(n, 2)}   ·   σₐ = ${fmt(240 / n)} MPa` : 'σ − ε',
    art: (
      <>
        <path d="M56 23V190H327" stroke={pale} strokeWidth="1.6" fill="none" />
        <Text x={35} y={37}>
          σ
        </Text>
        <Text x={320} y={215}>
          ε
        </Text>
        <path d={path + 'V190H56Z'} fill={blue} opacity=".22" />
        <path d={path} fill="none" stroke={cyan} strokeWidth="3.5" />
        <path d="M56 70H305" stroke={gold} strokeDasharray="5 5" />
        <Text x={31} y={73} color={gold}>
          σᵧ
        </Text>
        <path d={`M56 ${y}H${x}V190`} fill="none" stroke={mint} strokeDasharray="4 3" strokeWidth="2" />
        <circle cx={x} cy={y} r={11} fill={mint} opacity=".22" />
        <circle cx={x} cy={y} r={5} fill={mint} stroke={pale} />
        {design && (
          <Text x={30} y={y + 4} color={mint}>
            σₐ
          </Text>
        )}
      </>
    ),
  };
}
function bending(frame: Frame) {
  const { topic, t, steel, blue } = frame;
  if (topic === 'ch07') {
    const f = 0.2 + 0.6 * t;
    return {
      fa: 'بار ۴۰ کیلونیوتنی را روی تیر ۶ متری جابه‌جا کن. بیشترین لنگر در چه وضعیتی رخ می‌دهد؟',
      en: 'Move a 40 kN load on a 6 m beam. Where is the bending moment largest?',
      value: `Mₘₐₓ = ${fmt(40 * 6 * f * (1 - f))} kN·m`,
      art: <Beam {...frame} fraction={f} />,
    };
  }
  if (topic === 'ch09') {
    const v = 2 * t - 1,
      y = 118 + v * 80,
      w = 104 * (1 - v * v);
    return {
      fa: 'برای مقطع مستطیلی، تنش برشی روی محور خنثی بیشینه است.',
      en: 'Shear stress peaks at the neutral axis of a rectangle.',
      value: `τ / τₘₐₓ = ${fmt(1 - v * v, 2)}`,
      art: (
        <>
          <rect x="51" y="38" width="82" height="160" fill={blue} stroke={cyan} />
          <path d="M185 38Q393 118 185 198Z" fill={mint} fillOpacity=".15" stroke={mint} strokeWidth="2" />
          <path d="M34 118H320" stroke={pale} strokeDasharray="5 5" />
          <path d={`M51 ${y}H133`} stroke={gold} strokeWidth="5" />
          <path d={`M133 ${y}H185`} stroke={gold} strokeDasharray="3 3" />
          {w > 1 && <Vector x={185} y={y} X={185 + w} Y={y} />}
          <Text x={202 + w} y={y + 5} color={gold}>
            τ
          </Text>
        </>
      ),
    };
  }
  const fixed = topic === 'ch11',
    stress = topic === 'ch08';
  const sag = 43 * t;
  // Midspan point load, normalized elastic lines for pin-roller and fixed-fixed supports.
  const path = Array.from({ length: 65 }, (_, i) => {
    const u = i / 64,
      z = Math.min(u, 1 - u);
    return [52 + 256 * u, 102 + sag * (fixed ? 4 * z * z * (3 - 4 * z) : deflectionShape(u, false))];
  });
  const d = 'M' + path.map((pt) => pt.join(' ')).join('L');
  return {
    fa: stress
      ? 'در خمش مثبت، تار بالا فشرده و تار پایین کشیده می‌شود.'
      : fixed
        ? 'دو انتهای گیردار هنگام خمش نمی‌چرخند. خیز بزرگ‌نمایی شده است.'
        : 'شیب تیر را در وسط دهانه ببین. خیز بزرگ‌نمایی شده است.',
    en: stress
      ? 'Sagging compresses the top and stretches the bottom.'
      : fixed
        ? 'Both end rotations are zero. Deflection is magnified.'
        : 'Inspect the slope at midspan. Deflection is magnified.',
    value: stress ? 'σₓ = −My / I' : fixed ? 'δₘₐₓ = PL³ / 192EI' : 'δₘₐₓ = PL³ / 48EI',
    art: (
      <>
        <path d="M52 102H308" stroke={pale} strokeDasharray="5 4" />
        <path d={d} fill="none" stroke="#246eca" strokeWidth="16" strokeLinecap="round" />
        {stress &&
          [-1, 1].map((k) => (
            <path
              key={k}
              d={d}
              transform={`translate(0 ${k * 8})`}
              stroke={k === 1 ? mint : red}
              fill="none"
              strokeWidth="3"
            />
          ))}
        {[52, 308].map((x) =>
          fixed ? (
            <Bar key={x} x={x} y={63} X={x} Y={141} h={20} paint={steel} />
          ) : (
            <Support key={x} x={x} y={110} roller={x > 180} />
          ),
        )}
        <Load x={180} y={90 + sag} size={30 + t * 48} />
        {stress ? (
          <>
            <Text x={100} y={78} color={red}>
              σ &lt; 0
            </Text>
            <Text x={180} y={188} color={mint}>
              σ &gt; 0
            </Text>
          </>
        ) : (
          <>
            <path d={`M180 102v${sag}m-35 0h70`} stroke={mint} strokeWidth="2" />
            <Text x={180} y={138 + sag}>
              δ
            </Text>
          </>
        )}
      </>
    ),
  };
}
function transformation({ topic, t, blue }: Frame) {
  const strain = topic === 'ch13',
    angle = (t * Math.PI) / 2;
  const { normal, shear } = rotatePlane(100, 0, 0, angle);
  return {
    fa: strain
      ? 'راستای اندازه‌گیری کرنش را بچرخان و نقطهٔ متناظر را روی دایره ببین.'
      : 'با چرخش المان به اندازهٔ θ، شعاع دایرهٔ مور ۲θ می‌چرخد.',
    en: strain
      ? 'Rotate the strain gauge direction and follow the point on the circle.'
      : 'Rotate the element by θ. The radius turns by 2θ.',
    value: `θ = ${fmt(t * 90)}°   ·   ${strain ? 'εₓ′' : 'σₓ′'} = ${fmt(normal)} ${strain ? 'µε' : 'MPa'}`,
    art: (
      <>
        <path d="M15 118H158 M85 45V192 M174 118H341 M192 35V203" stroke="#719ac9" strokeWidth="1.4" />
        <g transform={`translate(85 118) rotate(${-90 * t})`}>
          <rect x="-38" y="-38" width="76" height="76" rx="3" fill={blue} stroke={cyan} />
          {strain &&
            [-2, -1, 0, 1, 2].map((n) => (
              <path key={n} d={`M-27 ${n * 10}h54`} stroke={pale} strokeWidth="3" />
            ))}
          <Vector x={0} y={0} X={63} Y={0} />
          <Text x={47} y={-13} color={gold}>
            x′
          </Text>
        </g>
        <circle cx="256" cy="118" r="64" stroke={cyan} strokeWidth="2.5" fill={cyan} fillOpacity=".07" />
        <path d={`M256 118L${192 + normal * 1.28} ${118 - shear * 1.28}`} stroke={gold} strokeWidth="3" />
        <circle cx={192 + normal * 1.28} cy={118 - shear * 1.28} r="5" fill={gold} />
        <Text x={192} y={24}>
          {strain ? 'γ/2' : 'τ'}
        </Text>
        <Text x={339} y={140}>
          {strain ? 'ε' : 'σ'}
        </Text>
        <Text x={256} y={214} color={gold}>
          2θ
        </Text>
      </>
    ),
  };
}
export function materialsFrame(frame: Frame) {
  const { topic, t, blue, steel } = frame;
  switch (topic) {
    case 'ch01':
    case 'ch02':
    case 'ch05':
      return tension(frame);
    case 'ch03':
    case 'ch04':
      return curve(frame);
    case 'ch06': {
      const theta = t * 1.32;
      return {
        fa: 'خط طولی روی شفت را هنگام پیچش دنبال کن. دوران بزرگ‌نمایی شده است.',
        en: 'Follow a surface line as the shaft twists. Rotation is magnified.',
        value: 'φ = TL / GJ',
        art: (
          <>
            <Bar x={56} y={52} X={56} Y={183} paint={steel} h={24} />
            <path d="M67 71H271V165H67Z" fill={blue} stroke={cyan} />
            <ellipse cx={271} cy={118} rx={30} ry={47} fill="#19538f" stroke={cyan} strokeWidth="2" />
            <path d="M68 118H301" stroke={pale} strokeDasharray="5 5" />
            {[-0.86, 0, 0.86].map((a) => (
              <polyline
                key={a}
                points={Array.from({ length: 33 }, (_, i) => {
                  const u = i / 32,
                    v = a + theta * u;
                  return `${67 + 204 * u + 30 * Math.cos(v)},${118 - 47 * Math.sin(v)}`;
                }).join(' ')}
                stroke={a === 0 ? gold : cyan}
                strokeWidth={a === 0 ? 3 : 1.4}
                fill="none"
              />
            ))}
            <path
              d={`M271 118l${30 * Math.cos(theta)} ${-47 * Math.sin(theta)}`}
              stroke={gold}
              strokeWidth="3"
            />
            <Pivot x={271} y={118} />
            <Text x={314} y={65} color={gold}>
              φ
            </Text>
          </>
        ),
      };
    }
    case 'ch07':
    case 'ch08':
    case 'ch09':
    case 'ch10':
    case 'ch11':
      return bending(frame);
    case 'ch12':
    case 'ch13':
      return transformation(frame);
    case 'ch14': {
      const p = 0.25 + t * 0.75;
      return {
        fa: 'شعاع ۲۵ برابر ضخامت جداره است. با افزایش فشار، تنش حلقوی را ببین.',
        en: 'Radius is 25 times the wall thickness. Increase pressure and observe hoop stress.',
        value: `p = ${fmt(p, 2)} MPa   ·   σθ = ${fmt(p * 25)} MPa`,
        art: (
          <g transform="translate(180 118)">
            <circle r="77" fill={blue} fillOpacity=".22" stroke={cyan} strokeWidth="3" />
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 30})`}>
                <Vector x={75 - 46 * p} y={0} X={75} Y={0} />
              </g>
            ))}
            <Text x={0} y={5} color={gold}>
              p
            </Text>
            {[-77, 77].map((x) => (
              <g key={x}>
                <Vector x={x} y={0} X={x} Y={-58 * p} color={mint} />
                <Vector x={x} y={0} X={x} Y={58 * p} color={mint} />
              </g>
            ))}
            <Text x={111} y={6} color={mint}>
              σθ
            </Text>
          </g>
        ),
      };
    }
    case 'ch15': {
      const e = 57 * t;
      return {
        fa: 'بار محوری را از مرکز مقطع دور کن. خمش هم ایجاد می‌شود.',
        en: 'Shift the axial force off center to introduce bending.',
        value: 'M = P · e',
        art: (
          <>
            <Bar x={64} y={36} X={64} Y={201} paint={steel} h={24} />
            <rect x="75" y="52" width="164" height="132" fill={blue} stroke={cyan} />
            <path d="M77 118H334" stroke={pale} strokeDasharray="6 4" />
            <Vector x={244} y={118 - e} X={324} Y={118 - e} />
            <Text x={313} y={104 - e} color={gold}>
              P
            </Text>
            <path d={`M264 118v${-e}`} stroke={mint} strokeWidth="2" />
            <Text x={279} y={136} color={mint}>
              e
            </Text>
          </>
        ),
      };
    }
    case 'ch16': {
      const d = 24 + 68 * t;
      return {
        fa: 'محور را موازی با محور مرکزی حرکت بده. سطح مقطع ثابت است.',
        en: 'Translate the axis parallel to the centroidal axis. Area stays fixed.',
        value: 'I = I꜀ + Ad²',
        art: (
          <>
            <rect x="108" y="26" width="144" height="144" fill={blue} stroke={cyan} />
            <path d="M42 98H318" stroke={pale} strokeDasharray="5 4" />
            <Pivot x={180} y={98} />
            <path d={`M42 ${98 + d}H318 M280 98v${d}`} stroke={gold} strokeWidth="2" />
            <Text x={296} y={103 + d / 2} color={gold}>
              d
            </Text>
            <Text x={65} y={89}>
              C
            </Text>
            <Text x={65} y={118 + d} color={gold}>
              x
            </Text>
          </>
        ),
      };
    }
  }
}
