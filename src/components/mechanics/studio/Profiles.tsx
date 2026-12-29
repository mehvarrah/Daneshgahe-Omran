import { profileFor, sectionProfile } from '../../../data/chapters/section_profile';
import { useMemo } from 'react';
import { gearOutline, gearMotion, type Inputs } from '../../../lib/mechanics/lesson_motion';
import { cyan, Drawing, fmt, gold, mint, pale, Vector, red } from './Drawing';
import type { NativeModuleSpec } from '../../../data/module_specs';

type Props = { p: Inputs; phase: number; spec: NativeModuleSpec; fa: boolean };
export function SectionPlate({ p, phase, spec, fa, reveal = true }: Props & { reveal?: boolean }) {
  const shear = spec.diagram === 'transverse_shear';
  const peak = spec.fields[1].compute(p);
  const shape = profileFor(spec.key);
  const profile = sectionProfile(p, shape);
  const { centroid, pieces, layers, ratio } = profile;
  const m = Math.min(138 / p.h, 116 / p.b);
  const z = p.h * (1 - phase),
    at = (height: number) => 110 + m * (p.h / 2 - height),
    y = at(z);
  const x = 244;
  const points = layers
    .map((layer) =>
      Array.from({ length: 31 }, (_, i) => {
        const h = layer.bottom + (layer.depth * i) / 30;
        return [x + ratio(h, shear, layer.width) * 74, at(h)].join(',');
      }).join(' '),
    )
    .join(' ');
  return (
    <Drawing title={fa ? 'محور خنثی و توزیع تنش در مقطع' : 'Neutral axis and section stress distribution'}>
      {(steel, blue) => (
        <>
          {pieces.map((r, i) => (
            <rect
              key={i}
              x={80 + (r.x - r.width / 2) * m}
              y={at(r.bottom + r.depth)}
              width={m * r.width}
              height={m * r.depth}
              fill={blue}
              stroke={cyan}
            />
          ))}
          <path d={`M13 ${at(centroid)}H340`} stroke={pale} strokeDasharray="5 3" opacity=".8" />
          <polyline points={points} fill="none" stroke={mint} strokeWidth="2.4" />
          <path d={`M244 ${at(p.h)} V${at(0)}`} stroke={pale} />
          {Array.from({ length: 17 }, (_, i) => {
            const h = (i * p.h) / 16,
              v = ratio(h, shear);
            return (
              <path
                key={i}
                d={`M244 ${at(h)}h${v * 74}`}
                stroke={shear ? mint : v > 0 ? red : cyan}
                strokeWidth="2.5"
              />
            );
          })}
          {pieces.map((r, i) =>
            z >= r.bottom && z <= r.bottom + r.depth ? (
              <path
                key={i}
                d={`M${80 + (r.x - r.width / 2) * m} ${y}h${r.width * m}`}
                stroke={gold}
                strokeWidth="3"
              />
            ) : null,
          )}
          <path d={`M80 ${y}H${x + ratio(z, shear) * 74}`} stroke={gold} strokeDasharray="4 3" />
          <circle r="4.5" cx={x + ratio(z, shear) * 74} cy={y} fill={gold} stroke={pale} />
          <text x="81" y="24" fill={pale}>
            {p.b} × {p.h} mm
          </text>
          {reveal && (
            <>
              <text x="249" y="24" fill={cyan}>
                {shear ? 'τmax' : '|σ|max'} = {fmt(peak)} MPa
              </text>
              <text x="78" y="211" fill={gold}>
                y = {fmt(z - centroid)} mm
              </text>
              <text x="250" y="211" fill={mint}>
                {shear ? 'τ' : 'σ'} = {fmt(peak * ratio(z, shear), 2)} MPa
              </text>
            </>
          )}
        </>
      )}
    </Drawing>
  );
}

