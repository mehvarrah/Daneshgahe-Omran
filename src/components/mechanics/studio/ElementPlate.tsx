import type { AnimSceneKind } from '../../../data/lesson_storyboards';
import type { NativeModuleSpec } from '../../../data/module_specs';
import type { Inputs } from '../../../lib/mechanics/lesson_motion';
import { Text, Datum } from '../study/figures/Parts';
import { Drawing, Vector, cyan, mint, pale, gold, fmt, red } from './Drawing';

type Props = {
  spec: NativeModuleSpec;
  p: Inputs;
  phase: number;
  fa: boolean;
  reveal?: boolean;
  scene: AnimSceneKind;
};
export function DirectShearPlate({ spec, p, phase, scene, fa, reveal = true }: Props) {
  const [area, stress] = spec.fields.map((field) => field.compute(p));
  const k = phase * phase * (3 - 2 * phase);
  const cut = scene === 'shear_cut' || scene === 'live_lab';
  const dim = scene === 'stress_profile';
  const slide = scene === 'overview' ? k * 19 : 0,
    gap = scene === 'fbd_forces' ? k * 40 : 0;
  const w = p.b * 2,
    h = p.t * 2;
  const a = 20 + 30 * k;
  return (
    <Drawing title={fa ? 'تنش برشی میانگین روی سطح مستطیلی' : 'Average shear stress on a rectangular plane'}>
      {(steel, blue) => (
        <>
          <Text x={180} y={24} color={gold}>
            P = {p.P} kN
          </Text>
          {cut ? (
            <g>
              <rect x={180 - w / 2} y={104 - h / 2} width={w} height={h} fill={blue} stroke={cyan} />
              <rect x={180 - w / 2} y={104 - h / 2} width={w * k} height={h} fill={mint} opacity=".35" />
              <Datum x={180 - w / 2} X={180 + w / 2} y={120 + h / 2} label={`b = ${p.b} mm`} />
              <Text x={219 + w / 2} y={109}>
                t = {p.t} mm
              </Text>
            </g>
          ) : scene === 'wedge_fbd' ? (
            <g>
              <rect x="132" y="66" width="96" height="96" fill={blue} stroke={cyan} />
              <Vector x={180 - a / 2} y={54} X={180 + a / 2} Y={54} />
              <Vector x={180 + a / 2} y={174} X={180 - a / 2} Y={174} />
              <Vector x={120} y={114 - a / 2} X={120} Y={114 + a / 2} color={mint} />
              <Vector x={240} y={114 + a / 2} X={240} Y={114 - a / 2} color={mint} />
              <Text x={180} y={120}>
                τₓᵧ = τᵧₓ
              </Text>
            </g>
          ) : (
            <>
              <rect
                x={96 + slide}
                y={70 - gap / 2}
                width="168"
                height="43"
                rx="4"
                fill={blue}
                stroke={cyan}
              />
              <rect
                x={96 - slide}
                y={117 + gap / 2}
                width="168"
                height="43"
                rx="4"
                fill={steel}
                stroke={pale}
              />
              <path d="M56 115H304" stroke={red} strokeDasharray="6 4" strokeWidth="2" />
              <Vector x={266 + slide} y={102 - gap / 2} X={320 + slide} Y={102 - gap / 2} />
              <Vector x={94 - slide} y={128 + gap / 2} X={40 - slide} Y={128 + gap / 2} />
              {dim
                ? [107, 140, 173, 206, 239].map((x) => (
                    <g key={x}>
                      <Vector x={x + 21} y={103} X={x + 15 - 15 * k} Y={103} color={mint} />
                      <Vector x={x} y={127} X={x + 6 + 15 * k} Y={127} color={mint} />
                    </g>
                  ))
                : gap > 0 && (
                    <>
                      <Vector x={206} y={113 - gap / 2} X={154} Y={113 - gap / 2} color={mint} />
                      <Vector x={154} y={117 + gap / 2} X={206} Y={117 + gap / 2} color={mint} />
                    </>
                  )}
              <Text x={180} y={62 - gap / 2}>
                {reveal ? `A = ${fmt(area)} mm²` : `b = ${p.b} mm · t = ${p.t} mm`}
              </Text>
            </>
          )}
          <Text x={180} y={216} color={mint}>
            {reveal ? `τ = P / A = ${fmt(stress)} MPa` : 'τ = ?'}
          </Text>
        </>
      )}
    </Drawing>
  );
}

