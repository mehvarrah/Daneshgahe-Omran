import { ArrowRight, Check, X, Flame, PlayCircle, Trophy, Volume2, VolumeX, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { toPersianDigits as digits } from '../../lib/konkoor_reverse/scoring';
import type { MemoryGameCard } from '../../lib/konkoor_reverse/memory_games_engine';

interface HeaderProps {
  title: string;
  icon?: LucideIcon;
  label: string;
  progress: number | ('hit' | 'miss' | 'current' | 'pending')[];
  score?: number;
  combo?: number;
  muted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  children?: ReactNode;
}

export function GameHeader({title, icon: Icon = PlayCircle, label, progress, score, combo,
  muted, onToggleMute, onBack, children}: HeaderProps) {
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const stage = header.current?.closest<HTMLElement>('.mg-stage');
    if (stage && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({block: 'start'});
  }, [label]);

  return <header className="mg-hud" ref={header}>
    <div className="mg-hud-title">
      <Icon size={28} aria-hidden="true"/>
      <h2>{title}</h2>
      <button type="button" onClick={onToggleMute} aria-label={muted ? 'روشن کردن صدا' : 'بی‌صدا کردن'}>
        {muted ? <VolumeX size={19}/> : <Volume2 size={19}/>}
      </button>
      <button type="button" onClick={onBack} data-testid={score == null ? 'couch-exit' : 'game-exit'}>
        خروج<ArrowRight size={17}/>
      </button>
    </div>
    <div className="mg-hud-line">
      <span aria-live="polite">{label}</span>
      {children}
      {combo != null && <span title="پاسخ‌های درست پیاپی"><Flame size={17}/><bdi dir="ltr">×{digits(combo)}</bdi></span>}
      {score != null && <span title="امتیاز"><Trophy size={17}/>{digits(score)}</span>}
    </div>
    {Array.isArray(progress) ? (
      <ol className="mg-steps" aria-label="نتیجهٔ پرسش‌ها">
        {progress.map((step, i) => <li key={i} data-step={step}
          aria-current={step === 'current' ? 'step' : undefined}
          aria-label={digits(i + 1) + '، ' + ({hit: 'درست', miss: 'نیاز به مرور', current: 'فعلی', pending: 'باقی‌مانده'})[step]}>
          {step === 'hit' ? <Check size={14}/> : step === 'miss' ? <X size={14}/> : null}
        </li>)}
      </ol>
    ) : (
      <div className="mg-hud-bar" role="progressbar" aria-label="پیشرفت" aria-valuenow={progress}>
        <div style={{width: progress + '%'}}/>
      </div>
    )}
  </header>;
}

export function CardSource({card}: {card: MemoryGameCard}) {
  const subject = card.subLabel || card.badgeLabelFa;
  return <div className="mg-prompt-meta">
    <span dir="auto">{subject}</span>
    {card.seenYears.length > 0 && <span>کنکور {card.seenYears.map(y => digits(y)).join('، ')}</span>}
  </div>;
}
