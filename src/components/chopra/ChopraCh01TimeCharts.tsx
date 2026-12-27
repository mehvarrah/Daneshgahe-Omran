import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  EL_CENTRO_1940_NS_G,
  EL_CENTRO_PGA_INDEX,
  clampNumber,
  convertDisp,
  convertForce,
  getUnitLabels,
  type SimulationResult,
  type UnitSystem,
} from '../../lib/chopra/chopra_ch01_lab_engine';
import { readDocumentDarkMode, subscribeDocumentDarkMode } from '../../platform/design/liquid_glass_policy';
import { TextbookMath } from '../lesson/TextbookMath';

function useChartDarkMode(explicit?: boolean): boolean {
  const [docDark, setDocDark] = useState<boolean>(() => explicit ?? readDocumentDarkMode());
  useEffect(() => {
    if (explicit !== undefined) return;
    setDocDark(readDocumentDarkMode());
    return subscribeDocumentDarkMode(setDocDark);
  }, [explicit]);
  return explicit ?? docDark;
}

export interface TimeChartSeriesDef {
  key: 'u' | 'ug' | 'ut' | 'fS' | 'fD' | 'fI' | 'pe';
  label: string;
  tex: string;
  colorLight: string;
  colorDark: string;
  dashed?: boolean;
  thick?: boolean;
}

export const DISP_SERIES_DEFS: readonly TimeChartSeriesDef[] = [
  { key: 'u', label: 'u(t)', tex: 'u(t)', colorLight: '#007AFF', colorDark: '#38BDF8', thick: true },
  { key: 'ug', label: 'ug(t)', tex: 'u_g(t)', colorLight: '#64748B', colorDark: '#94A3B8' },
  { key: 'ut', label: 'ut(t)', tex: 'u^t(t)', colorLight: '#0F273B', colorDark: '#E2E8F0', dashed: true },
];

export const FORCE_SERIES_DEFS: readonly TimeChartSeriesDef[] = [
  { key: 'fS', label: 'fS', tex: 'f_S', colorLight: '#6D28D9', colorDark: '#A78BFA', thick: true },
  { key: 'fD', label: 'fD', tex: 'f_D', colorLight: '#059669', colorDark: '#34D399' },
  { key: 'fI', label: 'fI', tex: 'f_I', colorLight: '#E11D48', colorDark: '#F87171' },
  { key: 'pe', label: 'p / p_eff', tex: 'p / p_{\\text{eff}}', colorLight: '#173B59', colorDark: '#E2E8F0', dashed: true },
];

interface SingleTimeChartProps {
  sim: SimulationResult;
  units: UnitSystem;
  isDark: boolean;
  kind: 'disp' | 'force';
  title: string;
  series: readonly TimeChartSeriesDef[];
  timeRef: React.MutableRefObject<number>;
  registerCursorDrawer: (fn: () => void) => () => void;
  onScrubStart: () => void;
  onScrubTime: (tSeconds: number) => void;
  onScrubEnd: () => void;
}

const PAD_L = 48;
const PAD_R = 14;
const PAD_T = 12;
const PAD_B = 22;

