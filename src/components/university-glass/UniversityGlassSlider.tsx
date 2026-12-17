import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  acquireWebGLGlassSlot,
  detectLiquidGlassWebGLEligibility,
  releaseWebGLGlassSlot,
} from '../../platform/liquid_glass_policy';

const LazyWebGLRangeSlider = lazy(() =>
  import('../liquid-glass/controls/RangeSlider').then((m) => ({
    default: m.RangeSlider,
  }))
);

export interface UniversityGlassSliderProps {
  id?: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  ariaLabel: string;
  accentColor?: string;
  size?: 'sm' | 'md' | 'lg';
  cssOnly?: boolean;
}

/**
 * Lazy-loaded Liquid Glass RangeSlider wrapping verbatim MIT `controls/RangeSlider`
 * (bilalgursen/liquid-glass) inside an isolated `dir="ltr"` track so WebGL lens
 * geometry stays mathematically exact in both Persian RTL and English LTR layouts.
 */
export const UniversityGlassSlider: React.FC<UniversityGlassSliderProps> = ({
  id,
  value,
  onChange,
  min,
  max,
  step = 0.05,
  ariaLabel,
  accentColor = '#3291FF',
  size = 'sm',
  cssOnly = false,
}) => {
  const [useWebGL, setUseWebGL] = useState(false);

  useEffect(() => {
    if (cssOnly) {
      setUseWebGL(false);
      return;
    }
    if (!detectLiquidGlassWebGLEligibility()) return;
    if (!acquireWebGLGlassSlot()) return;
    setUseWebGL(true);
    return () => {
      releaseWebGLGlassSlot();
      setUseWebGL(false);
    };
  }, [cssOnly]);

  const fallbackSlider = (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={ariaLabel}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full home-eng-slider"
    />
  );

  if (!useWebGL) {
    return fallbackSlider;
  }

  return (
    <div dir="ltr" className="w-full py-0.5">
      <Suspense fallback={fallbackSlider}>
        <LazyWebGLRangeSlider
          value={value}
          onChange={onChange}
          min={min}
          max={max}
          step={step}
          label=""
          showValue={false}
          color={accentColor}
          size={size}
        />
      </Suspense>
    </div>
  );
};
