import { type ReactNode } from 'react';
import { cyan, gold, mint, pale, Vector } from '../../studio/Drawing';

export type Paint = { steel: string; blue: string; brass: string };
export type Frame = Paint & { topic: string; t: number };
export function Text({
  x,
  y,
  children,
  color = pale,
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
}) {
  return (
    <text x={x} y={y} fill={color}>
      {children}
    </text>
  );
}
export function Pivot({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="8" fill="#143559" stroke="#abd3ec" strokeWidth="1.5" />
      <circle r="4" fill="#eaf7ff" />
      <circle cx="1" cy="1" r="2" fill="#88a8cd" />
    </g>
  );
}
export function Support({ x, y, roller = false }: { x: number; y: number; roller?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -3 L-15 17 H15 Z" fill="#527596" stroke="#bee6ff" strokeWidth="1.4" />
      <Pivot x={0} y={0} />
      {roller && [-10, 0, 10].map((i) => <circle key={i} cx={i} cy="21" r="3" fill={pale} />)}
      <path
        d="M-23 0H23 M-12 0l-6 6M-3 0l-6 6M6 0l-6 6M15 0l-6 6"
        transform={roller ? 'translate(0 26)' : 'translate(0 20)'}
        stroke="#a8c8ed"
        strokeWidth="2"
      />
    </g>
  );
}
export function Bar({
  x,
  y,
  X,
  Y,
  paint,
  h = 15,
}: {
  x: number;
  y: number;
  X: number;
  Y: number;
  paint: string;
  h?: number;
}) {
  const w = Math.hypot(X - x, Y - y);
  return (
    <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(Y - y, X - x) * 180) / Math.PI})`}>
      <rect
        x={-h / 2}
        y={-h / 2}
        width={w + h}
        height={h}
        rx={h * 0.25}
        fill={paint}
        stroke="#bce6ff"
        strokeWidth=".8"
      />
      <path d={`M0 ${-h * 0.21}h${w}`} stroke="white" opacity=".29" strokeWidth="1.5" />
    </g>
  );
}
export function Load({
  x,
  y,
  size = 54,
  label = 'P',
}: {
  x: number;
  y: number;
  size?: number;
  label?: string;
}) {
  return (
    <>
      <Vector x={x} y={y - size} X={x} Y={y} />
      <Text x={x} y={y - size - 8} color={gold}>
        {label}
      </Text>
    </>
  );
}
export function Datum({ x, X, y, label }: { x: number; X: number; y: number; label: string }) {
  return (
    <>
      <path d={`M${x} ${y - 6}v12m0 -6H${X}m0 -6v12`} stroke={cyan} strokeWidth="1.2" />
      <Text x={(x + X) / 2} y={y + 20} color={cyan}>
        {label}
      </Text>
    </>
  );
}

// Vertical force divided between two supports. Arrow lengths use a common scale.
export function Beam({
  blue,
  steel,
  fraction,
  hanging = false,
}: Paint & { fraction: number; hanging?: boolean }) {
  const x = 60 + 240 * fraction;
  return (
    <>
      {hanging ? (
        <>
          <Bar x={40} y={31} X={320} Y={31} paint={steel} h={8} />
          {[60, 300].map((i) => (
            <path key={i} d={`M${i} 35V131`} stroke="#b1d0e7" strokeWidth="2" />
          ))}
        </>
      ) : (
        <>
          <Support x={60} y={119} />
          <Support x={300} y={119} roller />
        </>
      )}
      <Bar x={48} y={hanging ? 131 : 109} X={312} Y={hanging ? 131 : 109} paint={blue} h={19} />
      {[60, 300].map((i, n) => {
        const dir = n ? fraction : 1 - fraction;
        const base = hanging ? 119 : 155,
          tip = hanging ? base - dir * 89 : base + dir * 89;
        return (
          <g key={i}>
            <Vector x={i} y={hanging ? base : tip} X={i} Y={hanging ? tip : base} color={mint} />
            <Text x={i + (n ? 24 : -24)} y={(tip + base) / 2 + 4} color={mint}>
              {hanging ? (n ? 'T₂' : 'T₁') : n ? 'Bᵧ' : 'Aᵧ'}
            </Text>
          </g>
        );
      })}
      {hanging ? (
        <>
          <Vector x={x} y={141} X={x} Y={213} />
          <Text x={x + 18} y={196} color={gold}>
            W
          </Text>
        </>
      ) : (
        <Load x={x} y={96} />
      )}
      {!hanging && <Datum x={60} X={x} y={49} label="a" />}
    </>
  );
}
