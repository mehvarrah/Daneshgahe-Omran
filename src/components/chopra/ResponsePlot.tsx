import { useId } from 'react';

interface Point {
  time: number;
  mm: number;
}

interface PlotProps {
  points: Point[];
  reference?: Point[];
  fa: boolean;
  metric: string;
  value: string;
}

export function ResponsePlot({ points, reference, fa, metric, value }: PlotProps) {
  const gradient = useId();
  const duration = points[points.length - 1].time;
  const x = (time: number) => 32 + (276 * time) / duration;
  const peak = Math.max(...points.map((p) => Math.abs(p.mm)));
  const scale = peak <= 10.00001 ? 10 : Math.ceil(peak / 100) * 100;
  const y = (mm: number) => 76 - (51 * mm) / scale;
  const path = (samples: Point[]) => samples.map((p) => `${x(p.time)},${y(p.mm)}`).join(' ');
  return (
    <figure className="bg-[#092746] rounded-[20px] text-sky-50 px-2.5 py-3 bg-[radial-gradient(ellipse_at_55%_0%,#104779,transparent_80%)]">
      <figcaption className="flex items-center justify-between flex-wrap gap-1 px-2 text-sm">
        {reference ? (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-5 border-t-2 border-dashed border-sky-100" />
              {fa ? 'حل دقیق' : 'Exact'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-5 border-t-[3px] border-cyan-300" />
              {fa ? 'حل عددی' : 'Numerical'}
            </span>
          </>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 border-t-[3px] border-cyan-300" />
            {fa ? 'جابه‌جایی بام' : 'Roof displacement'}
          </span>
        )}
        <span dir="ltr">u (mm)</span>
      </figcaption>
      <svg
        direction="ltr"
        viewBox="0 0 320 158"
        className="block w-full max-h-72 mx-auto"
        role="img"
        aria-label={
          !reference
            ? fa
              ? 'جابه‌جایی بام بر حسب میلی‌متر در سه ثانیه'
              : 'Roof displacement in mm over three seconds'
            : fa
              ? 'مقایسهٔ جابه‌جایی دقیق و عددی در سه ثانیه'
              : 'Exact and numerical displacement over three seconds'
        }
      >
        <defs>
          <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#39daff" stopOpacity=".24" />
            <stop offset="1" stopColor="#39daff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((t) => (
          <g key={t}>
            <path d={`M${x(t)} 12v120`} stroke="#89caff" strokeOpacity=".24" strokeDasharray="3 4" />
            <text x={x(t)} y={151} textAnchor="middle" fill="#cdeaff" fontSize="14">
              {t}s
            </text>
          </g>
        ))}
        {[scale, 0, -scale].map((value) => (
          <g key={value}>
            <path d={`M32 ${y(value)}h276`} stroke="#89caff" strokeOpacity={value === 0 ? 0.55 : 0.2} />
            <text x="28" y={y(value) + 4} textAnchor="end" fill="#cdeaff" fontSize={scale === 10 ? 15 : 11}>
              {value}
            </text>
          </g>
        ))}
        <polygon points={`32,132 ${path(points)} 308,132`} fill={`url(#${gradient})`} />
        {reference && (
          <polyline
            points={path(reference)}
            fill="none"
            stroke="#e1f3ff"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
        )}
        <polyline
          points={path(points)}
          fill="none"
          stroke="#4ae6ff"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {points.length <= 61 &&
          points.map((p) => (
            <circle
              key={p.time}
              cx={x(p.time)}
              cy={y(p.mm)}
              r={points.length <= 31 ? 2.9 : 2.1}
              fill="#092746"
              stroke="#58ecff"
              strokeWidth="1.6"
            />
          ))}
      </svg>
      <div className="border-t border-sky-100/20 flex flex-wrap items-center justify-between gap-1 px-2 pt-2 text-sm">
        <span>{metric}</span>
        <output dir="ltr" className="text-[17px] font-bold text-cyan-200 tabular-nums">
          {value}
        </output>
      </div>
    </figure>
  );
}
