import { rotatePlane, twistAngle, deflectionShape, type Inputs } from '../../../lib/mechanics/lesson_motion';
import { cyan, Drawing, fmt, gold, mint, pale, Vector } from './Drawing';
import type { NativeModuleSpec } from '../../../data/module_specs';

type Props = { p: Inputs; phase: number; spec: NativeModuleSpec; fa: boolean };
export function CirclePlate({ p, phase, spec, fa }: Props) {
  const strain = spec.diagram === 'strain_rosette';
  const inertia = spec.diagram === 'inertia_mohr';
  const u = strain ? p.ex : inertia ? p.Ix : p.sx,
    v = strain ? p.ey : inertia ? p.Iy : p.sy,
    t = strain ? p.gxy / 2 : inertia ? -p.Ixy : p.txy;
  const angle = phase * Math.PI;
  const { r, c, normal, shear, other } = rotatePlane(u, v, t, angle);
  const scale = 76 / Math.max(r, 1e-8);
  const point = (n: number) => 242 + (n - c) * scale;
  const a = point(normal),
    b = 105 - shear * scale;
  const axis = strain ? 'ε' : inertia ? 'I' : 'σ',
    vertical = strain ? 'γ/2' : inertia ? '−Ixy' : 'τ';
  return (
    <Drawing title={fa ? 'ارتباط دوران المان و دایرهٔ مور' : 'Physical rotation and Mohr circle'}>
      {(steel, blue) => (
        <>
          <path d="M12 105H140 M75 41V169 M143 105H341 M242 22V190" stroke="#799abb" strokeDasharray="4 3" />
          <g transform={`translate(75 105) rotate(${-phase * 180})`}>
            <rect x="-32" y="-32" width="64" height="64" fill={blue} stroke={pale} />
            <path d="M32 -32V32" stroke={gold} strokeWidth="4" />
            <Vector x={0} y={0} X={58} Y={0} />
            <Vector x={0} y={0} X={0} Y={-58} color={cyan} />
          </g>
          <text x="74" y="23" fill={gold}>
            θ = {fmt(phase * 180, 0)}°
          </text>
          <text x="303" y="22" fill={mint}>
            2θ = {fmt(phase * 360, 0)}°
          </text>
          <circle cx="242" cy="105" r={r * scale} stroke={cyan} strokeWidth="1.8" fill="#33bdea12" />
          <path d={`M242 105 L${point(u)} ${105 - t * scale}`} stroke={pale} strokeDasharray="4 3" />
          <path d={`M${a} ${b} L${point(other)} ${210 - b}`} stroke={mint} strokeWidth="1.8" />
          <path d={`M242 ${b} H${a} V105`} stroke={gold} strokeDasharray="3 3" fill="none" />
          <circle cx={a} cy={b} r="5" fill={gold} stroke={pale} />
          <circle cx={point(other)} cy={210 - b} r="4" fill={mint} />
          <circle cx={242} cy="105" r="3" fill={pale} />
          <text x="242" y="123" fill={pale}>
            C
          </text>
          <text x="336" y="97" fill={cyan}>
            {axis}
          </text>
          <text x="217" y="21" fill={cyan}>
            {vertical}
          </text>
          <text x="95" y="213" fill={gold}>
            {axis}′ = {fmt(normal, 2)}
          </text>
          <text x="259" y="213" fill={mint}>
            {vertical}′ = {fmt(shear, 2)}
          </text>
        </>
      )}
    </Drawing>
  );
}

