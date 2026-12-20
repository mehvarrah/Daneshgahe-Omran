import { RotateCw, Trash2 } from 'lucide-react';
import { getSupportVisualAngle } from '../canvas/geometry';
import { useFrame } from '../FrameContext';

export function NodeShortcuts() {
  const { activeNode, deleteNode, model, selectedLoad, uiLang, updateNode } = useFrame();

  return (
    <>
      {' '}
      {/* Quick-Edit Bar when a Node is Selected */}
      {activeNode && !selectedLoad && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-teal-50/75 dark:bg-[#0D1E22] border border-teal-200 dark:border-teal-800/70 rounded-xl px-2.5 py-2 text-xs">
          <div className="flex items-center gap-2 font-mono-tabular text-slate-800 dark:text-slate-100">
            <span className="font-bold text-teal-700 dark:text-teal-400">
              {uiLang === 'fa' ? `گره ${activeNode.label}` : `Node ${activeNode.label}`}
            </span>
            <span dir="ltr" className="text-[11px] text-slate-500 dark:text-slate-400">
              ({activeNode.x}, {activeNode.y})
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: 'free' as const, fa: 'آزاد', en: 'Free' },
              { id: 'pin' as const, fa: 'مفصل', en: 'Pin' },
              { id: 'roller_y' as const, fa: 'غلتک', en: 'Roller' },
              { id: 'fixed' as const, fa: 'گیردار', en: 'Fixed' },
              { id: 'spring' as const, fa: 'فنر', en: 'Spring' },
            ].map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() =>
                  updateNode(activeNode.id, {
                    support: sp.id,
                    supportAngleDeg: sp.id === 'free' ? undefined : (activeNode.supportAngleDeg ?? 0),
                    ...(sp.id === 'spring'
                      ? {
                          springKy_kNm: activeNode.springKy_kNm ?? 1000,
                          springKx_kNm: activeNode.springKx_kNm ?? 0,
                          springKrz_kNmRad: activeNode.springKrz_kNmRad ?? 0,
                        }
                      : {}),
                  })
                }
                className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border ${
                  activeNode.support === sp.id
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {uiLang === 'fa' ? sp.fa : sp.en}
              </button>
            ))}
            {activeNode.support !== 'free' && (
              <button
                type="button"
                onClick={() => {
                  const next = ((getSupportVisualAngle(activeNode) + 45 + 180) % 360) - 180;
                  updateNode(activeNode.id, {
                    support: activeNode.support === 'roller_x' ? 'roller_y' : activeNode.support,
                    supportAngleDeg: next === -180 ? 180 : next,
                  });
                }}
                className="min-h-[34px] px-2 py-1 rounded-lg bg-[#173B59] hover:bg-[#1F4E75]/15 text-amber-700 dark:text-amber-300 border border-amber-400/50 font-mono-tabular font-bold flex items-center gap-1 cursor-pointer"
                dir="ltr"
              >
                <RotateCw className="w-3 h-3" />
                <span>45°</span>
              </button>
            )}
            {model.nodes.length > 0 && (
              <button
                type="button"
                onClick={() => deleteNode(activeNode.id)}
                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{uiLang === 'fa' ? 'حذف' : 'Del'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
