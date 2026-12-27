import React from 'react';
import './bridge-progress.css';

type Props = { finished: number; total: number; label: string };

// The cable-stayed bridge is decorative. Only the deck fill and survey marker encode progress.
export function BridgeProgress({ finished, total, label }: Props) {
  const max = Math.max(1, total);
  const completed = Math.min(max, Math.max(0, finished));
  return <div className="jy-span" role="progressbar" aria-label={label}
    aria-valuemin={0} aria-valuemax={max} aria-valuenow={completed}>
    <svg viewBox="0 0 360 70" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M0 56Q69 12 135 45T245 40Q286 21 360 54V69H0Z" fill="#55cbb2" opacity=".22"/>
      <path d="M0 62Q138 47 240 60T360 57V70H0Z" fill="#51bbee" opacity=".32"/>
      <g stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
        {[88,272].map(x => <g key={x}>
          <path strokeWidth="5" d={`M${x} 12V61m-5 0h10`}/>
          <path className="jy-stays" strokeWidth="1.6" pathLength="1"
            d={`M${x-80} 54L${x} 16l80 38m-20 0-60-30-60 30m20 0 40-22 40 22m-20 0-20-14-20 14`}/>
          <circle cx={x} cy="10" r="3" fill="#ff9562" stroke="none"/>
        </g>)}
        <path stroke="#39b9d1" strokeWidth="2" d="M20 63H53M153 61H188M198 65H212M296 63H343"/>
      </g>
    </svg>
    <div className="jy-span-deck" aria-hidden="true">
      <div style={{width: completed / max * 100 + '%'}}>
        <img src="/images/omran-c/avatar.webp" alt="" width="34" height="34"/>
      </div>
    </div>
  </div>;
}
