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
  if (length < 0.1) return null;
  const head = Math.min(10, length * 0.7);
  return (
    <g transform={`translate(${x} ${y}) rotate(${(Math.atan2(Y - y, X - x) * 180) / Math.PI})`} fill={color}>
      <path
        d={`M0 0 H${Math.max(0, length - head + 1)}`}
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d={`M${length} 0 l${-head} ${-head * 0.46} v${head * 0.92}Z`} />
    </g>
  );
}
export function paints(id: string) {
  return [0, 1, 2].map((n) => 'url(#' + id + n + ')') as [string, string, string];
}
export function Drawing({
  paintId,
  children,
  title,
}: {
  paintId?: string;
  children: (steel: string, blue: string, brass: string) => ReactNode;
  title: string;
}) {
  const ownId = useId();
  const id = paintId ?? ownId;
  return (
    <svg className="me-drawing" viewBox="0 0 360 236" role="img" aria-label={title} direction="ltr">
      <defs>
        {[
          ['#f5fbff', '#aac5e2', '#546e96', '#bfdbfb'],
          ['#bbf5ff', '#389af4', '#1548a3', '#2486dd'],
          ['#ffe7a5', '#f8b13f', '#c4661a', '#ffbd5c'],
        ].map((colors, i) => (
          <linearGradient key={i} id={id + i} x1="0" x2="0" y1="0" y2="1">
            {colors.map((c, j) => (
              <stop key={j} offset={[0, 0.18, 0.85, 1][j]} stopColor={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {children(...paints(id))}
    </svg>
  );
}
