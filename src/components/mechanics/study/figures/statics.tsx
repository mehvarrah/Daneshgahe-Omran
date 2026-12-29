import {
  computeBeamEquilibrium,
  computeFbdIntro,
  computeCompositeTCentroid,
  computeHollowBoxInertia,
  computeInclineFriction,
  computeRetainingWallStability,
  computeTrussForces,
  computeTwoForceFrame,
  computeVarignonMoment,
  computeVectorResultant2D,
  computeVirtualWorkEquilibrium,
} from '../../../../lib/mechanics/statics_diagram_math';
import { cyan, fmt, gold, mint, pale, red, Vector } from '../../studio/Drawing';
import { Bar, Beam, Datum, type Frame, Load, Pivot, Support, Text } from './Parts';

export function staticsFrame(frame: Frame) {
  const { topic, t, steel, blue, brass } = frame;
  const f = 0.2 + 0.6 * t;
  switch (topic) {
    case 'statics_fbd_intro':
    case 'equilibrium_beam_fbd': {
      const hanging = topic === 'statics_fbd_intro';
      const { T1_kN, T2_kN } = computeFbdIntro(40, f);
      const { Ay_kN, By_kN } = computeBeamEquilibrium(6, 6 * f, 40, 0);
      return {
        fa: hanging
          ? 'با جابه‌جایی وزن ۴۰ کیلونیوتنی، کشش کدام کابل بیشتر می‌شود؟'
          : 'بار ۴۰ کیلونیوتنی را به تکیه‌گاه راست نزدیک کن.',
        en: hanging
          ? 'Which cable carries more as the 40 kN weight moves?'
          : 'Move the 40 kN load toward the right support.',
        value: hanging
          ? `T₁ = ${fmt(T1_kN)}   ·   T₂ = ${fmt(T2_kN)} kN`
          : `Aᵧ = ${fmt(Ay_kN)}   ·   Bᵧ = ${fmt(By_kN)} kN`,
        art: <Beam {...frame} fraction={f} hanging={hanging} />,
      };
    }
    case 'vector_parallelogram': {
      const a = 20 + 95 * t;
      const { Rx_kN, Ry_kN, R_kN } = computeVectorResultant2D(6, 0, 5, a);
      const x = 88 + Rx_kN * 20,
        y = 181 - Ry_kN * 20;
      return {
        fa: 'زاویهٔ دو نیرو را بیشتر کن و طول برآیند را ببین.',
        en: 'Widen the angle and watch the resultant shorten.',
        value: `θ = ${fmt(a)}°   ·   R = ${fmt(R_kN, 2)} kN`,
        art: (
          <>
            <path d="M25 181H335 M88 210V26" stroke="#688db7" strokeWidth="1.5" />
            <path
              d={`M${x - 120} ${y}H${x}L208 181`}
              stroke={cyan}
              strokeDasharray="5 5"
              fill="none"
              strokeWidth="1.6"
            />
            <path
              d={`M125 181A37 37 0 0 0 ${88 + 0.37 * (x - 208)} ${181 + 0.37 * (y - 181)}`}
              stroke={pale}
              fill="none"
            />
            <Vector x={88} y={181} X={208} Y={181} />
            <Vector x={88} y={181} X={x - 120} Y={y} color={cyan} />
            <Vector x={88} y={181} X={x} Y={y} color={mint} />
            <Pivot x={88} y={181} />
            <Text x={149} y={206} color={gold}>
              6 kN
            </Text>
            <Text x={x - 120} y={y - 14} color={cyan}>
              5 kN
            </Text>
            <Text x={x} y={y - 14} color={mint}>
              R
            </Text>
          </>
        ),
      };
    }
    case 'moment_varignon_couple': {
      const d = 1 + 3 * t,
        x = 64 + 57 * d,
        { M_O_kNm } = computeVarignonMoment(d, 0, 0, -10);
      return {
        fa: 'نیروی ثابت را از محور دور کن. گشتاور ساعت‌گرد است.',
        en: 'Move the same force away from O. The moment is clockwise.',
        value: `d = ${fmt(d, 2)} m   ·   Mₒ = ${fmt(M_O_kNm)} kN·m`,
        art: (
          <>
            <path d="M21 164A50 50 0 0 1 98 102" fill="none" stroke={mint} strokeWidth="3" />
            <path d="M103 108L88 104L99 94Z" fill={mint} />
            <Bar x={64} y={139} X={310} Y={139} paint={blue} h={25} />
            <Pivot x={64} y={139} />
            <Text x={64} y={174}>
              O
            </Text>
            <Load x={x} y={122} size={65} label="10 kN" />
            <path d={`M${x} 125V195`} stroke={gold} strokeDasharray="3 4" />
            <Datum x={64} X={x} y={195} label="d" />
          </>
        ),
      };
    }
    case 'truss_joint_section': {
      const h = 2 + 2 * t,
        y = 174 - h * 28,
        { F_AC_kN, F_AD_kN } = computeTrussForces(40, 8, h);
      return {
        fa: 'ارتفاع خرپا را تغییر بده. علامت منفی یعنی فشار.',
        en: 'Change the truss height. Negative force means compression.',
        value: `AC = ${fmt(F_AC_kN)}   ·   AD = ${fmt(F_AD_kN)} kN`,
        art: (
          <>
            <Bar x={68} y={174} X={292} Y={174} paint={blue} />
            <Bar x={180} y={174} X={180} Y={y} paint={steel} h={8} />
            {[68, 292].map((x) => (
              <g key={x}>
                <Bar x={x} y={174} X={180} Y={y} paint={brass} />
                <Support x={x} y={174} roller={x > 180} />
              </g>
            ))}
            <Pivot x={180} y={y} />
            <Pivot x={180} y={174} />
            <Load x={180} y={y - 10} size={20} label="40 kN" />
            <Text x={30} y={164}>
              A
            </Text>
            <Text x={330} y={164}>
              B
            </Text>
            <Text x={205} y={y}>
              C
            </Text>
            <Text x={180} y={195}>
              D
            </Text>
          </>
        ),
      };
    }
    case 'frame_two_force_member': {
      const { loadPos_m, F_BC_comp_kN } = computeTwoForceFrame(30, f);
      return {
        fa: 'بار را به انتهای بازو ببر و فشار مهاربند را مقایسه کن.',
        en: 'Move the load out and compare compression in the brace.',
        value: `a = ${fmt(loadPos_m, 2)} m   ·   BC = ${fmt(F_BC_comp_kN)} kN`,
        art: (
          <>
            <Bar x={48} y={40} X={48} Y={208} paint={steel} h={24} />
            <Bar x={64} y={190} X={304} Y={82} paint={brass} />
            <Bar x={64} y={82} X={304} Y={82} paint={blue} h={20} />
            <Pivot x={64} y={82} />
            <Pivot x={304} y={82} />
            <Pivot x={64} y={190} />
            <Text x={23} y={87}>
              A
            </Text>
            <Text x={329} y={87}>
              B
            </Text>
            <Text x={23} y={195}>
              C
            </Text>
            <Load x={64 + 240 * f} y={69} size={34} label="30 kN" />
          </>
        ),
      };
    }
    case 'friction_incline_wedge': {
      const a = 10 + 30 * t,
        { willSlip } = computeInclineFriction(a, 0.5),
        r = (a * Math.PI) / 180;
      return {
        fa: willSlip
          ? 'اصطکاک ایستایی برای جلوگیری از لغزش کافی نیست.'
          : 'شیب را زیاد کن تا به آستانهٔ لغزش برسی.',
        en: willSlip
          ? 'Static friction can no longer prevent slip.'
          : 'Raise the slope toward impending slip.',
        value: `μₛ = 0.5   ·   θ = ${fmt(a)}°`,
        art: (
          <g transform="translate(180 107)">
            <g transform={`rotate(-${a})`}>
              <Bar x={-134} y={33} X={134} Y={33} h={14} paint={steel} />
              <rect x="-34" y="-25" width="68" height="50" rx="5" fill={blue} stroke={cyan} />
              <path d="M-25 -16L25 16M-25 16L25 -16" stroke="#acdfff" opacity=".55" />
              <Vector x={0} y={0} X={0} Y={-76 * Math.cos(r)} color={mint} />
              <Text x={-16} y={-62} color={mint}>
                N
              </Text>
              {!willSlip && (
                <>
                  <Vector x={0} y={0} X={76 * Math.sin(r)} Y={0} color={cyan} />
                  <Text x={48} y={4} color={cyan}>
                    fₛ
                  </Text>
                </>
              )}
              {willSlip && (
                <>
                  <Vector x={-40} y={0} X={-94} Y={0} color={red} />
                  <Text x={-74} y={-10} color={red}>
                    a
                  </Text>
                </>
              )}
            </g>
            <Vector x={0} y={0} X={0} Y={76} />
            <Pivot x={0} y={0} />
            <Text x={18} y={79} color={gold}>
              W
            </Text>
          </g>
        ),
      };
    }
    case 'statics_centroid_distributed':
    case 'statics_moment_inertia': {
      const box = topic === 'statics_moment_inertia';
      const { yBar_mm, bf_mm } = computeCompositeTCentroid(50 + t * 130),
        { Ix_mm4, H_mm } = computeHollowBoxInertia(120 + t * 120);
      const y = box ? 118 : 204 - 1.4 * yBar_mm,
        h = H_mm * 0.72;
      return {
        fa: box
          ? 'با افزایش ارتفاع، ممان دوم سطح چه تغییری می‌کند؟'
          : 'بال مقطع را پهن کن و جابه‌جایی مرکز سطح را ببین.',
        en: box
          ? 'How does depth affect the second moment of area?'
          : 'Widen the flange and track the centroid.',
        value: box
          ? `H = ${fmt(H_mm)} mm   ·   Iₓ = ${fmt(Ix_mm4 / 1e4)} cm⁴`
          : `b = ${fmt(bf_mm)} mm   ·   ȳ = ${fmt(yBar_mm)} mm`,
        art: (
          <>
            {box ? (
              <path
                d={`M144 ${118 - h / 2}h72v${h}h-72Z M158.4 ${139.6 - h / 2}h43.2v${h - 43.2}h-43.2Z`}
                fillRule="evenodd"
                fill={blue}
                stroke={cyan}
                strokeWidth="1.5"
              />
            ) : (
              <>
                <rect x="166" y="64" width="28" height="140" fill={blue} stroke={cyan} />
                <rect
                  x={180 - bf_mm * 0.7}
                  y="36"
                  width={bf_mm * 1.4}
                  height="28"
                  fill={brass}
                  stroke={gold}
                />
              </>
            )}
            <path d={`M34 ${y}H316 M180 14V220`} stroke={pale} strokeDasharray="7 4" strokeWidth="1.4" />
            <Pivot x={180} y={y} />
            <Text x={205} y={y - 10}>
              C
            </Text>
            <Text x={326} y={y + 4}>
              x
            </Text>
          </>
        ),
      };
    }
    case 'statics_virtual_work': {
      const a = 24 + 45 * t,
        r = (a * Math.PI) / 180,
        x = 53 + 184 * Math.cos(r),
        y = 199 - 184 * Math.sin(r);
      const { P_kN } = computeVirtualWorkEquilibrium(a);
      return {
        fa: 'برای میله با وزن ۲۰ کیلونیوتن، زاویه را تغییر بده و نیروی تعادل را ببین.',
        en: 'Change the angle of the 20 kN bar to find the balancing force.',
        value: `θ = ${fmt(a)}°   ·   P = ${fmt(P_kN)} kN`,
        art: (
          <>
            <path d="M44 14V208H328" fill="none" stroke="#9bb6d2" strokeWidth="5" />
            <Bar x={53} y={y} X={x} Y={199} paint={blue} />
            <Pivot x={53} y={y} />
            <Pivot x={x} y={199} />
            <Vector x={(53 + x) / 2} y={(y + 199) / 2} X={(53 + x) / 2} Y={(y + 199) / 2 + 50} />
            <Text x={(53 + x) / 2 - 19} y={(y + 199) / 2 + 35} color={gold}>
              W
            </Text>
            <Vector x={x + P_kN * 4 + 10} y={199} X={x + 10} Y={199} color={mint} />
            <Text x={x + 28} y={184} color={mint}>
              P
            </Text>
          </>
        ),
      };
    }
    case 'statics_load_path': {
      const { B_m, fsSlide } = computeRetainingWallStability(1.5 + 1.8 * t),
        w = B_m * 40;
      return {
        fa: 'عرض دیوار وزنی را زیاد کن و ضریب اطمینان لغزش را بسنج.',
        en: 'Widen the gravity wall and compare sliding safety factors.',
        value: `B = ${fmt(B_m, 2)} m   ·   FS = ${fmt(fsSlide, 2)}`,
        art: (
          <>
            <path d="M234 32H334V192H234Z" fill="#795326" opacity=".44" />
            <path d="M234 32L302 192H234Z" fill={gold} opacity=".35" />
            {[1, 2, 3, 4, 5].map((i) => (
              <Vector key={i} x={234 + i * 13} y={32 + i * 31} X={234} Y={32 + i * 31} />
            ))}
            <rect x={230 - w} y="32" width={w} height="160" fill={steel} stroke={pale} />
            <Vector x={230 - w / 2} y={82} X={230 - w / 2} Y={82 + w * 0.66} color={mint} />
            <Text x={230 - w / 2} y={70} color={mint}>
              W
            </Text>
            <Bar x={40} y={196} X={333} Y={196} h={6} paint={blue} />
            <Datum x={230 - w} X={230} y={206} label="B" />
          </>
        ),
      };
    }
  }
}
