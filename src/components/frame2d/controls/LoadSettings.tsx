import { NumericField } from '../editor/NumericField';
import { Minus, Plus } from 'lucide-react';
import { getMemberMomentLoads, getMemberPointLoads } from '../../../lib/structural/frame2d_engine';
import { loadQuickModes } from './tools';
import { CadSvgIcon } from '../canvas/symbols';
import { useFrame } from '../FrameContext';

export function LoadSettings() {
  const {
    activeMember,
    appendMomentLoadToMember,
    appendPointLoadToMember,
    applyDistLoadToMember,
    brushVal,
    dragInfoRef,
    loadDirBrush,
    nextFreeLoadRatio,
    selectCadTool,
    setActiveDragKind,
    setBrushVal,
    setLoadDirBrush,
    setLoadDragPreview,
    setShowLoads,
    setWEndBrush,
    setWSpanRange,
    tool,
    uiLang,
    wEndBrush,
    wSpanRange,
  } = useFrame();
  const loadToolKey = tool as (typeof loadQuickModes)[number]['id'];
  const chipIconKind: 'point_load' | 'udl' | 'moment' =
    tool === 'load_w' ? 'udl' : tool === 'load_m0' || tool === 'load_mz' ? 'moment' : 'point_load';
  const chipColorCls =
    tool === 'load_w'
      ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-400'
      : tool === 'load_m0' || tool === 'load_mz'
        ? 'bg-violet-600 hover:bg-violet-700 text-white border-violet-500'
        : 'bg-rose-600 hover:bg-rose-700 text-white border-rose-500';
  const effW2 = wEndBrush ?? brushVal;
  const spanTag =
    tool === 'load_w' && (wSpanRange[0] > 0.01 || wSpanRange[1] < 0.99)
      ? ` (${Math.round(wSpanRange[0] * 100)}–${Math.round(wSpanRange[1] * 100)}%)`
      : '';
  const chipLabel =
    tool === 'load_w'
      ? (Math.abs(brushVal - effW2) < 1e-3 ? `w = ${brushVal}` : `w = ${brushVal}→${effW2}`) + ` kN/m${spanTag}`
      : tool === 'load_p'
        ? `P = ${brushVal} kN`
        : tool === 'load_m0'
          ? `M₀ = ${brushVal} kN·m`
          : tool === 'load_fy'
            ? `Fy = ${-brushVal > 0 ? `+${-brushVal}` : -brushVal} kN`
            : tool === 'load_fx'
              ? `Fx = ${brushVal} kN`
              : `Mz = ${brushVal} kN·m`;
  const isMemberTarget = tool === 'load_w' || tool === 'load_p' || tool === 'load_m0';

  return (
    <>
      <div className="frame-load-setup space-y-2">
        {' '}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {isMemberTarget && activeMember && (
              <button
                type="button"
                onClick={() => {
                  setShowLoads(true);
                  if (tool === 'load_p') {
                    const r = nextFreeLoadRatio(getMemberPointLoads(activeMember).map((l) => l.ratio));
                    appendPointLoadToMember(activeMember.id, r, brushVal, loadDirBrush);
                  } else if (tool === 'load_m0') {
                    const r = nextFreeLoadRatio(getMemberMomentLoads(activeMember).map((l) => l.ratio));
                    appendMomentLoadToMember(activeMember.id, r, brushVal);
                  } else {
                    applyDistLoadToMember(
                      activeMember.id,
                      brushVal,
                      wEndBrush ?? brushVal,
                      wSpanRange[0],
                      wSpanRange[1],
                      loadDirBrush,
                      true
                    );
                  }
                }}
                className="min-h-[34px] px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 border border-teal-600/50 dark:border-teal-500/50 text-teal-700 dark:text-teal-300 text-[11px] font-semibold cursor-pointer hover:bg-teal-50 dark:hover:bg-teal-950/40 whitespace-nowrap flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? `افزودن به ${activeMember.label}` : `Add to ${activeMember.label}`}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => selectCadTool('select')}
              className="min-h-[34px] px-2.5 py-1 rounded-md bg-teal-700 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap"
            >
              {uiLang === 'fa' ? 'انتخاب' : 'Done'}
            </button>
          </div>
        </div>
        {/* Bottom row: Draggable Load Chip + Steppers + Direction + W Span/Trapezoid */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Draggable Load Token (Touch + Pointer Friendly) */}
          <button
            type="button"
            onPointerDown={(e) => {
              if (e.button === 2) return;
              e.preventDefault();
              setShowLoads(true);
              dragInfoRef.current = {
                kind: 'drop_palette_load',
                loadTool: loadToolKey,
                val: brushVal,
                moved: true,
              };
              setActiveDragKind('drop_palette_load');
              setLoadDragPreview({
                loadTool: loadToolKey,
                val: brushVal,
                clientX: e.clientX,
                clientY: e.clientY,
                overSvg: false,
                wx: 0,
                wy: 0,
                snapNodeId: null,
                memberSnap: null,
              });
            }}
            title={
              uiLang === 'fa'
                ? isMemberTarget
                  ? 'این نشان را بکشید یا مستقیم روی عضو لمس/کلیک کنید'
                  : 'این نشان را روی گره بکشید یا گره را لمس کنید'
                : isMemberTarget
                  ? 'Drag onto any member or tap directly on a member'
                  : 'Drag onto any node or tap a node'
            }
            className={`touch-none min-h-[38px] px-2.5 py-1 rounded-lg border shadow-sm font-mono-tabular font-bold flex items-center gap-1.5 cursor-grab active:cursor-grabbing select-none transition-transform active:scale-95 whitespace-nowrap ${chipColorCls}`}
          >
            <CadSvgIcon kind={chipIconKind} />
            <span dir="ltr">{chipLabel}</span>
            <span className="text-[10px] font-sans opacity-90 bg-black/15 px-1.5 py-0.5 rounded">
              {uiLang === 'fa' ? 'بکشید' : 'Drag'}
            </span>
          </button>

          {/* Primary Magnitude Input with −5 / +5 Steppers */}
          <div
            className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap"
            dir="ltr"
          >
            <span className="text-[11px]">
              {tool === 'load_w' ? 'w₁:' : tool === 'load_m0' || tool === 'load_mz' ? 'M:' : 'P:'}
            </span>
            <button
              type="button"
              onClick={() => setBrushVal((v) => v - 5)}
              aria-label="Decrease load by 5"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <NumericField
              step={5}
              label={uiLang === 'fa' ? 'مقدار بار' : 'Load magnitude'}
              value={brushVal}
              onChange={setBrushVal}
              className="w-16 min-h-[34px] px-2 py-1 text-center rounded-md bg-white dark:bg-[#122333] border border-slate-300 dark:border-slate-700 font-mono-tabular font-bold text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => setBrushVal((v) => v + 5)}
              aria-label="Increase load by 5"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Optional w2 (Trapezoidal/Triangular) for load_w */}
          {tool === 'load_w' && (
            <label
              className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap"
              dir="ltr"
            >
              <span>w₂:</span>
              <NumericField
                step={5}
                value={wEndBrush}
                placeholder={String(brushVal)}
                onClear={() => setWEndBrush(null)}
                onChange={setWEndBrush}
                className="w-16 min-h-[34px] px-2 py-1 rounded-md bg-white dark:bg-[#122333] border border-slate-300 dark:border-slate-700 font-mono-tabular font-bold text-slate-900 dark:text-white"
              />
            </label>
          )}

          {/* Quick Magnitudes */}
          <div className="flex items-center gap-1" dir="ltr">
            {[10, 20, 35, 50, -20].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setBrushVal(v)}
                className={`px-2 py-0.5 rounded font-mono-tabular text-[11px] cursor-pointer ${
                  brushVal === v
                    ? 'bg-rose-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          {/* Direction Switcher for P / w */}
          {(tool === 'load_p' || tool === 'load_w') && (
            <div className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
              {(
                [
                  { id: 'auto', fa: 'خودکار', en: 'Auto' },
                  { id: 'gravity', fa: '↓ ثقلی', en: '↓ Grav' },
                  { id: 'global_x', fa: '→ افقی', en: '→ Horz' },
                  { id: 'local_n', fa: '⊥ عمود', en: '⊥ Norm' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setLoadDirBrush(d.id)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                    loadDirBrush === d.id
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {uiLang === 'fa' ? d.fa : d.en}
                </button>
              ))}
            </div>
          )}

          {/* Span Range Presets for Distributed Load w */}
          {tool === 'load_w' && (
            <div className="flex items-center gap-1 bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-lg p-0.5">
              {[
                { range: [0, 1] as [number, number], fa: 'کل دهانه', en: 'Full' },
                { range: [0, 0.5] as [number, number], fa: 'نیمه ۱', en: 'Left 50%' },
                { range: [0.5, 1] as [number, number], fa: 'نیمه ۲', en: 'Right 50%' },
                { range: [0.25, 0.75] as [number, number], fa: 'میانی', en: 'Mid 50%' },
              ].map((sp) => {
                const active =
                  Math.abs(wSpanRange[0] - sp.range[0]) < 0.01 && Math.abs(wSpanRange[1] - sp.range[1]) < 0.01;
                return (
                  <button
                    key={sp.en}
                    type="button"
                    onClick={() => setWSpanRange(sp.range)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#173B59] hover:bg-[#1F4E75] text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {uiLang === 'fa' ? sp.fa : sp.en}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
