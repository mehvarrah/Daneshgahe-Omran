import { useId, type ReactNode } from 'react';
export const cyan = '#63e1f3',
  gold = '#ffbd60',
  mint = '#5de6ae',
  red = '#ff897b',
  pale = '#deedff';
export const fmt = (n: number, d = 1) => Number(n.toFixed(d)).toString();
export function Vector({
  x,
  y,
  X,
  Y,
  color = gold,
}: {
  x: number;
  y: number;
  X: number;
  Y: number;
  color?: string;
}) {
  const length = Math.hypot(X - x, Y - y);
  return (
    <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(Y - y, X - x) * 180) / Math.PI})`} fill={color}>
      <path d={`M0 0 H${Math.max(0, length - 8)}`} stroke={color} strokeWidth="2.8" strokeLinecap="round" />
      <path d={`M${length} 0 l-10 -5 v10Z`} />
    </g>
  );
}
export function Drawing({
  children,
  title,
}: {
  children: (steel: string, blue: string, brass: string) => ReactNode;
  title: string;
}) {
  const id = useId();
  return (
    <svg className="me-drawing" viewBox="0 0 360 236" role="img" aria-label={title} direction="ltr">
      <defs>
        {[
          [pale, '#9bafc8', '#5e7593', '#94aec8'],
          ['#91eaff', '#328ff0', '#1450ae', '#113675'],
          ['#ffe7a5', '#f8b13f', '#c4661a', '#ffbd5c'],
        ].map((colors, i) => (
          <linearGradient key={i} id={id + i} x1="0" x2="0" y1="0" y2="1">
            {colors.map((c, j) => (
              <stop key={j} offset={[0, 0.18, 0.85, 1][j]} stopColor={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {children(...([0, 1, 2].map((n) => 'url(#' + id + n + ')') as [string, string, string]))}
    </svg>
  );
}