const SingleTimeChart: React.FC<SingleTimeChartProps> = ({
  sim,
  units,
  isDark,
  kind,
  title,
  series,
  timeRef,
  registerCursorDrawer,
  onScrubStart,
  onScrubTime,
  onScrubEnd,
}) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const baseCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const ovCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);

  const [enabledKeys, setEnabledKeys] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    series.forEach((s) => {
      init[s.key] = true;
    });
    return init;
  });

  const boundsRef = useRef({ W: 0, H: 0, ymin: -1, ymax: 1 });
  const scrubRef = useRef(false);

  const getVal = useCallback(
    (key: TimeChartSeriesDef['key'], idx: number) => {
      const raw = sim[key][idx];
      return kind === 'disp' ? convertDisp(raw, units) : convertForce(raw, units);
    },
    [sim, kind, units]
  );

  const drawCursor = useCallback(() => {
    const ov = ovCanvasRef.current;
    if (!ov) return;
    const { W, H, ymin, ymax } = boundsRef.current;
    if (W < 10 || H < 10) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ctx = ov.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.direction = 'ltr';
    ctx.clearRect(0, 0, W, H);

    const t = clampNumber(timeRef.current, 0, sim.dur);
    const x = PAD_L + (t / sim.dur) * (W - PAD_L - PAD_R);
    const toY = (v: number) => PAD_T + ((ymax - v) / (ymax - ymin)) * (H - PAD_T - PAD_B);

    ctx.strokeStyle = isDark ? 'rgba(226, 232, 240, 0.55)' : 'rgba(15, 39, 59, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, PAD_T);
    ctx.lineTo(x, H - PAD_B);
    ctx.stroke();

    const idx = clampNumber(Math.round(t / sim.dt), 0, sim.n - 1);
    series.forEach((s) => {
      if (!enabledKeys[s.key]) return;
      ctx.fillStyle = isDark ? s.colorDark : s.colorLight;
      ctx.beginPath();
      ctx.arc(x, toY(getVal(s.key, idx)), 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [sim, isDark, series, enabledKeys, getVal, timeRef]);

  const drawStatic = useCallback(() => {
    const box = boxRef.current;
    const base = baseCanvasRef.current;
    const ov = ovCanvasRef.current;
    if (!box || !base || !ov) return;

    const rect = box.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = rect.width;
    const H = rect.height;
    base.width = Math.round(W * dpr);
    base.height = Math.round(H * dpr);
    ov.width = Math.round(W * dpr);
    ov.height = Math.round(H * dpr);

    const ctx = base.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.direction = 'ltr';
    ctx.clearRect(0, 0, W, H);

    let mx = 1e-9;
    series.forEach((s) => {
      if (!enabledKeys[s.key]) return;
      for (let i = 0; i < sim.n; i += 3) {
        const v = Math.abs(getVal(s.key, i));
        if (v > mx) mx = v;
      }
    });
    const nice = Math.pow(10, Math.floor(Math.log10(mx)));
    const m2 = mx / nice;
    const step = m2 <= 1 ? 1 : m2 <= 2 ? 2 : m2 <= 5 ? 5 : 10;
    const ymax = step * nice * 1.05;
    const ymin = -ymax;
    boundsRef.current = { W, H, ymin, ymax };

    const X = (tt: number) => PAD_L + (tt / sim.dur) * (W - PAD_L - PAD_R);
    const Y = (v: number) => PAD_T + ((ymax - v) / (ymax - ymin)) * (H - PAD_T - PAD_B);

    const gridColor = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(23, 59, 89, 0.10)';
    const zeroColor = isDark ? 'rgba(148, 163, 184, 0.38)' : 'rgba(23, 59, 89, 0.28)';
    const labelColor = isDark ? 'rgba(203, 213, 225, 0.78)' : 'rgba(23, 59, 89, 0.72)';

    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'right';
    for (let g = 0; g <= 4; g++) {
      const v = ymax - ((ymax - ymin) * g) / 4;
      const y = Y(v);
      ctx.strokeStyle = g === 2 ? zeroColor : gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD_L, y);
      ctx.lineTo(W - PAD_R, y);
      ctx.stroke();
      ctx.fillStyle = labelColor;
      ctx.fillText(v.toFixed(Math.abs(v) < 10 ? 1 : 0), PAD_L - 6, y + 3);
    }

    ctx.textAlign = 'center';
    const tstep = sim.dur > 6 ? 2 : 0.5;
    for (let tt = 0; tt <= sim.dur + 1e-6; tt += tstep) {
      ctx.fillStyle = labelColor;
      ctx.fillText(tt.toFixed(tstep < 1 ? 1 : 0), X(tt), H - 6);
    }

    const uLabels = getUnitLabels(units);
    ctx.textAlign = 'left';
    ctx.fillStyle = isDark ? 'rgba(226, 232, 240, 0.85)' : 'rgba(23, 59, 89, 0.82)';
    ctx.fillText(kind === 'disp' ? uLabels.disp : uLabels.force, 6, PAD_T + 3);

    series.forEach((s) => {
      if (!enabledKeys[s.key]) return;
      ctx.strokeStyle = isDark ? s.colorDark : s.colorLight;
      ctx.lineWidth = s.thick ? 2.1 : 1.35;
      ctx.setLineDash(s.dashed ? [5, 4] : []);
      ctx.beginPath();
      for (let i = 0; i < sim.n; i += 2) {
        const x = X(sim.t[i]);
        const y = Y(getVal(s.key, i));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    });

    if (kind === 'disp' && enabledKeys.u) {
      ctx.fillStyle = isDark ? '#38BDF8' : '#007AFF';
      ctx.beginPath();
      ctx.arc(X(sim.tp), Y(getVal('u', sim.ip)), 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    drawCursor();
  }, [sim, units, isDark, kind, series, enabledKeys, getVal, drawCursor]);

  useEffect(() => {
    drawStatic();
  }, [drawStatic]);

  useEffect(() => {
    return registerCursorDrawer(drawCursor);
  }, [registerCursorDrawer, drawCursor]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => drawStatic());
    ro.observe(box);
    return () => ro.disconnect();
  }, [drawStatic]);

  const timeFromClientX = (clientX: number) => {
    const ov = ovCanvasRef.current;
    if (!ov) return 0;
    const rect = ov.getBoundingClientRect();
    const lx = clientX - rect.left;
    const { W } = boundsRef.current;
    return clampNumber(((lx - PAD_L) / Math.max(1, W - PAD_L - PAD_R)) * sim.dur, 0, sim.dur);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    scrubRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    onScrubStart();
    onScrubTime(timeFromClientX(e.clientX));
    drawCursor();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ov = ovCanvasRef.current;
    const tip = tipRef.current;
    if (!ov) return;
    const rect = ov.getBoundingClientRect();
    const lx = e.clientX - rect.left;

    if (scrubRef.current) {
      onScrubTime(timeFromClientX(e.clientX));
      drawCursor();
      return;
    }

    if (!tip) return;
    const tt = timeFromClientX(e.clientX);
    const idx = clampNumber(Math.round(tt / sim.dt), 0, sim.n - 1);
    const lines = [`t = ${tt.toFixed(2)} s`];
    series.forEach((s) => {
      if (enabledKeys[s.key]) {
        lines.push(`${s.label} = ${getVal(s.key, idx).toFixed(2)}`);
      }
    });
    tip.textContent = lines.join('\n');
    tip.style.display = 'block';
    const tw = tip.offsetWidth || 124;
    const leftPos =
      lx + 14 + tw > boundsRef.current.W - 4 ? Math.max(4, lx - tw - 14) : Math.max(4, lx + 14);
    tip.style.left = `${leftPos}px`;
    tip.style.top = '8px';
  };

  const finishScrub = () => {
    if (!scrubRef.current) return;
    scrubRef.current = false;
    onScrubEnd();
  };

  return (
    <div className="border-t border-slate-200/70 dark:border-white/10">
      <div className="flex flex-wrap items-center gap-1.5 px-3.5 py-2">
        <span className="text-[11.5px] font-semibold text-slate-600 dark:text-slate-300 me-1">
          {title}
        </span>
        {series.map((s) => {
          const active = !!enabledKeys[s.key];
          const color = isDark ? s.colorDark : s.colorLight;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() =>
                setEnabledKeys((prev) => ({ ...prev, [s.key]: !prev[s.key] }))
              }
              aria-pressed={active}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-mono-tabular font-semibold border transition-colors duration-150 cursor-pointer"
              style={{
                borderColor: active ? color : isDark ? 'rgba(255,255,255,0.16)' : 'rgba(23,59,89,0.2)',
                backgroundColor: active
                  ? isDark
                    ? `${color}28`
                    : `${color}18`
                  : 'transparent',
                color: active ? color : isDark ? '#94A3B8' : '#64748B',
              }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: active ? color : 'currentColor', opacity: active ? 1 : 0.4 }}
              />
              <span dir="ltr">
                <TextbookMath expr={s.tex} displayMode={false} size="xs" />
              </span>
            </button>
          );
        })}
      </div>
      <div
        ref={boxRef}
        className="relative h-[160px] bg-slate-50/70 dark:bg-[#08101C]/80"
        data-testid={`chopra-ch01-chart-${kind}`}
      >
        <canvas ref={baseCanvasRef} className="absolute inset-0 w-full h-full block" />
        <canvas
          ref={ovCanvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishScrub}
          onPointerCancel={finishScrub}
          onPointerLeave={() => {
            if (tipRef.current) tipRef.current.style.display = 'none';
          }}
          className="absolute inset-0 w-full h-full block cursor-crosshair touch-none"
        />
        <div
          ref={tipRef}
          dir="ltr"
          className="hidden absolute z-10 pointer-events-none rounded-xl border border-slate-300/80 dark:border-white/15 bg-white/95 dark:bg-[#0D1829]/95 px-2.5 py-1.5 font-mono-tabular text-[10.5px] leading-relaxed text-[#0F273B] dark:text-slate-100 shadow-lg whitespace-pre"
        />
      </div>
    </div>
  );
};

