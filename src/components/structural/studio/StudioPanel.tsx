import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  Grid3X3,
  ListVideo,
  Pause,
  Play,
  RotateCcw,
  Scan,
  StepBack,
  StepForward,
} from 'lucide-react';
import type { LangMode } from '../../../contracts/app';
import type { AnimationSceneId } from '../../../contracts/calculator_modes';
import { TOPIC_ANIM_META, type TopicAnimId } from '../../../data/topic_anim_meta';
import {
  advance,
  beamBasis,
  type Experiment,
  type StudioInput,
} from '../../../lib/structural/studio_response';
import { prefersReducedMotion } from '../../../platform/webgl/motion_preferences';
import { lazyWithRetry } from '../../../platform/loading/lazy_import';
import { Readings, Explanation } from './StudioResults';

const Topic = lazyWithRetry(() =>
  import('../../animations/TopicAnimationPlayer').then((m) => ({ default: m.TopicAnimationPlayer })),
);
const Replica = lazyWithRetry(() =>
  import('../../mechanics/CantileverVideoReplica').then((m) => ({ default: m.CantileverVideoReplica })),
);

const scenes = [
  ['tension_comp', 'محوری', 'Axial', 'کشش و کمانش', 'Tension & buckling'],
  ['cantilever', 'طره', 'Beam', 'تیر طره‌ای', 'Cantilever'],
  ['cross_section', 'تنش', 'Stress', 'تنش در مقطع مستطیلی', 'Rectangular section'],
  ['material_lab', 'مصالح', 'Tests', 'آزمایش فولاد و بتن', 'Steel vs concrete'],
  ['load_path', 'باربری', 'Path', 'مسیر انتقال بار', 'Load path'],
] as const;
interface Props {
  langMode: LangMode;
  initialScene?: AnimationSceneId;
  theme?: 'light' | 'dark';
  compact?: boolean;
  stage: React.ComponentType<{
    input: StudioInput;
    reset: number;
    fa: boolean;
    onVisible: (v: boolean) => void;
  }>;
}
const methods = {
  tension_comp: ['مدل اویلر · تغییر شکل بزرگ‌نمایی شده', 'Euler model · amplified motion'],
  cantilever: ['حل FEM · خیز ۲۴ برابر', 'Frame FEM · 24× deflection'],
  cross_section: ['نظریهٔ تیر · مقطع توپر', 'Beam theory · solid section'],
  material_lab: ['رفتار نمونه · تغییر شکل بزرگ‌نمایی شده', 'Illustrative curves · amplified motion'],
  load_path: ['تعادل استاتیکی · قاب متقارن', 'Statics · symmetric frame'],
};
const rates = [0.5, 1, 1.8];