export function GearPlate({ p, phase, spec, fa }: Props) {
  const { input, output, driver, driven } = gearMotion(p.ratio, phase);
  const r = 79 / p.ratio;
  const outlines = useMemo(
    () =>
      [driver, driven].map((n) =>
        gearOutline(n)
          .map((pt) => pt.join(','))
          .join(' '),
      ),
    [driver, driven],
  );
  const contact = 180 - 79 + r;
  return (
    <Drawing
      title={fa ? 'چرخ‌دنده‌های خارجی با جهت دوران مخالف' : 'External gears rotating in opposite directions'}
    >
      {(steel, blue) => (
        <>
          {[driver, driven].map((n, i) => {
            const radius = i ? 79 : r;
            return (
              <g
                key={n}
                transform={`translate(${i ? contact + 79 : contact - r} 112) rotate(${(-(i ? output + Math.PI / n : input) * 180) / Math.PI})`}
              >
                <polygon
                  points={outlines[i]}
                  transform={`scale(${radius})`}
                  stroke={pale}
                  vectorEffect="non-scaling-stroke"
                  fill={i ? blue : steel}
                />
                <circle r={radius} fill="none" stroke={cyan} strokeDasharray="3 3" opacity=".7" />
                <path d={`M0 0H${radius * 0.88}`} stroke={gold} strokeWidth="3" />
                <circle r={i ? p.d2 * 0.18 : 8} fill="#122842" stroke={pale} />
              </g>
            );
          })}
          <text x="87" y="18" fill={gold}>
            T₁ = {p.T1} N·m
          </text>
          <text x="254" y="18" fill={mint}>
            T₂ = {fmt(spec.fields[0].compute(p))} N·m
          </text>
          <text x="90" y="220" fill={gold}>
            θ₁ = {fmt((input * 180) / Math.PI)}°
          </text>
          <text x="258" y="220" fill={mint}>
            θ₂ = {fmt((output * 180) / Math.PI)}°
          </text>
        </>
      )}
    </Drawing>
  );
}

export function AxialPlate({ p, phase, spec, fa }: Props) {
  const { P, b, t } = p;
  const depth = b * 0.92,
    width = t * 1.9;
  const end = 185 + phase * 23;
  const stress = spec.fields[1].compute(p) * phase;
  return (
    <Drawing title={fa ? 'نیروی محوری و تنش میانگین در مقطع' : 'Axial force and average normal stress'}>
      {(steel, blue) => (
        <>
          <rect x="22" y={102 - depth / 2 - 17} width="19" height={depth + 34} fill={steel} />
          <rect x="41" y={102 - depth / 2} width={end - 41} height={depth} fill={blue} stroke={cyan} />
          <path d={`M185 ${92 - depth / 2}v${depth + 20}`} stroke={pale} strokeDasharray="5 3" />
          <path d={`M112 ${102 - depth / 2} v${depth}`} stroke={mint} strokeWidth="3" />
          <path
            d={`M112 ${102 - depth / 2}L291 44 M112 ${102 + depth / 2}L291 160`}
            fill="none"
            stroke={mint}
            strokeDasharray="3 5"
          />
          <rect
            x={291 - width / 2}
            y={102 - depth / 2}
            width={width}
            height={depth}
            fill={blue}
            stroke={pale}
          />
          <rect
            x={291 - width / 2}
            y={102 - depth / 2}
            width={width}
            height={depth}
            fill={red}
            opacity={Math.min(0.86, stress / 300)}
          />
          {phase > 0 && <Vector x={end} y={102} X={end + 18 + 24 * phase} Y={102} />}
          <text x="106" y="25" fill={gold}>
            P = {fmt(P * phase)} kN
          </text>
          <text x="287" y="25" fill={pale}>
            {b} × {t} mm
          </text>
          <text x="105" y="209" fill={mint}>
            σ = {fmt(stress)} MPa
          </text>
          <text x="270" y="209" fill={mint}>
            A = {b * t} mm²
          </text>
        </>
      )}
    </Drawing>
  );
}