export interface ChopraCh01TimeChartsProps {
  sim: SimulationResult;
  units: UnitSystem;
  isDark?: boolean;
  isFa: boolean;
  timeRef: React.MutableRefObject<number>;
  registerCursorDrawer: (fn: () => void) => () => void;
  onScrubStart: () => void;
  onScrubTime: (tSeconds: number) => void;
  onScrubEnd: () => void;
}

export const ChopraCh01TimeCharts: React.FC<ChopraCh01TimeChartsProps> = memo(({
  sim,
  units,
  isDark: explicitIsDark,
  isFa,
  timeRef,
  registerCursorDrawer,
  onScrubStart,
  onScrubTime,
  onScrubEnd,
}) => {
  const isDark = useChartDarkMode(explicitIsDark);
  return (
    <div>
      <SingleTimeChart
        sim={sim}
        units={units}
        isDark={isDark}
        kind="disp"
        title={isFa ? 'تاریخچهٔ جابه‌جایی:' : 'Displacement History:'}
        series={DISP_SERIES_DEFS}
        timeRef={timeRef}
        registerCursorDrawer={registerCursorDrawer}
        onScrubStart={onScrubStart}
        onScrubTime={onScrubTime}
        onScrubEnd={onScrubEnd}
      />
      <SingleTimeChart
        sim={sim}
        units={units}
        isDark={isDark}
        kind="force"
        title={isFa ? 'تعادل دینامیکی نیروها (دالامبر):' : "D'Alembert Force Balance:"}
        series={FORCE_SERIES_DEFS}
        timeRef={timeRef}
        registerCursorDrawer={registerCursorDrawer}
        onScrubStart={onScrubStart}
        onScrubTime={onScrubTime}
        onScrubEnd={onScrubEnd}
      />
    </div>
  );
});

