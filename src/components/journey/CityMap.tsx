import React from 'react';
import { Check } from 'lucide-react';
import type { BridgeTopologyId, CityLandmarkId, CityLandmarkSpec } from '../../data/journey/journey_bridge_catalog';
import type { EvaluatedCityLandmark } from '../../lib/journey/capstone_city_engine';

const shortNames: Record<CityLandmarkId, string> = {
  city_bridge: 'Bridge', city_foundation: 'Foundation', city_frame: 'Frame',
  city_tower: 'Tower', city_roads: 'Roads', city_dam: 'Dam', city_retrofit: 'Retrofit',
};

function plot(spec: CityLandmarkSpec) {
  return [300 + (spec.isoX - 360) * 1.26, 206 + (spec.isoY - 210) * 1.52];
}

function Structure({ id, topology }: { id: CityLandmarkId; topology?: BridgeTopologyId }) {
  switch (id) {
    case 'city_bridge':
      return <g transform="skewY(-26)">
        <path d="M-51 -6h102V7H-51z" fill="#466ca3" stroke="#fdedb8" strokeWidth="3"/>
        <path d="M-51 0h102" stroke="#ffe897" strokeWidth="2" strokeDasharray="6 4"/>
        {topology !== 'beam_only' && <path
          d={topology === 'king_post' ? 'M-51 7L0 -29 51 7M0-29V7' : 'M-51 7l24-27h54L51 7M-27 7v-27L0 7l27-27V7M0-20V7'}
          fill="none" stroke="#ffb465" strokeWidth="4" strokeLinejoin="round"/>}
      </g>;
    case 'city_tower':
    case 'city_retrofit': {
      const tower = id === 'city_tower';
      const height = tower ? 68 : 47;
      return <g transform={`translate(0 ${-height})`}>
        <path d={`M-25 0l25 13v${height}l-25-13z`} fill={tower ? '#969ded' : '#33bbad'}/>
        <path d={`M25 0L0 13v${height}l25-13z`} fill={tower ? '#5753ae' : '#107885'}/>
        <path d="M-25 0L0-13 25 0 0 13z" fill={tower ? '#ffd6fb' : '#84f9cb'}/>
        {Array.from({ length: tower ? 6 : 4 }, (_, j) =>
          <path key={j} d={`M-22 ${7 + j*10}l19 10m6 0 19-10`} stroke="#fff1b2" strokeWidth="4" strokeDasharray="5 3"/>)}
        {tower ? <path d="M0 0v-21" stroke="white" strokeWidth="3"/> :
          <path d="M2 14l21 32m0-44L2 57" fill="none" stroke="#ffb895" strokeWidth="4"/>}
      </g>;
    }
    case 'city_frame':
      return <g fill="none" strokeWidth="4" strokeLinejoin="round">
        <path d="M-33 0v-48M0 17v-48M33 0v-48M0-17v-48" stroke="#96ebff"/>
        {[0, 20, 40].map(y => <path key={y} d={`M-33 ${y-48}l33-17 33 17-33 17z`} stroke="#70baff"/>)}
      </g>;
    case 'city_dam':
      return <g>
        <path d="M-46-9Q-14-35 33-14L46 0Q15-9-33 15z" fill="#63daff"/>
        <path d="M-41-22Q0-45 40-22L32 10Q0-6-32 10Z" fill="#8caad6" stroke="#d5e6ff" strokeWidth="4"/>
        <path d="M-20-17l2 31M0-20v37M20-17l-2 31" fill="none" stroke="#6bfcff" strokeWidth="9"/>
      </g>;
    case 'city_roads':
      return <g fill="none">
        <path d="M-40-21l80 42M-40 21l80-42" stroke="#101c47" strokeWidth="18"/>
        <path d="M-40-21l80 42M-40 21l80-42" stroke="#ffd573" strokeWidth="2.5" strokeDasharray="7 4"/>
        <path d="M-32-11Q0-39 34-4" stroke="#abcdf8" strokeWidth="6"/>
      </g>;
    case 'city_foundation':
      return <g>
        <path d="M-43-5L0 14 43-5V6L0 26-43 6Z" fill="#b16a4d"/>
        <path d="M-43-5L0-25 43-5 0 15Z" fill="#ffca86" stroke="#ffecbe" strokeWidth="3"/>
        <path d="M-21-5v-21M0 4v-21M21-5v-21M0-15v-21" stroke="#fff2cf" strokeWidth="8"/>
      </g>;
  }
}

