import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import {
  type KonkoorVisualSceneId,
  getKonkoorSceneById,
  isolateRtlMath,
} from '../../lib/math/konkoor_visual_engine';
import { renderKonkoorVisualScene } from './konkoor_visual_renderers';

export interface KonkoorMathVisualStageProps {
  sceneId: KonkoorVisualSceneId;
  langMode: LangMode;
  compact?: boolean;
  onOpenLesson?: (lessonId: string) => void;
}

type SpeedMultiplier = 0.5 | 1 | 1.5;

export const KonkoorMathVisualStage: React.FC<KonkoorMathVisualStageProps> = ({
  sceneId,
  langMode,
  compact = false,
  onOpenLesson,
}) => {
  const isFa = langMode !== 'en';
  const isRtl = langMode !== 'en';
  const t = (fa: string, en: string) => (isFa ? fa : en);

  const scene = useMemo(() => getKonkoorSceneById(sceneId), [sceneId]);
  const param1 = scene.params[0];
  const param2 = scene.params[1];

  const [p1, setP1] = useState<number>(param1.defaultValue);
  const [p2, setP2] = useState<number>(param2 ? param2.defaultValue : 0);
  const [phase, setPhase] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(() => !prefersReducedMotion());
  const [speed, setSpeed] = useState<SpeedMultiplier>(1);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const animClockRef = useRef<number>(0);

  // Reset parameters cleanly whenever scene changes
  useEffect(() => {
    setP1(param1.defaultValue);
    setP2(param2 ? param2.defaultValue : 0);
    setPhase(0);
    animClockRef.current = 0;
    lastTimeRef.current = null;
    setPlaying(!prefersReducedMotion());
  }, [sceneId, param1.defaultValue, param2]);

  // Smooth RAF animation loop sweeping the primary parameter sinusoidally
  useEffect(() => {
    if (!playing || typeof window === 'undefined') {
      lastTimeRef.current = null;
      return undefined;
    }

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;
      animClockRef.current += dt * speed;
      const clock = animClockRef.current;

      setPhase(clock);

      // Gentle smooth oscillation across parameter 1 range
      const wave = 0.5 - 0.5 * Math.cos(clock * 0.72);
      const rawVal = param1.min + wave * (param1.max - param1.min);
      const snapped =
        param1.step >= 1
          ? Math.round(rawVal / param1.step) * param1.step
          : Number((Math.round(rawVal / param1.step) * param1.step).toFixed(3));
      setP1(Math.max(param1.min, Math.min(param1.max, snapped)));

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = null;
      lastTimeRef.current = null;
    };
  }, [playing, speed, param1.min, param1.max, param1.step]);

  const rendered = useMemo(
    () => renderKonkoorVisualScene(scene.id, p1, p2, phase, isFa),
    [scene.id, p1, p2, phase, isFa]
  );

  const handleManualP1 = (val: number) => {
    setPlaying(false);
    setP1(val);
  };

  const handleManualP2 = (val: number) => {
    setP2(val);
  };

  const handleReset = () => {
    animClockRef.current = 0;
    setPhase(0);
    setP1(param1.defaultValue);
    if (param2) setP2(param2.defaultValue);
    setPlaying(true);
  };

  return (
    <section
      className={`kmv-stage-shell${compact ? ' is-compact' : ''}`}
      dir={isRtl ? 'rtl' : 'ltr'}
      data-testid="konkoor-math-visual-stage"
      data-scene-id={scene.id}
    >
      {/* Top Cinema Stage (Deep Obsidian Math Blackboard) */}
      <div className="kmv-cinema">
        <div className="kmv-cinema-top">
          <div className="kmv-cinema-meta">
            <span className="kmv-cinema-index tabular-nums">
              {isFa ? scene.badgeFa : scene.badgeEn}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isFa ? scene.examWeightFa : scene.examWeightEn}</span>
          </div>

          <h3 className="kmv-cinema-title">
            {isFa ? scene.titleFa : scene.titleEn}
          </h3>

          <div className="kmv-formula-center" dir="ltr">
            <TextbookMath expr={scene.formulaLatex} displayMode={false} size="sm" />
          </div>
        </div>

        {/* Crisp Vector SVG Animation Stage */}
        <div className="kmv-canvas-frame">
          <svg
            viewBox="0 0 680 340"
            className="kmv-svg"
            role="img"
            aria-label={isFa ? scene.titleFa : scene.titleEn}
          >
            <defs>
              <filter id="kmvGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <marker id="kmvArrAxis" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#475569" />
              </marker>
              <marker id="kmvArrCyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
              </marker>
              <marker id="kmvArrPink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#F472B6" />
              </marker>
              <marker id="kmvArrGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
              </marker>
              <marker id="kmvArrGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
              </marker>
            </defs>

            {/* Subtle blackboard grid */}
            <g opacity="0.16" stroke="#38BDF8" strokeWidth="0.6">
              {[85, 170, 255, 340, 425, 510, 595].map((gx) => (
                <line key={`gx-${gx}`} x1={gx} y1="16" x2={gx} y2="324" />
              ))}
              {[58, 118, 178, 238, 298].map((gy) => (
                <line key={`gy-${gy}`} x1="20" y1={gy} x2="660" y2={gy} />
              ))}
            </g>

            {rendered.svgBody}
          </svg>
        </div>

        {/* Live Numeric Equation Strip (synced at 60fps) */}
        <div className="kmv-metrics-strip" dir="ltr">
          {rendered.metrics.map((m) => (
            <div key={m.label} className="kmv-metric-cell">
              <span className="kmv-metric-label">{m.label}</span>
              <span className="kmv-metric-val tabular-nums" style={{ color: m.color }}>
                {m.value}
              </span>
            </div>
          ))}
        </div>

        {/* Live Dynamic State Banner */}
        {(rendered.statusBadgeFa || rendered.statusBadgeEn) && (
          <div className="kmv-state-line">
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#38BDF8]" aria-hidden="true" />
            <span>
              {isFa
                ? isolateRtlMath(rendered.statusBadgeFa ?? '')
                : rendered.statusBadgeEn}
            </span>
          </div>
        )}
      </div>

      {/* Interactive Controls & Parameter Sliders */}
      <div className="kmv-controls-bar">
        <div className="kmv-transport">
          <button
            type="button"
            className="kmv-play-btn"
            onClick={() => setPlaying((prev) => !prev)}
            aria-label={playing ? t('توقف انیمیشن', 'Pause animation') : t('پخش انیمیشن', 'Play animation')}
            data-testid="kmv-play-toggle"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playing ? t('توقف', 'Pause') : t('پخش خودکار', 'Play')}</span>
          </button>

          <button
            type="button"
            className="kmv-icon-btn"
            onClick={handleReset}
            aria-label={t('شروع مجدد', 'Reset animation')}
            title={t('بازنشانی', 'Reset')}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="kmv-speed-group" role="group" aria-label={t('سرعت پخش', 'Playback speed')}>
            {([0.5, 1, 1.5] as SpeedMultiplier[]).map((sp) => (
              <button
                key={sp}
                type="button"
                className={`kmv-speed-btn tabular-nums${speed === sp ? ' is-active' : ''}`}
                aria-pressed={speed === sp}
                onClick={() => setSpeed(sp)}
              >
                {sp}×
              </button>
            ))}
          </div>
        </div>

        <div className="kmv-sliders">
          <label className="kmv-slider-field">
            <span className="kmv-slider-head">
              <span>{isFa ? isolateRtlMath(param1.labelFa) : param1.labelEn}</span>
              <strong className="tabular-nums" dir="ltr">
                {p1}
                {param1.unit ?? ''}
              </strong>
            </span>
            <input
              type="range"
              dir="ltr"
              min={param1.min}
              max={param1.max}
              step={param1.step}
              value={p1}
              onChange={(e) => handleManualP1(Number(e.target.value))}
              className="kmv-range"
              data-testid="kmv-slider-p1"
            />
          </label>

          {param2 && (
            <label className="kmv-slider-field">
              <span className="kmv-slider-head">
                <span>{isFa ? isolateRtlMath(param2.labelFa) : param2.labelEn}</span>
                <strong className="tabular-nums" dir="ltr">
                  {p2}
                  {param2.unit ?? ''}
                </strong>
              </span>
              <input
                type="range"
                dir="ltr"
                min={param2.min}
                max={param2.max}
                step={param2.step}
                value={p2}
                onChange={(e) => handleManualP2(Number(e.target.value))}
                className="kmv-range"
                data-testid="kmv-slider-p2"
              />
            </label>
          )}
        </div>
      </div>

      {/* Golden Visual Memory Anchor + Konkoor Exam Trick */}
      <div className="kmv-takeaways">
        <div className="kmv-takeaway-item is-memory">
          <div className="kmv-takeaway-head">
            <span>{t('یک‌بار ببین، برای همیشه یادت بماند', 'See it once. Never forget it.')}</span>
          </div>
          <p>{isFa ? isolateRtlMath(scene.memoryHookFa) : scene.memoryHookEn}</p>
        </div>

        <div className="kmv-takeaway-item is-exam">
          <div className="kmv-takeaway-head">
            <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('تکنیک سرعتی و تلهٔ کنکور ارشد', 'Master’s Exam Shortcut & Trap')}</span>
          </div>
          <p>{isFa ? isolateRtlMath(scene.examTipFa) : scene.examTipEn}</p>
          {onOpenLesson && (
            <button
              type="button"
              className="kmv-lesson-cta"
              onClick={() => onOpenLesson(scene.lessonId)}
              data-testid="kmv-open-lesson-btn"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t(`باز کردن درسنامهٔ کامل (${scene.lessonCode})`, `Open Full Lesson (${scene.lessonCode})`)}
              </span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
