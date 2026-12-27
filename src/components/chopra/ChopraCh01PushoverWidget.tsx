import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  clampNumber,
  createInitialPushoverState,
  stepPushoverTowards,
  type PushoverState,
} from '../../lib/chopra/chopra_ch01_lab_engine';
import { readDocumentDarkMode, subscribeDocumentDarkMode } from '../../platform/design/liquid_glass_policy';
import { TextbookMath } from '../lesson/TextbookMath';
import { UniversityGlassButton, UniversityGlassSlider } from '../university-glass';

interface ChopraCh01PushoverWidgetProps {
  isDark?: boolean;
  isFa: boolean;
}

const PAD_L = 44;
const PAD_R = 16;
const PAD_T = 16;
const PAD_B = 28;

export const ChopraCh01PushoverWidget: React.FC<ChopraCh01PushoverWidgetProps> = memo(({
  isDark: explicitIsDark,
  isFa,
}) => {
  const [docDark, setDocDark] = useState<boolean>(() => explicitIsDark ?? readDocumentDarkMode());
  useEffect(() => {
    if (explicitIsDark !== undefined) return;
    setDocDark(readDocumentDarkMode());
    return subscribeDocumentDarkMode(setDocDark);
  }, [explicitIsDark]);
  const isDark = explicitIsDark ?? docDark;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<PushoverState>(createInitialPushoverState());
  const targetRef = useRef<number>(0);
  const queueRef = useRef<number[]>([]);
  const dragRef = useRef<boolean>(false);
  const animIdRef = useRef<number | null>(null);

  const [readout, setReadout] = useState({ u: 0, f: 0, up: 0, eD: 0 });

  const draw = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = rect.width;
    const H = rect.height;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.direction = 'ltr';
    ctx.clearRect(0, 0, W, H);

    const X = (u: number) => PAD_L + ((u + 3.4) / 6.8) * (W - PAD_L - PAD_R);
    const Y = (f: number) => PAD_T + ((1.35 - f) / 2.7) * (H - PAD_T - PAD_B);

    const gridSub = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(23, 59, 89, 0.10)';
    const gridAxis = isDark ? 'rgba(148, 163, 184, 0.42)' : 'rgba(23, 59, 89, 0.34)';
    const labelCol = isDark ? 'rgba(203, 213, 225, 0.8)' : 'rgba(23, 59, 89, 0.78)';
    const curveCol = isDark ? '#A78BFA' : '#6D28D9';
    const curveFill = isDark ? 'rgba(167, 139, 250, 0.16)' : 'rgba(109, 40, 217, 0.12)';
    const yieldCol = isDark ? '#64B5FF' : '#007AFF';
    const pointCol = isDark ? '#38BDF8' : '#0066D6';
    const setCol = isDark ? '#F87171' : '#E11D48';

    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    for (let g = -1; g <= 1; g++) {
      ctx.strokeStyle = g === 0 ? gridAxis : gridSub;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAD_L, Y(g));
      ctx.lineTo(W - PAD_R, Y(g));
      ctx.stroke();
      ctx.fillStyle = labelCol;
      ctx.textAlign = 'right';
      ctx.fillText(String(g), PAD_L - 6, Y(g) + 3);
    }

    for (let u = -3; u <= 3; u++) {
      ctx.strokeStyle = u === 0 ? gridAxis : gridSub;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(u), PAD_T);
      ctx.lineTo(X(u), H - PAD_B);
      ctx.stroke();
      ctx.fillStyle = labelCol;
      ctx.textAlign = 'center';
      ctx.fillText(String(u), X(u), H - 10);
    }

    // Elastic initial stiffness guide & yield limits ±fy
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = isDark ? 'rgba(167, 139, 250, 0.4)' : 'rgba(109, 40, 217, 0.35)';
    ctx.beginPath();
    ctx.moveTo(X(-1.3), Y(-1.3));
    ctx.lineTo(X(1.3), Y(1.3));
    ctx.stroke();

    ctx.strokeStyle = isDark ? 'rgba(100, 181, 255, 0.35)' : 'rgba(0, 122, 255, 0.3)';
    ctx.beginPath();
    ctx.moveTo(X(-3.3), Y(1));
    ctx.lineTo(X(3.3), Y(1));
    ctx.moveTo(X(-3.3), Y(-1));
    ctx.lineTo(X(3.3), Y(-1));
    ctx.stroke();
    ctx.setLineDash([]);

    const po = stateRef.current;
    if (po.path.length > 2) {
      ctx.fillStyle = curveFill;
      ctx.beginPath();
      po.path.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(X(pt[0]), Y(pt[1]));
        else ctx.lineTo(X(pt[0]), Y(pt[1]));
      });
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = curveCol;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      po.path.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(X(pt[0]), Y(pt[1]));
        else ctx.lineTo(X(pt[0]), Y(pt[1]));
      });
      ctx.stroke();
    }

    // Yield markers (+uy, +fy) and (-uy, -fy)
    ctx.fillStyle = yieldCol;
    ctx.beginPath();
    ctx.arc(X(1), Y(1), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(X(-1), Y(-1), 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillText('(+uy, +fy)', X(1) + 7, Y(1) - 6);
    ctx.fillText('(-uy, -fy)', X(-1) + 7, Y(-1) + 12);

    if (Math.abs(po.up) > 0.01) {
      ctx.fillStyle = setCol;
      ctx.beginPath();
      ctx.arc(X(po.up), Y(0), 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText('up', X(po.up) + 7, Y(0) + 13);
    }

    ctx.fillStyle = pointCol;
    ctx.beginPath();
    ctx.arc(X(po.u), Y(po.f), 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = labelCol;
    ctx.textAlign = 'left';
    ctx.fillText('fS/fy', 6, PAD_T + 3);
    ctx.textAlign = 'right';
    ctx.fillText('u/uy', W - PAD_R, Y(0) - 8);
  }, [isDark]);

  const syncReadout = useCallback(() => {
    const po = stateRef.current;
    setReadout({ u: po.u, f: po.f, up: po.up, eD: po.eD });
  }, []);

  const stopAnim = useCallback(() => {
    if (animIdRef.current !== null) {
      cancelAnimationFrame(animIdRef.current);
      animIdRef.current = null;
    }
  }, []);

  const runQueueAnimation = useCallback(() => {
    stopAnim();
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      let cur = stepPushoverTowards(stateRef.current, targetRef.current);
      while (queueRef.current.length > 0) {
        const nextT = queueRef.current.shift()!;
        cur = stepPushoverTowards(cur, nextT);
      }
      stateRef.current = cur;
      draw();
      syncReadout();
      return;
    }

    let last = performance.now();
    const tick = (now: number) => {
      const dtms = Math.min(50, Math.max(0, now - last));
      last = now;
      const po = stateRef.current;
      const diff = targetRef.current - po.u;
      if (Math.abs(diff) > 0.004) {
        const step = (2.8 * dtms) / 1000;
        const nextU = po.u + clampNumber(diff, -step, step);
        stateRef.current = stepPushoverTowards(po, nextU);
        draw();
        syncReadout();
        animIdRef.current = requestAnimationFrame(tick);
      } else if (queueRef.current.length > 0) {
        targetRef.current = queueRef.current.shift()!;
        animIdRef.current = requestAnimationFrame(tick);
      } else {
        animIdRef.current = null;
      }
    };
    animIdRef.current = requestAnimationFrame(tick);
  }, [draw, syncReadout, stopAnim]);

  useEffect(() => {
    draw();
    const cv = canvasRef.current;
    if (!cv || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(cv);
    return () => {
      ro.disconnect();
      stopAnim();
    };
  }, [draw, stopAnim]);

  const moveImmediate = (val: number) => {
    stopAnim();
    queueRef.current = [];
    targetRef.current = val;
    stateRef.current = stepPushoverTowards(stateRef.current, val);
    draw();
    syncReadout();
  };

  const uFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cv = canvasRef.current;
    if (!cv) return 0;
    const rect = cv.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    return clampNumber(((lx - PAD_L) / Math.max(1, rect.width - PAD_L - PAD_R)) * 6.8 - 3.4, -3, 3);
  };

  const handleReset = () => {
    stopAnim();
    queueRef.current = [];
    targetRef.current = 0;
    stateRef.current = createInitialPushoverState();
    draw();
    syncReadout();
  };

  return (
    <div className="lg-card rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-7 bg-slate-50/75 dark:bg-[#08101C]/85 relative">
        <canvas
          ref={canvasRef}
          data-testid="chopra-ch01-pushover-canvas"
          onPointerDown={(e) => {
            dragRef.current = true;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore
            }
            moveImmediate(uFromPointer(e));
          }}
          onPointerMove={(e) => {
            if (!dragRef.current) return;
            moveImmediate(uFromPointer(e));
          }}
          onPointerUp={() => {
            dragRef.current = false;
          }}
          onPointerCancel={() => {
            dragRef.current = false;
          }}
          className="w-full h-[310px] sm:h-[336px] block cursor-ew-resize touch-none"
          aria-label={isFa ? 'نمودار تعاملی نیرو–تغییرشکل الاستوپلاستیک' : 'Interactive elastoplastic hysteresis canvas'}
        />
      </div>

      <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col gap-3.5 border-t lg:border-t-0 lg:border-s border-slate-200/80 dark:border-white/10">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label
              htmlFor="chopra-ch01-po-slider"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <span>{isFa ? 'تغییرمکان نسبی' : 'Normalized Drift'}</span>
              <span dir="ltr">
                <TextbookMath expr="u/u_y" displayMode={false} size="xs" />
              </span>
            </label>
            <output
              dir="ltr"
              className="font-mono-tabular text-xs font-bold text-[#007AFF] dark:text-[#64B5FF]"
            >
              {readout.u.toFixed(2)}
            </output>
          </div>
          <UniversityGlassSlider
            id="chopra-ch01-po-slider"
            min={-3}
            max={3}
            step={0.01}
            value={readout.u}
            onChange={moveImmediate}
            ariaLabel={isFa ? 'تغییرمکان نرمال‌شده u بر uy' : 'Normalized displacement u over uy'}
            cssOnly
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <UniversityGlassButton
            size="sm"
            material="clear"
            cssOnly
            onClick={() => {
              queueRef.current = [];
              targetRef.current = 3;
              runQueueAnimation();
            }}
            className="w-full !rounded-xl text-xs"
          >
            <span>{isFa ? 'هل تا' : 'Push to'}</span>
            <span dir="ltr" className="ms-1">
              <TextbookMath expr="+3u_y" displayMode={false} size="xs" />
            </span>
          </UniversityGlassButton>

          <UniversityGlassButton
            size="sm"
            material="clear"
            cssOnly
            onClick={() => {
              queueRef.current = [];
              targetRef.current = stateRef.current.up;
              runQueueAnimation();
            }}
            className="w-full !rounded-xl text-xs"
          >
            <span>{isFa ? 'باربرداری تا' : 'Unload to'}</span>
            <span dir="ltr" className="ms-1">
              <TextbookMath expr="f_S = 0" displayMode={false} size="xs" />
            </span>
          </UniversityGlassButton>

          <UniversityGlassButton
            size="sm"
            material="tinted"
            cssOnly
            onClick={() => {
              queueRef.current = [-3, 3, 0];
              targetRef.current = 3;
              runQueueAnimation();
            }}
            className="w-full !rounded-xl text-xs"
          >
            <span>{isFa ? 'چرخهٔ کامل' : 'Full Cycle'}</span>
            <span dir="ltr" className="ms-1">
              <TextbookMath expr="\pm 3u_y" displayMode={false} size="xs" />
            </span>
          </UniversityGlassButton>

          <UniversityGlassButton
            size="sm"
            material="clear"
            cssOnly
            icon={<RotateCcw className="w-3.5 h-3.5" />}
            iconPosition="start"
            onClick={handleReset}
            className="w-full !rounded-xl text-xs"
          >
            {isFa ? 'بازنشانی نمودار' : 'Reset Loop'}
          </UniversityGlassButton>
        </div>

        <div className="grid grid-cols-2 gap-2" dir="ltr">
          <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-[#0B1524]/80 px-3 py-2">
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              <TextbookMath expr="u/u_y" displayMode={false} size="xs" />
            </div>
            <div
              data-testid="po-readout-u"
              className="font-mono-tabular text-sm font-bold text-[#007AFF] dark:text-[#64B5FF] mt-0.5"
            >
              {readout.u.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-[#0B1524]/80 px-3 py-2">
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              <TextbookMath expr="f_S/f_y" displayMode={false} size="xs" />
            </div>
            <div
              data-testid="po-readout-f"
              className="font-mono-tabular text-sm font-bold text-indigo-700 dark:text-violet-300 mt-0.5"
            >
              {readout.f.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-[#0B1524]/80 px-3 py-2">
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              <TextbookMath expr="u_p/u_y" displayMode={false} size="xs" />
            </div>
            <div
              data-testid="po-readout-up"
              className="font-mono-tabular text-sm font-bold text-rose-600 dark:text-rose-400 mt-0.5"
            >
              {readout.up.toFixed(2)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-[#0B1524]/80 px-3 py-2">
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
              <TextbookMath expr="E_D/(f_y u_y)" displayMode={false} size="xs" />
            </div>
            <div
              data-testid="po-readout-ed"
              className="font-mono-tabular text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5"
            >
              {readout.eD.toFixed(2)}
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {isFa ? (
            <>
              در سیستم الاستوپلاستیک، پس از تسلیم، باربرداری موازی شیب اولیه{' '}
              <span dir="ltr"><TextbookMath expr="k" displayMode={false} size="xs" /></span> انجام می‌شود، تغییرشکل ماندگار{' '}
              <span dir="ltr"><TextbookMath expr="u_p" displayMode={false} size="xs" /></span> در نیروی صفر باقی می‌ماند و سطح محصور در حلقه هیسترزیس برابر انرژی پلاستیک اتلاف‌شده است.
            </>
          ) : (
            <>
              After yielding, unloading follows the initial elastic slope{' '}
              <span dir="ltr"><TextbookMath expr="k" displayMode={false} size="xs" /></span>, leaving permanent set{' '}
              <span dir="ltr"><TextbookMath expr="u_p" displayMode={false} size="xs" /></span> at zero force while the enclosed hysteresis loop area equals dissipated plastic energy.
            </>
          )}
        </p>
      </div>
    </div>
  );
});