function Island() {
  const streets = 'M40 206L300 72 560 206 300 340zM170 139L430 273M170 273L430 139';
  return <>
    <defs>
      <linearGradient id="m6-land" x2="0" y2="1">
        <stop stopColor="#285293"/><stop offset="1" stopColor="#212f66"/>
      </linearGradient>
      <linearGradient id="m6-channel" x2="1" y2="0">
        <stop stopColor="#2576ef"/><stop offset=".58" stopColor="#38cae9"/><stop offset="1" stopColor="#3472f8"/>
      </linearGradient>
      <g id="m6-pine">
        <path d="M0 0v-10" stroke="#feb785" strokeWidth="4"/>
        <path d="M-11-6L0-35 11-6 0-3Z" fill="#25bbad"/><path d="M0-35L11-6 0-3Z" fill="#0b737d"/>
      </g>
    </defs>
    <path d="M12 206v22l288 161 288-161v-22" fill="#131e53" stroke="#5389de" strokeWidth="2"/>
    <path d="M12 206L300 45 588 206 300 367Z" fill="url(#m6-land)" stroke="#77bdff" strokeWidth="3"/>
    <path d={streets} stroke="#122344" strokeWidth="15" fill="none"/>
    <path d={streets} stroke="#bce3ff" strokeWidth="2" strokeDasharray="7 7" fill="none"/>
    <path d="M148 130Q238 195 300 206T452 282L451 305Q367 252 293 241T124 141Z" fill="url(#m6-channel)" stroke="#87ecff" strokeWidth="2"/>
    <path d="M148 154l34 19m15 6 36 14m6 20 24 6m62 9 23 7m-6 8 37 15m30 7 28 17" stroke="#cdfbff" strokeWidth="3"/>
    {[[64,186],[79,175],[125,157],[300,90],[321,99],[483,153],[507,163],[527,173],[147,271],[281,327],[312,331],[480,267],[498,258]].map(([x,y]) =>
      <use key={x} href="#m6-pine" x={x} y={y}/>)}
    {Array.from({length: 30}, (_, k) => <circle key={k} cx={k*113%600} cy={k*79%400} r={k%3 ? 1.1 : 2} fill="#bafcff" opacity=".8"/>)}
  </>;
}

export function CityMap({ landmarks, selected, topology, fa, onSelect }: {
  landmarks: EvaluatedCityLandmark[];
  selected: CityLandmarkId;
  topology?: BridgeTopologyId;
  fa: boolean;
  onSelect: (id: CityLandmarkId) => void;
}) {
  const i = fa ? 0 : 1;
  return (
    <div className="trip-m6-iso-stage" data-testid="city-isometric-svg" role="group"
      aria-label={fa ? 'نقشهٔ شهر من' : 'My city map'}>
      <svg viewBox="0 0 600 412" aria-hidden="true">
        <Island/>
        {landmarks.map(({spec, unlocked}) => {
          const [x,y] = plot(spec);
          const active = selected === spec.id;
          return <g key={spec.id} transform={`translate(${x} ${y})`}>
            <path d="M-62 0L0-32 62 0 0 32Z" fill={active ? '#006add' : '#143468'} fillOpacity=".85"
              stroke={active ? '#fff3ba' : unlocked ? '#5dffbc' : '#7395c2'} strokeWidth={active ? 4 : 2}
              strokeDasharray={unlocked || active ? undefined : '5 4'}/>
            <Structure id={spec.id} topology={topology}/>
          </g>;
        })}
      </svg>
      {landmarks.map(({spec, unlocked}) => {
        const [x,y] = plot(spec);
        return <button key={spec.id} type="button" className="trip-m6-pin"
          style={{left: `${x / 6}%`, top: `${y / 4.12}%`}}
          data-testid={`iso-landmark-${spec.id}`} aria-pressed={selected === spec.id}
          aria-label={`${spec.title[i]} · ${unlocked ? (fa ? 'ساخته‌شده' : 'Built') : (fa ? 'قفل' : 'Locked')}`}
          onClick={() => onSelect(spec.id)}>
          <span>{unlocked && <Check size={14}/>}{fa ? spec.structureLabel[0] : shortNames[spec.id]}</span>
        </button>;
      })}
    </div>
  );
}
