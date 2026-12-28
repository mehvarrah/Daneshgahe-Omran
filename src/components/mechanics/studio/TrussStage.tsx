import { lazy, Suspense, useState } from 'react';
import { Box, ChartSpline } from 'lucide-react';
import type { TrussForcesResult } from '../../../lib/mechanics/statics_diagram_math';
import { Drawing, fmt, Vector, cyan, mint, pale, gold, red } from './Drawing';
import { ErrorBoundary } from '../../ui/ErrorBoundary';
import './studio.css';

const Viewer = lazy(() => import('../Mechanics3DViewer').then((m) => ({ default: m.Mechanics3DViewer })));
type Props = { res: TrussForcesResult; fa: boolean; interactive: boolean };

function TrussDrawing({ res, fa }: Pick<Props, 'res' | 'fa'>) {
  const half = Math.min(146, (116 * 4) / res.height_m);
  const top = 167 - (half * res.height_m) / 4;
  const force = 16 + res.P_kN * 0.267;
  const left = 180 - half,
    right = 180 + half;
  return (
    <Drawing title={fa ? 'خرپای متقارن با بار متمرکز در رأس' : 'Symmetric truss under a vertical point load'}>
      {(steel, blue) => (
        <>
          <path d="M22 178H338" stroke="#7191af" strokeDasharray="3 4" />
          {[left, right].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 166 l-15 17 h30Z`} fill={steel} stroke={pale} />
              {i === 1 && [-6, 6].map((k) => <circle key={k} cx={x + k} cy="187" r="3" fill={pale} />)}
              <path d={`M${x - 17} ${i ? 191 : 184}h34`} stroke={pale} strokeWidth="2" />
              <Vector x={x} y={214 + force * 0.23} X={x} Y={i ? 194 : 187} color={mint} />
              <text x={i ? right - 52 : left + 52} y="216" fill={mint}>
                {fmt(res.Ay_kN)} kN
              </text>
            </g>
          ))}
          <path d={`M180 ${top}V167`} stroke="#a9bbce" strokeWidth="4" strokeDasharray="6 3" />
          <path d={`M${left} 167L180 ${top} ${right} 167`} stroke="#953c39" strokeWidth="11" fill="none" />
          <path d={`M${left} 165L180 ${top - 2} ${right} 165`} stroke={red} strokeWidth="5" fill="none" />
          <rect x={left} y="162" width={2 * half} height="10" rx="4" fill={blue} stroke={cyan} />
          {[
            [left, 167, 'A'],
            [right, 167, 'B'],
            [180, top, 'C'],
            [180, 167, 'D'],
          ].map(([x, y, key]) => (
            <g key={key} transform={`translate(${x} ${y})`}>
              <circle r="8" fill={steel} stroke={pale} />
              <circle r="3" fill="#122843" />
              <text y={key === 'D' ? 25 : key === 'C' ? 4 : -13} x={key === 'C' ? -20 : 0} fill={pale}>
                {key}
              </text>
            </g>
          ))}
          <Vector x={180} y={top - force - 9} X={180} Y={top - 9} />
          <text x="231" y={top - force / 2 - 4} fill={gold}>
            {fmt(res.P_kN)} kN
          </text>
          <text x="78" y={top * 0.5 + 58} fill={red}>
            {fmt(res.F_AC_kN)} kN
          </text>
          <text x="107" y="191" fill={cyan}>
            +{fmt(res.F_AD_kN)} kN
          </text>
          <text x="210" y={(top + 167) / 2 + 5} fill={pale}>
            CD = 0
          </text>
        </>
      )}
    </Drawing>
  );
}

export function TrussStage({ res, fa, interactive }: Props) {
  const [three, set] = useState(false);
  const lang = fa ? 'fa' : 'en';
  return (
    <section className="me-static">
      {interactive && (
        <div className="me-toolbar">
          <button aria-pressed={!three} onClick={() => set(false)}>
            <ChartSpline size={17} />
            {fa ? 'دوبعدی' : '2D'}
          </button>
          <button aria-pressed={three} onClick={() => set(true)}>
            <Box size={17} />
            {fa ? 'سه‌بعدی' : '3D'}
          </button>
        </div>
      )}
      <div className="me-viewport" data-three={three}>
        {three ? (
          <ErrorBoundary langMode={lang} onReset={() => set(false)}>
            <Suspense
              fallback={<div className="me-wait">{fa ? 'در حال ساخت خرپا…' : 'Building truss…'}</div>}
            >
              <Viewer
                mode="truss"
                langMode={lang}
                externalPhase={res.P_kN / 100}
                params={{ P: res.P_kN, h: res.height_m, L: res.span_m }}
                isDarkTheme
              />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <TrussDrawing res={res} fa={fa} />
        )}
      </div>
      <div className="me-legend">
        <span style={{ color: red }}>
          {fa ? 'فشار' : 'Compression'} <bdi dir="ltr">{fmt(res.F_AC_kN)} kN</bdi>
        </span>
        <span style={{ color: cyan }}>
          {fa ? 'کشش' : 'Tension'} <bdi dir="ltr">+{fmt(res.F_AD_kN)} kN</bdi>
        </span>
      </div>
    </section>
  );
}