export function StudioPanel({ langMode, initialScene = 'tension_comp', compact, stage: Stage }: Props) {
  const fa = langMode !== 'en';
  const [scene, setScene] = useState<Experiment>(initialScene);
  const [topic, setTopic] = useState<TopicAnimId | 'replica' | ''>('');
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 0.48 : 0.08));
  const [visible, setVisible] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [position, setPosition] = useState(0.85);
  const [moment, setMoment] = useState(144);
  const [shear, setShear] = useState(105);
  const [mesh, setMesh] = useState(true);
  const [reset, setReset] = useState(0);
  const beam = useMemo(() => beamBasis(position), [position]);
  const input = { scene, progress, playing, speed, beam, shear, moment, mesh };
  const item = scenes.find((s) => s[0] === scene)!;
  const title = fa ? item[3] : item[4];
  useEffect(() => {
    setScene(initialScene);
    setTopic('');
  }, [initialScene]);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      if (motion.matches) setPlaying(false);
    };
    motion.addEventListener?.('change', stop);
    return () => motion.removeEventListener?.('change', stop);
  }, []);
  useEffect(() => {
    if (!playing || !visible || topic) return;
    let last = performance.now(),
      frame = 0;
    function tick(now: number) {
      if (now - last >= 32) {
        const dt = Math.min(0.12, (now - last) / 1000);
        last = now;
        setProgress((p) => advance(p, dt, speed));
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, topic, speed]);
  useEffect(() => {
    if (progress >= 1) setPlaying(false);
  }, [progress]);

  function scrub(p: number) {
    setPlaying(false);
    setProgress(Math.max(0, Math.min(p, 1)));
  }
  function toggle() {
    if (progress === 1) setProgress(0);
    setPlaying(!playing);
  }
  function choose(id: Experiment) {
    setTopic('');
    if (scene === id) return;
    setScene(id);
    setProgress(playing ? 0.08 : 0.66);
  }

  const library = (
    <label className="fem-more">
      <ListVideo size={19} />
      {fa ? 'انیمیشن‌های ۱۶ فصل و سازهٔ بتنی' : '16 chapters & concrete structures'}
      <ChevronDown size={17} />
      <select
        aria-label={fa ? 'فهرست کامل انیمیشن‌ها' : 'All animations'}
        value={topic}
        onChange={(e) => {
          setTopic(e.target.value as typeof topic);
          e.target.closest('.fem-studio')?.scrollIntoView({ block: 'start' });
        }}
      >
        <option value="">{fa ? 'انتخاب انیمیشن' : 'Select an animation'}</option>
        {(Object.keys(TOPIC_ANIM_META) as TopicAnimId[]).map((id) => (
          <option key={id} value={id}>
            {fa ? TOPIC_ANIM_META[id].fa : TOPIC_ANIM_META[id].en}
          </option>
        ))}
        <option value="replica">{fa ? 'طره و شکست برشی نمایشی' : 'Cantilever fracture illustration'}</option>
      </select>
    </label>
  );
  return (
    <section className="fem-studio" aria-label={fa ? 'آزمایش‌های سازه' : 'Structural experiments'}>
      <div className="fem-picker" role="group" aria-label={fa ? 'نوع آزمایش' : 'Experiment'}>
        {scenes.map(([id, shortFa, shortEn, nameFa, nameEn]) => (
          <button
            type="button"
            key={id}
            data-experiment={id}
            title={fa ? nameFa : nameEn}
            aria-label={fa ? shortFa + '، ' + nameFa : shortEn + ' · ' + nameEn}
            aria-pressed={!topic && scene === id}
            onClick={() => choose(id)}
          >
            {fa ? shortFa : shortEn}
          </button>
        ))}
      </div>
      {topic ? (
        <React.Suspense fallback={<p role="status">{fa ? 'بارگیری مدل…' : 'Loading model…'}</p>}>
          {library}
          <button className="fem-return" type="button" onClick={() => setTopic('')}>
            {fa ? 'بازگشت به آزمایش‌ها' : 'Back to experiments'}
          </button>
          {topic === 'replica' ? (
            <Replica langMode={langMode} compact={compact} />
          ) : (
            <Topic key={topic} topicId={topic} langMode={langMode} compact={compact} />
          )}
        </React.Suspense>
      ) : (
        <div className="fem-layout">
          <div className="fem-player">
            <div className="fem-viewport">
              <div className="fem-title">
                <h2>
                  {title}
                  <small dir={fa ? 'rtl' : 'ltr'}>
                    {langMode === 'bi' ? item[4] : methods[scene][fa ? 0 : 1]}
                  </small>
                </h2>
                {scene !== 'load_path' && (
                  <button
                    type="button"
                    aria-label={fa ? 'شبکهٔ نمایشی سطح' : 'Surface grid'}
                    title={fa ? 'شبکهٔ نمایشی سطح' : 'Surface grid'}
                    aria-pressed={mesh}
                    onClick={() => setMesh(!mesh)}
                  >
                    <Grid3X3 size={18} />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={fa ? 'بازنشانی دوربین' : 'Reset camera'}
                  onClick={() => setReset((r) => r + 1)}
                >
                  <Scan size={20} />
                </button>
              </div>
              <Stage input={input} reset={reset} fa={fa} onVisible={setVisible} />
              <Readings input={input} fa={fa} />
            </div>
            <div className="fem-deck">
              <div className="fem-time" dir="ltr">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step=".001"
                  value={progress}
                  aria-label={fa ? 'پیشرفت آزمایش' : 'Experiment progress'}
                  aria-valuetext={Math.round(progress * 100) + '%'}
                  style={{ '--progress': progress * 100 + '%' } as React.CSSProperties}
                  onChange={(e) => scrub(e.target.valueAsNumber)}
                />
                <output>{Math.round(progress * 100)}%</output>
              </div>
              <div className="fem-transport" dir="ltr">
                <button type="button" onClick={() => scrub(0)} aria-label={fa ? 'از ابتدا' : 'Rewind'}>
                  <RotateCcw size={19} />
                </button>
                <button
                  type="button"
                  onClick={() => scrub(progress - 0.05)}
                  aria-label={fa ? 'گام قبل' : 'Step back'}
                >
                  <StepBack size={20} />
                </button>
                <button
                  className="fem-play"
                  type="button"
                  onClick={toggle}
                  aria-label={playing ? (fa ? 'توقف' : 'Pause') : fa ? 'پخش' : 'Play'}
                >
                  {playing ? (
                    <Pause size={21} fill="currentColor" />
                  ) : progress === 1 ? (
                    <RotateCcw size={23} />
                  ) : (
                    <Play size={22} fill="currentColor" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => scrub(progress + 0.05)}
                  aria-label={fa ? 'گام بعد' : 'Step ahead'}
                >
                  <StepForward size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setSpeed(rates[(rates.indexOf(speed) + 1) % rates.length])}
                  aria-label={fa ? 'سرعت پخش ' + speed : 'Speed ' + speed}
                >
                  {speed}×
                </button>
              </div>
            </div>
          </div>
          <div className="fem-notes">
            {scene === 'cantilever' && (
              <Slider
                title={fa ? 'محل بار از تکیه‌گاه' : 'Load from support'}
                value={position}
                max={1}
                min={0.25}
                step={0.025}
                label={beam.a.toFixed(2) + ' m'}
                change={setPosition}
              />
            )}
            {scene === 'cross_section' && (
              <>
                <Slider
                  title={fa ? 'لنگر هدف' : 'Target moment'}
                  value={moment}
                  max={180}
                  label={moment + ' kN·m'}
                  change={setMoment}
                />
                <Slider
                  title={fa ? 'برش هدف' : 'Target shear'}
                  value={shear}
                  max={140}
                  label={shear + ' kN'}
                  change={setShear}
                />
              </>
            )}
            <Explanation input={input} fa={fa} />
            {library}
          </div>
        </div>
      )}
    </section>
  );
}

function Slider({
  title,
  label,
  value,
  min = 0,
  max,
  step = 1,
  change,
}: {
  title: string;
  label: string;
  value: number;
  min?: number;
  max: number;
  step?: number;
  change: (n: number) => void;
}) {
  return (
    <label className="fem-setting">
      <span>{title}</span>
      <bdi dir="ltr">{label}</bdi>
      <input
        type="range"
        aria-label={title}
        aria-valuetext={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}
