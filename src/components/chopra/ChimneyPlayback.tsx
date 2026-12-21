import { useEffect, useState, type MutableRefObject } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import type { RecordMotion } from '../../lib/chopra/chopra_sim_engine';

interface PlaybackProps {
  fa: boolean;
  motion: RecordMotion;
  peakTime: number;
  clock: MutableRefObject<number>;
  playing: boolean;
  setPlaying: (playing: boolean) => void;
  reset: () => void;
}

// The active canvas owns the clock. Sample only the readout while it plays so
// neither the WebGL scene nor the history chart has to re-render for a seek.
export function ChimneyPlayback({ fa, motion, peakTime, clock, playing, setPlaying, reset }: PlaybackProps) {
  const [time, setTime] = useState(() => clock.current % motion.duration);
  useEffect(() => {
    const sync = () => setTime(clock.current % motion.duration);
    sync();
    if (!playing) return;
    const id = window.setInterval(sync, 50);
    return () => window.clearInterval(id);
  }, [playing, clock, motion.duration]);

  function seek(t: number) {
    setPlaying(false);
    // Keep the last slider position just before the animation loops back to zero.
    clock.current = Math.min(t, motion.duration - 1e-8);
    setTime(clock.current);
  }
  const action = 'min-h-11 rounded-xl font-bold flex items-center justify-center gap-1 px-2 cursor-pointer';
  const tip = motion.mmAt(time).toFixed(1) + ' mm';
  const instant = time.toFixed(3) + ' s';
  return (
    <div data-testid="ch08-playback" className="rounded-2xl bg-sky-50 dark:bg-slate-800 p-2 text-sm">
      <div className="flex items-center justify-between px-1 tabular-nums">
        <span>
          {fa ? 'حرکت نوک' : 'Tip motion'}{' '}
          <bdi dir="ltr" className="font-bold">
            {tip}
          </bdi>
        </span>
        <bdi dir="ltr">{instant}</bdi>
      </div>
      <input
        type="range"
        dir="ltr"
        min={0}
        max={motion.duration}
        step={0.002}
        aria-label={fa ? 'زمان رکورد ال‌سنترو' : 'El Centro record time'}
        aria-valuetext={instant + ', ' + tip}
        value={time}
        onChange={(event) => seek(event.currentTarget.valueAsNumber)}
        className="w-full cursor-pointer accent-[#0062cb] block"
      />
      <div className="flex flex-wrap gap-1 justify-between">
        <button
          type="button"
          className={action + ' flex-1 bg-[#005cc5] text-white'}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
          {playing ? (fa ? 'مکث' : 'Pause') : fa ? 'پخش' : 'Play'}
        </button>
        <button
          type="button"
          className={action + ' flex-1 bg-white dark:bg-slate-700 whitespace-nowrap'}
          onClick={() => seek(peakTime)}
        >
          {fa ? 'اوج حرکت' : 'Peak'}
        </button>
        <button
          type="button"
          className={action + ' w-11'}
          onClick={() => seek((time + 0.02) % motion.duration)}
          aria-label={fa ? '۲۰ میلی‌ثانیه جلو' : 'Step forward 20 ms'}
          title={fa ? '۲۰ میلی‌ثانیه جلو' : 'Step forward 20 ms'}
        >
          <StepForward size={18} />
        </button>
        <button
          type="button"
          className={action + ' w-11'}
          onClick={() => {
            reset();
            setTime(0);
          }}
          aria-label={fa ? 'بازنشانی رکورد و پارامترها' : 'Reset record and parameters'}
          title={fa ? 'بازنشانی رکورد و پارامترها' : 'Reset record and parameters'}
        >
          <RotateCcw size={17} />
        </button>
      </div>
    </div>
  );
}
