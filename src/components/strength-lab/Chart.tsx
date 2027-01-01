import { useId, useMemo } from 'react';
import { benches, sample, type Specimen, type Trial } from '../../lib/strength_lab/experiments';
import { num } from '../../lib/strength_lab/notebook';

function tick(n: number) {
  if (n >= 1e6) return Number((n / 1e6).toPrecision(3)) + 'M';
  if (n >= 10000) return Number((n / 1e3).toPrecision(3)) + 'k';
  return String(+n.toPrecision(3));
}

export function Chart({
  s,
  values,
  other,
  label,
}: {
  s: Specimen;
  values: number[];
  other?: Trial;
  label: string;
}) {
  const key = useId();
  const ref = useMemo(() => (other ? sample(other, other.progress) : []), [other]);
  const curve = useMemo(() => sample(s), [s]);
  const all = [...curve, ...ref];
  const max = (i: number) => Math.max(...all.map((v) => v[i]), 0.000001);
  const xMax = max(0),
    yMax = max(1) * 1.04;
  const x = (val: number) => 43 + (245 * val) / xMax;
  const y = (val: number) => 145 - (115 * val) / yMax;
  const path = (list: number[][]) =>
    list.map(([a, b], i) => (i ? 'L' : 'M') + x(a).toFixed(2) + ' ' + y(b).toFixed(2)).join(' ');
  const [xAxis, yAxis] = benches[s.id].metrics;
  const line = path(curve);
  const cx = x(values[0]),
    cy = y(values[1]);
  return (
    <svg
      direction="ltr"
      viewBox="0 0 310 192"
      className="sm-chart"
      role="img"
      aria-label={label + ' ' + num(values[0]) + ' / ' + num(values[1])}
    >
      <defs>
        <linearGradient id={key} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="var(--accent)" stopOpacity="0.21" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0.01" />
        </linearGradient>
        <clipPath id={key + '-clip'}>
          <rect width={cx} height="150" />
        </clipPath>
      </defs>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path
            d={'M43 ' + y((i * max(1)) / 4) + 'H288 M' + x((i * xMax) / 4) + ' 25V145'}
            fill="none"
            stroke="var(--line)"
            strokeDasharray="3 3"
          />
          <text x={36} y={y((i * max(1)) / 4) + 4} textAnchor="end">
            {tick((i * max(1)) / 4)}
          </text>
          <text x={x((i * xMax) / 4)} y={162} textAnchor="middle">
            {tick((i * xMax) / 4)}
          </text>
        </g>
      ))}
      <path d="M43 24V145H288" stroke="var(--muted)" strokeWidth="0.8" fill="none" />
      <text x={40} y={15} fontWeight="700">
        {yAxis[1]} {yAxis[2] && '(' + yAxis[2] + ')'}
      </text>
      <text x={163} y={185} fontWeight="700" textAnchor="middle">
        {xAxis[1]} {xAxis[2] && '(' + xAxis[2] + ')'}
      </text>
      <path d={line + 'L288 145H43Z'} fill={'url(#' + key + ')'} clipPath={'url(#' + key + '-clip)'} />
      <path
        d={line}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeDasharray="5 4"
        opacity="0.68"
      />
      <path
        d={line}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.6"
        clipPath={'url(#' + key + '-clip)'}
      />
      {ref.length > 0 && (
        <path d={path(ref)} fill="none" stroke="var(--compare)" strokeWidth="2" strokeDasharray="7 3" />
      )}
      <path
        d={'M' + cx + ' 145V' + cy + 'H43'}
        stroke="var(--accent)"
        strokeDasharray="3 3"
        opacity="0.55"
        fill="none"
      />
      <circle cx={cx} cy={cy} fill="var(--accent)" r="8" opacity="0.18" />
      <circle cx={cx} cy={cy} fill="var(--accent)" r="4.3" stroke="var(--paper)" strokeWidth="1.5" />
    </svg>
  );
}
