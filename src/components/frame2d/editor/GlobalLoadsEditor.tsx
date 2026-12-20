import { Scale } from 'lucide-react';
import { useFrame } from '../FrameContext';

export function GlobalLoadsEditor() {
  const { handleClearAllLoads, handleScaleAllLoads, handleToggleSelfWeight, model, selfWeightActive, uiLang } =
    useFrame();

  return (
    <>
      {' '}
      {/* Global Load Controls (Self-Weight, Load Scaling, Clear All) */}
      {model.members.length > 0 && (
        <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-teal-700 dark:text-teal-400" />
              <span>{uiLang === 'fa' ? 'ابزارهای بارگذاری کل سازه' : 'Global Load Actions'}</span>
            </span>
            <button
              type="button"
              onClick={handleClearAllLoads}
              className="px-2 py-1 rounded-md text-[11px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
            >
              {uiLang === 'fa' ? 'حذف همه بارها' : 'Clear All'}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleSelfWeight}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                selfWeightActive
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white dark:bg-[#122333] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-500'
              }`}
            >
              {selfWeightActive
                ? uiLang === 'fa'
                  ? 'وزن خود سازه: فعال'
                  : 'Self-Weight: ON'
                : uiLang === 'fa'
                  ? '+ وزن خود سازه (γ·A)'
                  : '+ Self-Weight (γ·A)'}
            </button>
            {[0.5, 1.2, 1.4, 1.6, 2].map((fac) => (
              <button
                key={fac}
                type="button"
                dir="ltr"
                onClick={() => handleScaleAllLoads(fac)}
                className="px-2 py-1.5 rounded-lg text-[11px] font-mono-tabular font-semibold bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500 cursor-pointer"
              >
                ×{fac}
              </button>
            ))}
          </div>
          <p className="text-sm leading-6">
            {uiLang === 'fa'
              ? 'هر ضریب روی نیروها و لنگرهای فعلی اعمال می‌شود. دما و نشست ثابت می‌مانند.'
              : 'Each factor scales the current forces and moments. Temperature and settlements stay fixed.'}
          </p>
        </div>
      )}
    </>
  );
}
