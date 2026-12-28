import { useRef, type PointerEvent } from 'react';
import { beamAt, limit, type Inputs } from '../../../lib/mechanics/lesson_motion';
import { cyan, Drawing, fmt, gold, mint, pale, Vector, red } from './Drawing';
export function BeamPlate({
  p,
  phase,
  fa,
  move,
  hero = false,
}: {
  p: Inputs;
  phase: number;
  fa: boolean;
  move: (x: number) => void;
  hero?: boolean;
}) {
  const { L, a, P } = p;
  const b = beamAt(p, phase),
    x = 37,
    w = 286,
    load = x + (w * a) / L,
    cut = x + phase * w;
  const hold = useRef(false);
  function drag(e: PointerEvent<SVGRectElement>) {
    if (!hold.current) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const next = Math.round(((e.clientX - bounds.left) / bounds.width) * L * 2) / 2;
    move(limit(next, 1, hero ? L - 0.5 : Math.min(5, L - 0.5)));
  }
  const v1 = 148 - (32 * b.left) / P,
    v2 = 148 + (32 * b.right) / P;
  const h = (32 * b.peak) / ((P * L) / 4);
  return (
    <Drawing
      title={
        fa
          ? 'تیر دوسر ساده با بار متحرک، واکنش‌ها، نمودار برش و لنگر'
          : 'Simply supported beam with a draggable point load, reactions, shear and moment'
      }
    >
      {(steel, blue) => (
        <>
          <path d="M37 148H323 M37 217H323" stroke="#6884a5" strokeDasharray="4 3" />
          <path d={`M37 148V${v1}H${load}V148Z`} fill="#56dce638" stroke={cyan} strokeWidth="1.6" />
          <path d={`M${load} 148V${v2}H323V148Z`} fill="#ff897b2e" stroke={red} strokeWidth="1.6" />
          <path
            d={`M37 217 L${load} ${217 - h} L323 217Z`}
            fill="#5de6ae30"
            stroke={mint}
            strokeWidth="1.8"
          />
          <text x="16" y="152" fill={cyan}>
            V
          </text>
          <text x="16" y="221" fill={mint}>
            M
          </text>
          <text x={load < 171 ? 246 : 117} y="135" fill={pale}>
            {fmt(b.shear)} kN
          </text>
          <text x={load < 171 ? 245 : 112} y="195" fill={mint}>
            {fmt(b.moment)} kN·m
          </text>
          <path d={`M${load} 57 V218`} stroke={gold} opacity=".45" strokeDasharray="3 4" />
          <path d={`M${cut} 46 V221`} stroke={pale} strokeOpacity=".7" strokeDasharray="4 3" />
          <circle cx={cut} cy={b.x < a ? v1 : v2} r="4" fill={cyan} stroke="white" />
          <circle cx={cut} cy={217 - (h * b.moment) / b.peak} r="4" fill={mint} stroke="white" />
          <path d="M25 47L33 41H343L335 47Z" fill="#9ad6ff" />
          <rect x={25} y="47" width="310" height="13" fill={blue} stroke="#9cdfff" />
          <path d="M25 51H335M25 57H335" stroke="#83ceff" opacity=".6" />
          {[x, x + w].map((s, i) => (
            <g key={s}>
              <path d={`M${s} 60 l-13 16 h26Z`} fill={steel} stroke={pale} />
              <circle cx={s} cy="64" r="2" fill="#23334c" />
              {i === 1 && [-7, 0, 7].map((o) => <circle key={o} cx={s + o} cy="79" r="3" fill={pale} />)}
              <path d={`M${s - 17} ${i ? 83 : 77} h34`} stroke={pale} strokeWidth="2" />
              <Vector x={s} y={98 + (10 * (i ? b.right : b.left)) / P} X={s} Y={i ? 84 : 78} color={mint} />
              <text x={i ? 267 : 91} y="92" fill={mint}>
                {i ? 'B' : 'A'} · {fmt(i ? b.right : b.left)} kN
              </text>
            </g>
          ))}
          <text x={load > 225 ? load - 48 : load + 48} y="24" fill={gold}>
            {P} kN
          </text>
          <Vector x={load} y={12} X={load} Y={46} />
          <circle cx={load} cy="15" r="12" fill={gold} opacity=".18" />
          <circle cx={load} cy="15" r="6" fill={gold} stroke="#fff4d6" />
          <rect
            x={x}
            y="0"
            width={w}
            height="66"
            fill="transparent"
            style={{ touchAction: 'none', cursor: 'ew-resize' }}
            onPointerDown={(e) => {
              hold.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag(e);
            }}
            onPointerMove={drag}
            onLostPointerCapture={() => (hold.current = false)}
          />
        </>
      )}
    </Drawing>
  );
}