export function TwistPlate({ p, phase, spec, fa }: Props) {
  const angle = spec.fields.find((f) => f.id === 'phi_deg')!.compute(p);
  const tau = spec.fields.find((f) => f.id === 'tau_max')!.compute(p);
  const visual = twistAngle(angle, phase);
  const r = 17 + p.c * 0.54;
  return (
    <Drawing title={fa ? 'پیچش میلهٔ دایره‌ای توپر' : 'Solid circular shaft in torsion'}>
      {(steel, blue) => (
        <>
          <rect x="22" y={102 - r - 16} width="20" height={2 * r + 32} rx="3" fill={steel} />
          <rect x="42" y={102 - r} width="191" height={2 * r} fill={blue} stroke={cyan} />
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d={Array.from({ length: 41 }, (_, j) => {
                const phi = (i * Math.PI) / 5 + (visual * j) / 40;
                return Math.cos(phi) > 0
                  ? `${j === 0 || Math.cos(phi - visual / 40) <= 0 ? 'M' : 'L'}${42 + (191 * j) / 40} ${102 - r * Math.sin(phi)}`
                  : '';
              }).join(' ')}
              stroke={i === 0 ? gold : '#94daff'}
              strokeWidth={i === 0 ? 2.8 : 1}
              fill="none"
            />
          ))}
          {[1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${42 + i * 38} ${102 - r} v${r * 2}`} stroke="#d3f0ff" opacity=".5" />
          ))}
          <circle cx="293" cy="102" r={r} fill={blue} stroke={pale} />
          <path d={`M293 102 h${r}`} stroke={pale} strokeDasharray="3" />
          <g transform={`rotate(${(-visual * 180) / Math.PI} 293 102)`}>
            <path d={`M293 102 h${r}`} stroke={gold} strokeWidth="3" />
            <circle cx={293 + r} cy="102" r="3" fill={gold} />
          </g>
          <text x="106" y="29" fill={gold}>
            T = {fmt(p.T * phase)} N·m
          </text>
          <text x="279" y="29" fill={cyan}>
            c = {p.c} mm
          </text>
          <text x="123" y="174" fill={pale}>
            L = {p.L} m
          </text>
          <text x="105" y="208" fill={gold}>
            φ = {fmt(angle * phase, 2)}°
          </text>
          <text x="260" y="208" fill={mint}>
            τ = {fmt(tau * phase)} MPa
          </text>
        </>
      )}
    </Drawing>
  );
}

export function DeflectionPlate({ p, phase, spec, fa }: Props) {
  const [simple, cantilever] = spec.fields.map((f) => f.compute(p));
  const cap = 44 / Math.max(cantilever, 36);
  return (
    <Drawing title={fa ? 'مقایسه خیز تیر ساده و طره' : 'Simply supported beam versus cantilever deflection'}>
      {(steel, blue) => (
        <>
          {[simple, cantilever].map((d, i) => {
            const start = 54 + i * 102,
              center = i ? 313 : 180;
            const points = Array.from({ length: 51 }, (_, j) => {
              const u = j / 50;
              const shape = deflectionShape(u, !!i);
              return [47 + 266 * u, start + shape * d * cap * phase].join(',');
            }).join(' ');
            return (
              <g key={i}>
                <path d={`M47 ${start} H313`} stroke={pale} strokeDasharray="5 3" />
                {i ? (
                  <rect x="33" y={start - 20} width="14" height="41" fill={steel} />
                ) : (
                  <path d="M47 58l-13 15h26Z M313 58l-13 15h26Z" fill={steel} />
                )}
                <polyline points={points} fill="none" stroke={blue} strokeWidth="9" strokeLinecap="round" />
                <polyline points={points} fill="none" stroke={cyan} strokeWidth="2" />
                {phase > 0 && (
                  <Vector
                    x={center}
                    y={start - 32 + d * cap * phase}
                    X={center}
                    Y={start - 5 + d * cap * phase}
                  />
                )}
                <text x="84" y={start - 20} fill={pale}>
                  {fa ? (i ? 'طره' : 'دو سر ساده') : i ? 'Cantilever' : 'Simple'}
                </text>
                <text x="180" y={start + 61} fill={mint}>
                  δ = {fmt(d * phase, 2)} mm
                </text>
              </g>
            );
          })}
        </>
      )}
    </Drawing>
  );
}
