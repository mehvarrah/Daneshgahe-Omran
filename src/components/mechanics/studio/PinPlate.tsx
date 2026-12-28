import { pinAreas, type Inputs } from '../../../lib/mechanics/lesson_motion';
import { cyan, Drawing, fmt, gold, mint, pale, Vector, red } from './Drawing';
import type { AnimSceneKind } from '../../../data/lesson_storyboards';
export function PinPlate({
  p,
  phase,
  scene,
  fa,
  double,
}: {
  p: Inputs;
  phase: number;
  scene: AnimSceneKind;
  fa: boolean;
  double: boolean;
}) {
  const { d, b, t, P } = p;
  const k = phase * phase * (3 - 2 * phase),
    r = d * 0.5,
    h = b,
    x = 143,
    mid = 87;
  const net = scene === 'cut_net',
    gross = scene === 'cut_gross',
    shear = scene === 'shear_cut',
    bearing = scene === 'bearing_proj',
    explode = scene === 'explode_load';
  const cut = net ? x : 235;
  const areas = pinAreas(p, double);
  const label = gross ? 'Ag' : net ? 'An' : shear ? 'Av' : bearing ? 'Ab' : '';
  const value = gross ? areas.gross : net ? areas.net : shear ? areas.shear : areas.bearing;
  const thick = t * 1.45,
    y = 88;
  const gap = explode ? 20 * Math.sin(k * Math.PI) : 0;
  return (
    <Drawing title={fa ? 'اتصال پینی و سطوح انتقال نیرو' : 'Pin joint and load transfer surfaces'}>
      {(steel, blue, brass) => (
        <>
          {shear || explode ? (
            <>
              {[-1, ...(double ? [1] : [])].map((n) => (
                <g key={n}>
                  <rect
                    x="44"
                    y={y + n * (thick + gap) - thick / 2}
                    width="144"
                    height={thick}
                    fill={steel}
                    stroke={pale}
                    rx="2"
                  />
                  <Vector x={68} y={y + n * (thick + gap)} X={12} Y={y + n * (thick + gap)} color={cyan} />
                </g>
              ))}
              <rect
                x={100 + gap}
                y={y - thick / 2}
                width={195 - gap}
                height={thick}
                rx="2"
                fill={blue}
                stroke={cyan}
              />
              <g transform={`translate(0 ${-33 * Math.sin(k * Math.PI) * (explode ? 1 : 0)})`}>
                <rect
                  x={x - r}
                  width={2 * r}
                  y={y - thick * 1.6 - 6}
                  height={thick * 3.2 + 12}
                  fill={brass}
                  stroke={gold}
                />
                <rect
                  x={x - r - 5}
                  width={2 * r + 10}
                  y={y - thick * 1.6 - 13}
                  height="9"
                  rx="3"
                  fill={brass}
                  stroke={gold}
                />
              </g>
              <Vector x={285} y={y} X={342} Y={y} />
              {shear &&
                [-1, ...(double ? [1] : [])].map((n, i) => (
                  <g key={n}>
                    <path
                      d={`M88 ${y + (n * thick) / 2} h${112 * k}`}
                      stroke={red}
                      strokeWidth="3"
                      strokeDasharray="5 2"
                    />
                    <circle cx={244 + i * 54} cy={174} r={r} fill="#ff956841" stroke={red} strokeWidth="2" />
                    <path
                      d={`M${x + r} ${y + (n * thick) / 2} L${244 + i * 54} 174`}
                      stroke={red}
                      fill="none"
                      strokeDasharray="3 4"
                    />
                  </g>
                ))}
              <text x="298" y="34" fill={gold}>
                P = {P} kN
              </text>
            </>
          ) : (
            <>
              <rect
                x="38"
                y={mid - h * 0.55}
                width="144"
                height={1.1 * h}
                rx="12"
                fill={steel}
                stroke={pale}
              />
              <path
                fill={blue}
                fillRule="evenodd"
                stroke="#90d5ff"
                d={`M${x} ${mid - h / 2} H291 V${mid + h / 2} H${x} a${h / 2} ${h / 2} 0 0 1 0 ${-h} M${x - r} ${mid} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`}
              />
              <path d="M37 87 H298" stroke={pale} strokeDasharray="6 4" opacity=".6" />
              <circle cx={x} cy={mid} r={r} fill={brass} stroke={gold} fillOpacity={net ? 0.28 : 1} />
              <circle cx={x} cy={mid} r={r * 0.62} fill="none" stroke="#78360f" opacity=".7" />
              <Vector x={288} y={mid} X={326 + 16 * k} Y={mid} />
              <Vector x={55} y={mid} X={21 - 13 * k} Y={mid} color={cyan} />
              <text x="280" y="26" fill={gold}>
                P = {P} kN
              </text>
              <text x="64" y="26" fill={pale}>
                b = {b} mm
              </text>
              {net || gross ? (
                <>
                  <path d={`M${cut} 35 V141`} stroke="white" strokeDasharray="4 4" />
                  {[-1, 1].map((n) => (
                    <g key={n}>
                      <path
                        d={`M${cut} ${mid + n * (net ? r : 0)} V${mid + (n * h) / 2}`}
                        stroke={mint}
                        strokeWidth="5"
                      />
                      <rect
                        x={172 + n * (net ? r : 0) + (n < 0 ? -(h / 2 - (net ? r : 0)) : 0)}
                        y="157"
                        height={t * 1.2}
                        width={h / 2 - (net ? r : 0)}
                        fill={mint}
                        opacity={0.35 + 0.65 * k}
                        stroke={pale}
                      />
                    </g>
                  ))}
                  <path d={`M${cut} 141L172 156`} stroke={mint} strokeDasharray="3 3" />
                </>
              ) : bearing ? (
                <>
                  <path
                    d={`M143 ${mid - r} a${r} ${r} 0 0 0 0 ${r * 2}`}
                    stroke={red}
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    d={`M143 ${mid - r}L200 150M143 ${mid + r}L200 ${150 + 2 * r}`}
                    stroke={red}
                    strokeDasharray="4 3"
                  />
                  <rect
                    x="200"
                    y="150"
                    width={t * 1.8}
                    height={2 * r}
                    fill={red}
                    opacity={0.3 + 0.7 * k}
                    stroke="white"
                  />
                  <text x="142" y="174" fill={pale}>
                    d × t
                  </text>
                </>
              ) : (
                <>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <circle
                      key={i}
                      cx={280 - ((phase + i / 5) % 1) * 120}
                      cy={mid + Math.sin(i * 12) * h * 0.29}
                      r="2.7"
                      fill="#fff"
                    />
                  ))}
                  <path d={`M143 ${mid + r} V163 H109`} stroke={gold} fill="none" />
                  <text x="70" y="168" fill={gold}>
                    Ø {d} mm
                  </text>
                  <text x="261" y="168" fill={cyan}>
                    t = {t} mm
                  </text>
                </>
              )}
            </>
          )}
          <text x={180} y="222" fill={label ? mint : pale} fontSize="14">
            {label
              ? `${label} = ${fmt(value)} mm²  ·  ${fmt((P * 1000) / value)} MPa`
              : double
                ? fa
                  ? 'دو صفحهٔ برش'
                  : 'Double shear'
                : fa
                  ? 'یک صفحهٔ برش'
                  : 'Single shear'}
          </text>
        </>
      )}
    </Drawing>
  );
}