export function SpherePlate({ spec, p, phase, scene, fa, reveal = true }: Props) {
  const [sigma, tau] = spec.fields.map((field) => field.compute(p));
  const k = phase * phase * (3 - 2 * phase);
  const thin = p.r / p.t >= 10;
  const r = 64 + 6 * k;
  const cut = scene === 'vessel_cut' || scene === 'fbd_forces';
  return (
    <Drawing title={fa ? 'تنش‌های غشایی پوستهٔ کروی' : 'Spherical shell membrane stresses'}>
      {(_, blue) => (
        <>
          <Text x={180} y={22} color={gold}>
            p = {p.p} MPa · r/t = {fmt(p.r / p.t)}
          </Text>
          {scene === 'mohr_build' ? (
            <>
              <path d="M63 117H301M108 45V189" stroke={pale} />
              <circle
                cx="180"
                cy="117"
                r="72"
                pathLength="1"
                strokeDasharray={`${k} 1`}
                transform="rotate(-90 180 117)"
                stroke={cyan}
                strokeWidth="3"
                fill="none"
              />
              <path d="M180 117V45" stroke={gold} strokeDasharray="4 3" strokeWidth="2" />
              <circle cx="252" cy="117" r="4" fill={mint} />
              <Text x={75} y={136}>
                σ₃ = 0
              </Text>
              <Text x={294} y={136}>
                σ₁ = σ₂
              </Text>
              <Text x={202} y={92} color={gold}>
                τ
              </Text>
            </>
          ) : cut ? (
            <>
              <path d="M89 133A91 91 0 0 1 271 133" fill={blue} stroke={cyan} strokeWidth="5" />
              <ellipse cx="180" cy="133" rx="91" ry="17" stroke={mint} fill="#112d4d" strokeWidth="4" />
              <Vector x={180} y={128} X={180} Y={scene === 'vessel_cut' ? 64 : 95 - 38 * k} />
              <Text x={215} y={94} color={gold}>
                pπr²
              </Text>
              {[89, 271].map((x) => (
                <Vector
                  key={x}
                  x={x}
                  y={136}
                  X={x}
                  Y={scene === 'vessel_cut' ? 152 + 32 * k : 178}
                  color={mint}
                />
              ))}
              <Text x={180} y={183} color={mint}>
                σ · 2πrt
              </Text>
            </>
          ) : scene === 'stress_profile' ? (
            <>
              <rect x="127" y="60" width="106" height="106" fill="none" stroke={pale} strokeDasharray="4 4" />
              <rect
                x={127 - k * 12}
                y={60 - k * 12}
                width={106 + 24 * k}
                height={106 + 24 * k}
                fill={blue}
                fillOpacity=".55"
                stroke={cyan}
              />
              {[0, 90, 180, 270].map((n) => (
                <g key={n} transform={`rotate(${n} 180 113)`}>
                  <Vector x={233 + 12 * k} y={113} X={250 + 12 * k} Y={113} color={mint} />
                </g>
              ))}
              <Text x={180} y={119}>
                ε₁ = ε₂
              </Text>
            </>
          ) : (
            <g transform="translate(180 114)">
              <circle r={r} fill={blue} stroke={cyan} strokeWidth={Math.min(11, 2 + (p.t * 75) / p.r)} />
              <ellipse rx={r} ry="18" stroke={pale} fill="none" strokeDasharray="5 4" />
              {Array.from({ length: 8 }, (_, i) => (
                <g key={i} transform={`rotate(${45 * i})`}>
                  <Vector x={r - 17 - 24 * k} y={0} X={r - 3} Y={0} />
                </g>
              ))}
              <Text x={0} y={5}>
                p
              </Text>
            </g>
          )}
          <Text x={180} y={218} color={thin ? mint : red}>
            {!thin
              ? fa
                ? 'خارج از محدودهٔ جدارنازک'
                : 'Outside thin-wall range'
              : !reveal
                ? 'σ₁ = σ₂ = ?'
                : scene === 'mohr_build'
                  ? `τ = σ₁ / 2 = ${fmt(tau)} MPa`
                  : `σ₁ = σ₂ = ${fmt(sigma)} MPa`}
          </Text>
        </>
      )}
    </Drawing>
  );
}