export const ElCentroSparkline: React.FC<{ isDark?: boolean }> = memo(({ isDark: explicitIsDark }) => {
  const isDark = useChartDarkMode(explicitIsDark);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const draw = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(rect.width * dpr);
    cv.height = Math.round(rect.height * dpr);
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.direction = 'ltr';
    const W = rect.width;
    const H = rect.height;
    ctx.clearRect(0, 0, W, H);

    ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(23, 59, 89, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();

    ctx.strokeStyle = isDark ? '#F87171' : '#E11D48';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < EL_CENTRO_1940_NS_G.length; i++) {
      const x = (i / (EL_CENTRO_1940_NS_G.length - 1)) * W;
      const y = H / 2 - (EL_CENTRO_1940_NS_G[i] / 0.34) * (H / 2 - 8);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const pgaX = (EL_CENTRO_PGA_INDEX / (EL_CENTRO_1940_NS_G.length - 1)) * W;
    const pgaY = H / 2 - (EL_CENTRO_1940_NS_G[EL_CENTRO_PGA_INDEX] / 0.34) * (H / 2 - 8);
    ctx.fillStyle = isDark ? '#64B5FF' : '#007AFF';
    ctx.beginPath();
    ctx.arc(pgaX, pgaY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = isDark ? '#7CC4FF' : '#0066D6';
    ctx.textAlign = 'left';
    ctx.fillText('PGA 0.319g @ 2.04s', pgaX + 8, pgaY + 4);
  }, [isDark]);

  useEffect(() => {
    draw();
    const cv = canvasRef.current;
    if (!cv || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(cv);
    return () => ro.disconnect();
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[124px] block rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50/80 dark:bg-[#08101C]"
      aria-label="El Centro 1940 NS ground acceleration history"
    />
  );
});
