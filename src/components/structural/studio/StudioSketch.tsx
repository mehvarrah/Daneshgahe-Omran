import React from 'react';
import { axial, materials, type StudioInput } from '../../../lib/structural/studio_response';

// A cross-section view remains interactive if WebGL is blocked or loses its context.
export function StudioSketch({ input: s, fa }: { input: StudioInput; fa: boolean }) {
  const p = s.progress;
  const samples = Array.from({ length: 41 }, (_, i) => i / 40);
  const a = axial(p),
    m = materials(p);
  const blue = '#0873ee',
    orange = '#f06724';
  const drift = a.amplitude * 1.6;
  return (
    <div className="fem-unavailable">
      <svg viewBox="0 0 310 175" fill="none" stroke="#698ab0" strokeWidth="5" strokeLinecap="round">
        {s.scene === 'cantilever' ? (
          <>
            <path d="M25 25V148 M26 70H282" strokeDasharray="5 6" strokeWidth="2" />
            <polyline
              stroke={blue}
              strokeWidth="11"
              points={samples
                .map((t) => 25 + 260 * t + ',' + (70 - s.beam.deflection(4 * t) * p * 1.54))
                .join(' ')}
            />
            <path
              stroke={orange}
              transform={`translate(${25 + 65 * s.beam.a},${59 - s.beam.deflection(s.beam.a) * p * 1.54})`}
              d="M0 -40V0 M-7 -9L0 0L7 -9"
            />
          </>
        ) : s.scene === 'cross_section' ? (
          <>
            <path d="M80 14V158 M203 14V158" />
            {samples
              .filter((_, i) => i % 4 === 0)
              .map((t) => (
                <g key={t} transform={`translate(0,${14 + 144 * t})`}>
                  <path
                    stroke={t > 0.5 ? blue : orange}
                    d={`M80 0h${(((1 - 2 * t) * 62 * s.moment) / 180) * p}`}
                  />
                  <path stroke={orange} d={`M203 0h${((4 * t * (1 - t) * 80 * s.shear) / 140) * p}`} />
                </g>
              ))}
          </>
        ) : s.scene === 'load_path' ? (
          <>
            <path d="M54 144V62H256V144" strokeWidth="19" />
            <path
              d="M154 8V48 M146 36L154 48L162 36M154 62H54V144M154 62H256V144"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - p}
              stroke={orange}
            />
          </>
        ) : (
          <>
            <path d="M31 151H118 M191 151H278" />
            <path
              d={`M74 144V${42 - 25 * p}`}
              stroke={blue}
              strokeWidth={s.scene === 'material_lab' ? 24 : 16}
            />
            {s.scene === 'material_lab' ? (
              <>
                <path d={`M234 123V${58 + p * 18}`} stroke="#afbdca" strokeWidth="50" />
                {m.concreteStrain > 0.002 && <path d="M213 81L235 94L227 103L250 126" stroke={orange} />}
              </>
            ) : (
              <polyline
                stroke={orange}
                strokeWidth="16"
                points={samples
                  .map((t) => 234 + drift * Math.sin(t * Math.PI) + ',' + (144 - (102 - p * 25) * t))
                  .join(' ')}
              />
            )}
          </>
        )}
      </svg>
      <span>{fa ? 'نمای دوبعدی · WebGL در دسترس نیست' : '2D view · WebGL unavailable'}</span>
    </div>
  );
}
