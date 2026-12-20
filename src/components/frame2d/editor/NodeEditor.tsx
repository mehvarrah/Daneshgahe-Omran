import { Trash2 } from 'lucide-react';
import type { SupportType } from '../../../lib/structural/frame2d_engine';
import { getSupportVisualAngle } from '../canvas/geometry';
import { NumericField } from './NumericField';
import { useFrame } from '../FrameContext';

export function NodeEditor() {
  const {
    activeNode,
    deleteNode,
    model,
    selectedNodeId,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    uiLang,
    updateNode,
  } = useFrame();

  return (
    <>
      <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
            <span>{uiLang === 'fa' ? 'گره' : 'Node'}</span>
            <select
              aria-label={uiLang === 'fa' ? 'گره' : 'Node'}
              value={selectedNodeId}
              onChange={(e) => {
                setSelectedNodeId(e.target.value);
                setSelectedMemberId('');
                setSelectedLoad(null);
              }}
              className="px-2 py-1 rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular text-xs"
            >
              <option value="">{uiLang === 'fa' ? '— انتخاب گره —' : '— Select Node —'}</option>
              {model.nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label} ({n.x}, {n.y})
                </option>
              ))}
            </select>
          </div>
          {activeNode && model.nodes.length > 0 && (
            <button
              type="button"
              onClick={() => deleteNode(activeNode.id)}
              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
              aria-label="Delete Node"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {!activeNode ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {uiLang === 'fa'
              ? 'گره‌ای انتخاب نشده است — روی بوم یا از فهرست بالا انتخاب کنید.'
              : 'No node selected — click on canvas or choose above.'}
          </p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">X (m)</span>
                <NumericField
                  step={0.5}
                  value={activeNode.x}
                  onChange={(val) => updateNode(activeNode.id, { x: val })}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Y (m)</span>
                <NumericField
                  step={0.5}
                  value={activeNode.y}
                  onChange={(val) => updateNode(activeNode.id, { y: val })}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1 col-span-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {uiLang === 'fa' ? 'نوع تکیه‌گاه' : 'Support Type'}
                </span>
                <select
                  value={activeNode.support}
                  onChange={(e) => {
                    const nextSup = e.target.value as SupportType;
                    updateNode(activeNode.id, {
                      support: nextSup,
                      supportAngleDeg: nextSup === 'free' ? undefined : (activeNode.supportAngleDeg ?? 0),
                      ...(nextSup === 'spring'
                        ? {
                            springKy_kNm: activeNode.springKy_kNm ?? 1000,
                            springKx_kNm: activeNode.springKx_kNm ?? 0,
                            springKrz_kNmRad: activeNode.springKrz_kNmRad ?? 0,
                          }
                        : {}),
                    });
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                >
                  <option value="free">{uiLang === 'fa' ? 'آزاد' : 'Free'}</option>
                  <option value="pin">{uiLang === 'fa' ? 'مفصلی' : 'Pin'}</option>
                  <option value="roller_y">{uiLang === 'fa' ? 'غلتکی افقی' : 'Roller Y'}</option>
                  <option value="roller_x">{uiLang === 'fa' ? 'غلتکی قائم' : 'Roller X'}</option>
                  <option value="fixed">{uiLang === 'fa' ? 'گیردار' : 'Fixed'}</option>
                  <option value="spring">{uiLang === 'fa' ? 'فنر الاستیک (Spring)' : 'Elastic Spring'}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Fx (kN)</span>
                <NumericField
                  step={5}
                  value={activeNode.fx_kN}
                  onChange={(val) => updateNode(activeNode.id, { fx_kN: val })}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Fy (kN)</span>
                <NumericField
                  step={5}
                  value={activeNode.fy_kN}
                  onChange={(val) => updateNode(activeNode.id, { fy_kN: val })}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-1 col-span-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Mz (kN·m)</span>
                <NumericField
                  step={5}
                  value={activeNode.mz_kNm}
                  onChange={(val) => updateNode(activeNode.id, { mz_kNm: val })}
                  className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
            </div>

            {activeNode.support !== 'free' && (
              <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-semibold">
                    {uiLang === 'fa' ? 'زاویه تکیه‌گاه (درجه)' : 'Support Angle (°)'}
                  </span>
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <NumericField
                      step={5}
                      min={-180}
                      max={180}
                      value={getSupportVisualAngle(activeNode)}
                      onChange={(val) =>
                        updateNode(activeNode.id, {
                          support: activeNode.support === 'roller_x' ? 'roller_y' : activeNode.support,
                          supportAngleDeg: val,
                        })
                      }
                      className="w-20 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular text-sm font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = ((getSupportVisualAngle(activeNode) + 45 + 180) % 360) - 180;
                        updateNode(activeNode.id, {
                          support: activeNode.support === 'roller_x' ? 'roller_y' : activeNode.support,
                          supportAngleDeg: next === -180 ? 180 : next,
                        });
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-[#173B59] hover:bg-[#1F4E75]/15 text-amber-700 dark:text-amber-300 border border-amber-400/40 font-mono-tabular text-xs font-bold hover:bg-[#173B59] hover:bg-[#1F4E75]/25 cursor-pointer"
                    >
                      +45°
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5" dir="ltr">
                  {[0, 30, 45, 90, -45, -90, 180].map((deg) => {
                    const curDeg = getSupportVisualAngle(activeNode);
                    return (
                      <button
                        key={deg}
                        type="button"
                        onClick={() =>
                          updateNode(activeNode.id, {
                            support: activeNode.support === 'roller_x' ? 'roller_y' : activeNode.support,
                            supportAngleDeg: deg,
                          })
                        }
                        className={`px-2 py-1 rounded-md font-mono-tabular text-xs cursor-pointer border ${
                          curDeg === deg
                            ? 'bg-teal-700 border-teal-700 text-white'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {deg}°
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeNode.support === 'spring' && (
              <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                  {uiLang === 'fa' ? 'سختی فنرهای الاستیک تکیه‌گاه' : 'Elastic Spring Stiffness'}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-500">kx (kN/m)</span>
                    <NumericField
                      min={0}
                      step={100}
                      value={activeNode.springKx_kNm ?? 0}
                      onChange={(val) => updateNode(activeNode.id, { springKx_kNm: Math.max(0, val) })}
                      className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-500">ky (kN/m)</span>
                    <NumericField
                      min={0}
                      step={100}
                      value={activeNode.springKy_kNm ?? 0}
                      onChange={(val) => updateNode(activeNode.id, { springKy_kNm: Math.max(0, val) })}
                      className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-500">kθ (kN·m/rad)</span>
                    <NumericField
                      min={0}
                      step={100}
                      value={activeNode.springKrz_kNmRad ?? 0}
                      onChange={(val) => updateNode(activeNode.id, { springKrz_kNmRad: Math.max(0, val) })}
                      className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeNode.support !== 'free' && activeNode.support !== 'spring' && (
              <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {uiLang === 'fa' ? 'نشست تکیه‌گاه (اختیاری)' : 'Prescribed Support Settlement'}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-500">Δx (mm)</span>
                    <NumericField
                      step={1}
                      value={activeNode.settleX_mm ?? 0}
                      onChange={(val) => updateNode(activeNode.id, { settleX_mm: val })}
                      className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-500">Δy (mm)</span>
                    <NumericField
                      step={1}
                      value={activeNode.settleY_mm ?? 0}
                      onChange={(val) => updateNode(activeNode.id, { settleY_mm: val })}
                      className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-500">Δθ (mrad)</span>
                    <NumericField
                      step={0.5}
                      value={activeNode.settleTheta_mrad ?? 0}
                      onChange={(val) => updateNode(activeNode.id, { settleTheta_mrad: val })}
                      className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
