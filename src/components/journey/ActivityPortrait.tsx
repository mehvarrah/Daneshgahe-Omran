import React from 'react';
import { Flame, Medal, Zap } from 'lucide-react';
import type { CalendarCell } from '../../lib/journey/profile_analytics';
import { useOptionalAccountSession } from '../account/AccountSessionContext';
import { ProfileAvatar } from '../account/ProfileAvatar';
import './portrait.css';

type Props = {
  calendar: CalendarCell[];
  xp: number;
  streak: number;
  best: number;
  en: boolean;
};

export function ActivityPortrait({ calendar, xp, streak, best, en }: Props) {
  const account = useOptionalAccountSession();
  const profile = account?.status === 'signed_in' ? account.profile : null;
  const n = (value: number) => value.toLocaleString(en ? 'en-US' : 'fa-IR');
  const days = calendar.filter(day => day.level > 0).length;
  const metrics = [
    { icon: Zap, value: xp, label: en ? 'Total XP' : 'امتیاز XP' },
    { icon: Flame, value: streak, label: en ? 'Day streak' : 'استمرار فعلی' },
    { icon: Medal, value: Math.max(best, streak), label: en ? 'Best streak' : 'بهترین رکورد' },
  ];
  return <header className="jy-portrait">
    <div className="jy-portrait-day">
      <div className="jy-orbit" aria-hidden="true">
        <svg viewBox="0 0 108 108">
          {calendar.map(({date,level},i) =>
            <g key={date} transform={`rotate(${(i+1)*360/calendar.length} 54 54)`}>
              <path d={`M54 15v-${4+level*2.15}`} stroke={level ? '#0bb598' : 'currentColor'}
                strokeOpacity={level ? 1 : .2} strokeWidth="4" strokeLinecap="round"
                style={{animationDelay:i*19+'ms'}}/>
            </g>
          )}
        </svg>
        {profile ? <ProfileAvatar displayName={profile.displayName} avatarUrl={profile.avatarUrl} size="lg"/> :
          <img alt="" width="62" height="62" src="/images/omran-c/avatar.webp"/>}
      </div>
      <div>
        <h1>{profile?.displayName?.trim() || (en ? 'My progress' : 'پیشرفت من')}</h1>
        <p>{en ? `${n(days)} active days in the last ${n(calendar.length)}` : `${n(days)} روز فعال در ${n(calendar.length)} روز گذشته`}</p>
      </div>
    </div>
    <div className="jy-bubbles">
      {metrics.map(({ icon: Icon, value, label }) => <div key={label}>
        <Icon size={20} aria-hidden="true"/>
        <strong>{n(value)}</strong>
        <span>{label}</span>
      </div>)}
    </div>
  </header>;
}
