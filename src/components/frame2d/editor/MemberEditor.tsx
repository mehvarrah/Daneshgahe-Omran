import { Copy, Scissors, Trash2 } from 'lucide-react';
import { SECTION_PROFILES } from '../../../lib/structural/frame2d_engine';
import { NumericField } from './NumericField';
import { useFrame } from '../FrameContext';
import { MemberLoadsEditor } from './MemberLoadsEditor';

export function MemberEditor() {
  const {
    activeMember,
    deleteMember,
    fa,
    handleApplySectionToAll,
    handleSplitMember,
    model,
    narrow,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    uiLang,
    updateMember,
  } = useFrame();

  return (
    <>
      <div className="frame-member bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-white">
            <select
              aria-label={fa ? 'عضو' : 'Member'}
              value={activeMember?.id || ''}
              onChange={(e) => {
                setSelectedMemberId(e.target.value);
                setSelectedNodeId('');
                setSelectedLoad(null);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular text-xs sm:text-sm"
            >
              <option value="">{uiLang === 'fa' ? '— انتخاب عضو —' : '— Select Member —'}</option>
              {model.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          {activeMember && model.members.length > 0 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleSplitMember(activeMember.id, 0.5)}
                title={uiLang === 'fa' ? 'تقسیم عضو در میانه (½) با حفظ بارها' : 'Split member at midpoint (½)'}
                className="px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 flex items-center gap-1 cursor-pointer"
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'تقسیم ½' : 'Split ½'}</span>
              </button>
              <button
                type="button"
                onClick={() => deleteMember(activeMember.id)}
                className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                aria-label="Delete Member"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {!activeMember ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {uiLang === 'fa'
              ? 'عضوی انتخاب نشده است — روی میله‌ای در بوم یا از فهرست بالا انتخاب کنید.'
              : 'No member selected — click a bar on canvas or choose above.'}
          </p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {uiLang === 'fa' ? 'پروفیل استاندارد' : 'Profile'}
                </span>
                <select
                  value={activeMember.sectionName || 'custom'}
                  onChange={(e) => {
                    const prof = SECTION_PROFILES.find((p) => p.id === e.target.value);
                    if (prof) {
                      updateMember(activeMember.id, {
                        sectionName: prof.id,
                        A_cm2: prof.A_cm2,
                        I_cm4: prof.I_cm4,
                        h_mm: prof.h_mm,
                        E_GPa: prof.E_GPa,
                        fy_MPa: prof.fy_MPa,
                        materialClass: prof.materialClass ?? 'homogeneous_isotropic',
                      });
                    } else {
                      updateMember(activeMember.id, {
                        sectionName: 'custom',
                        materialClass: 'homogeneous_isotropic',
                      });
                    }
                  }}
                  className="w-full px-2.5 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                >
                  <option value="custom">{uiLang === 'fa' ? 'سفارشی' : 'Custom'}</option>
                  {SECTION_PROFILES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {uiLang === 'fa' ? 'نوع عضو' : 'Behavior'}
                </span>
                <select
                  value={activeMember.kind}
                  onChange={(e) =>
                    updateMember(activeMember.id, {
                      kind: e.target.value as 'frame' | 'truss',
                    })
                  }
                  className="w-full px-2.5 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                >
                  <option value="frame">{uiLang === 'fa' ? 'قابی (خمشی)' : 'Frame'}</option>
                  <option value="truss">{uiLang === 'fa' ? 'خرپایی (محوری)' : 'Truss'}</option>
                </select>
              </label>
            </div>
            <MemberLoadsEditor />
            <details className="frame-properties space-y-2" key={narrow ? 'compact' : 'full'}>
              <summary>{fa ? 'مشخصات مقطع و مفصل‌ها' : 'Section properties and hinges'}</summary>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">E (GPa)</span>
                  <NumericField
                    step={10}
                    min={0.1}
                    value={activeMember.E_GPa}
                    onChange={(val) => updateMember(activeMember.id, { E_GPa: Math.max(0.1, val) })}
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">A (cm²)</span>
                  <NumericField
                    step={5}
                    min={0.1}
                    value={activeMember.A_cm2}
                    onChange={(val) => updateMember(activeMember.id, { A_cm2: Math.max(0.1, val) })}
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">I (cm⁴)</span>
                  <NumericField
                    step={500}
                    min={0.1}
                    value={activeMember.I_cm4}
                    onChange={(val) => updateMember(activeMember.id, { I_cm4: Math.max(0.1, val) })}
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">h (mm)</span>
                  <NumericField
                    step={20}
                    min={1}
                    value={activeMember.h_mm ?? 240}
                    onChange={(val) => updateMember(activeMember.id, { h_mm: Math.max(1, val) })}
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">fy (MPa)</span>
                  <NumericField
                    step={10}
                    min={0}
                    value={activeMember.fy_MPa ?? 240}
                    onChange={(val) => updateMember(activeMember.id, { fy_MPa: Math.max(0, val) })}
                    className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => handleApplySectionToAll(activeMember)}
                    className="w-full min-h-[38px] px-2.5 py-2 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-700 dark:hover:text-teal-300 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{uiLang === 'fa' ? 'اعمال به همه اعضا' : 'Apply to All'}</span>
                  </button>
                </div>
              </div>

              {activeMember.kind === 'frame' && (
                <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-slate-600 dark:text-slate-300">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeMember.releaseStart}
                      onChange={(e) => updateMember(activeMember.id, { releaseStart: e.target.checked })}
                      className="accent-teal-700"
                    />
                    <span>{uiLang === 'fa' ? 'مفصل ابتدا (M₁=0)' : 'Hinge Start'}</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeMember.releaseEnd}
                      onChange={(e) => updateMember(activeMember.id, { releaseEnd: e.target.checked })}
                      className="accent-teal-700"
                    />
                    <span>{uiLang === 'fa' ? 'مفصل انتها (M₂=0)' : 'Hinge End'}</span>
                  </label>
                </div>
              )}
            </details>
            <details
              open={!!activeMember.deltaT_C || !!activeMember.tempGrad_C}
              className="frame-properties pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2"
            >
              <summary className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                {uiLang === 'fa' ? 'بارگذاری حرارتی عضو' : 'Member Thermal Load'}
              </summary>
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-500">ΔT (°C)</span>
                  <NumericField
                    step={5}
                    value={activeMember.deltaT_C ?? 0}
                    onChange={(val) => updateMember(activeMember.id, { deltaT_C: val })}
                    className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-500">ΔTg (°C)</span>
                  <NumericField
                    step={5}
                    disabled={activeMember.kind === 'truss'}
                    value={activeMember.tempGrad_C ?? 0}
                    onChange={(val) => updateMember(activeMember.id, { tempGrad_C: val })}
                    className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular disabled:opacity-45"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-500">α (10⁻⁶/°C)</span>
                  <NumericField
                    min={0}
                    step={0.5}
                    value={activeMember.alpha_1e6 ?? 12}
                    onChange={(val) => updateMember(activeMember.id, { alpha_1e6: Math.max(0, val) })}
                    className="w-full px-2 py-1.5 text-xs rounded-lg bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
              </div>
            </details>
          </div>
        )}
      </div>
    </>
  );
}
