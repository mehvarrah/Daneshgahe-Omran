import { useState, useRef, useEffect, useId } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import type { LangMode } from '../../../../contracts/app';
import { prefersReducedMotion } from '../../../../platform/webgl/motion_preferences';
import { Drawing, paints } from '../../studio/Drawing';
import { animateVisible } from '../../studio/animateVisible';
import { materialsFrame } from './materials';
import { staticsFrame } from './statics';

export function ConceptPlate({ topic, lang }: { topic: string; lang: LangMode }) {
  const ref = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [position, setPosition] = useState(() => (prefersReducedMotion() ? 0.5 : 0));
  const cursor = useRef(position);
  const seek = (v: number) => {
    cursor.current = v;
    setPosition(v);
  };
  useEffect(() => {
    if (!playing) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pause = () => {
      if (mq.matches) setPlaying(false);
    };
    mq.addEventListener?.('change', pause);
    const stop = animateVisible(ref.current, (dt) => {
      seek(Math.min(1, cursor.current + dt / 7));
      if (cursor.current === 1) {
        setPlaying(false);
        return false;
      }
    });
    return () => {
      stop();
      mq.removeEventListener?.('change', pause);
    };
  }, [playing]);
  const fa = lang !== 'en';
  const action = playing
    ? fa
      ? 'مکث'
      : 'Pause'
    : position === 1
      ? fa
        ? 'پخش دوباره'
        : 'Replay'
      : fa
        ? 'پخش'
        : 'Play';
  const id = useId();
  const [steel, blue, brass] = paints(id);
  const params = { topic, steel, blue, brass, t: position };
  const scene = topic.startsWith('ch') ? materialsFrame(params) : staticsFrame(params);
  if (!scene) return null;
  const title = fa ? scene.fa : scene.en;
  return (
    <figure className="ce-plate" ref={ref} data-topic={topic}>
      <div className="ce-plate-view">
        <Drawing title={title} paintId={id}>
          {() => scene.art}
        </Drawing>
        <output dir="ltr" aria-live="off">
          {scene.value}
        </output>
      </div>
      <figcaption>
        <div className="ce-plate-note">{title}</div>
        {lang === 'bi' && (
          <div dir="ltr" lang="en">
            {scene.en}
          </div>
        )}
        <div className="ce-transport" dir="ltr">
          <button
            aria-label={action}
            type="button"
            onClick={() => {
              if (position === 1) seek(0);
              setPlaying(!playing);
            }}
          >
            {playing ? (
              <Pause size={17} fill="currentColor" />
            ) : position === 1 ? (
              <RotateCcw size={19} />
            ) : (
              <Play size={17} fill="currentColor" />
            )}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step=".001"
            value={position}
            aria-label={fa ? 'تغییر شکل آموزشی' : 'Scrub illustration'}
            aria-valuetext={scene.value}
            onChange={(event) => {
              setPlaying(false);
              seek(event.currentTarget.valueAsNumber);
            }}
          />
        </div>
      </figcaption>
    </figure>
  );
}
