import { AlertTriangle, CheckCircle2, FilePlus2 } from 'lucide-react';
import { useFrame } from '../FrameContext';

export function ResultsSummary() {
  const { model, solved, uiLang } = useFrame();

  return (
    <>
      {' '}
      {model.members.length === 0 ? (
        <div className="bg-teal-50/80 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/60 rounded-xl p-3 flex items-center gap-2 text-xs text-teal-800 dark:text-teal-200">
          <FilePlus2 className="w-4 h-4 shrink-0 text-teal-700 dark:text-teal-400" />
          <span>
            {uiLang === 'fa'
              ? 'بوم خالی آماده طراحی از صفر است — روی شبکه کلیک یا درگ کنید تا اعضا و گره‌ها رسم شوند، سپس تکیه‌گاه و بار اضافه نمایید.'
              : 'Blank workspace ready — click or drag on the grid to draw members and nodes, then assign supports and loads.'}
          </span>
        </div>
      ) : !solved.ok ? (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 rounded-xl p-3 flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <span>{uiLang === 'fa' ? solved.errorFa : solved.errorEn}</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {uiLang === 'fa' ? 'حداکثر خیز' : 'Max Disp'}
            </div>
            <div
              dir="ltr"
              className="font-mono-tabular font-bold text-sm sm:text-base text-slate-900 dark:text-white mt-1 whitespace-nowrap"
            >
              {solved.maxDisp_mm.toFixed(2)} mm
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {uiLang === 'fa' ? 'بیشینه |M|' : 'Peak |M|'}
            </div>
            <div
              dir="ltr"
              className="font-mono-tabular font-bold text-sm sm:text-base text-rose-600 dark:text-rose-400 mt-1 whitespace-nowrap"
            >
              {solved.maxAbsM_kNm.toFixed(1)} kN·m
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {uiLang === 'fa' ? 'بیشینه |V|' : 'Peak |V|'}
            </div>
            <div
              dir="ltr"
              className="font-mono-tabular font-bold text-sm sm:text-base text-sky-600 dark:text-sky-400 mt-1 whitespace-nowrap"
            >
              {solved.maxAbsV_kN.toFixed(1)} kN
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {uiLang === 'fa' ? 'بیشینه |N|' : 'Peak |N|'}
            </div>
            <div
              dir="ltr"
              className="font-mono-tabular font-bold text-sm sm:text-base text-teal-700 dark:text-teal-400 mt-1 whitespace-nowrap"
            >
              {solved.maxAbsN_kN.toFixed(1)} kN
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {uiLang === 'fa' ? 'نسبت σ / مرجع' : 'Elastic σ / Ref'}
            </div>
            {(() => {
              const allRc =
                solved.memberResults.length > 0 &&
                solved.memberResults.every((m) => m.stressCheckKind === 'rc_elastic_only_unchecked');
              return (
                <div
                  dir="ltr"
                  className={`font-mono-tabular font-bold text-sm sm:text-base mt-1 whitespace-nowrap ${
                    allRc
                      ? 'text-slate-600 dark:text-slate-300'
                      : solved.maxUtilizationPct > 100
                        ? 'text-rose-600 dark:text-rose-400'
                        : solved.maxUtilizationPct > 75
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-teal-700 dark:text-teal-400'
                  }`}
                >
                  {allRc
                    ? 'N/A (RC Elastic)'
                    : `${solved.maxUtilizationPct.toFixed(0)}%${solved.maxUtilizationPct > 100 ? ' (>Ref)' : ''}`}
                </div>
              );
            })()}
          </div>
          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {uiLang === 'fa' ? 'نامعینی (Ds)' : 'Indet. (Ds)'}
            </div>
            <div className="font-mono-tabular font-bold text-sm sm:text-base text-slate-800 dark:text-slate-100 mt-1 whitespace-nowrap">
              {solved.indeterminacyDeg === 0
                ? uiLang === 'fa'
                  ? 'معین (0)'
                  : 'Det. (0)'
                : `${solved.indeterminacyDeg}°`}
            </div>
          </div>
        </div>
      )}
      {solved.ok && (
        <details className="frame-properties space-y-2">
          <summary>
            {uiLang === 'fa' ? 'کنترل تعادل و قرارداد علامت‌ها' : 'Equilibrium and sign conventions'}
          </summary>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5 text-teal-700 dark:text-teal-400 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {solved.analysisScope.coversPDelta
                  ? uiLang === 'fa'
                    ? `تعادل در پیکربندی تغییرشکل‌یافته تایید شد (مرتبه دوم P-Δ · ${solved.analysisScope.pDeltaIterations ?? 1} تکرار · غیرآیین‌نامه‌ای)`
                    : `Second-Order P-Δ Equilibrium Verified (${solved.analysisScope.pDeltaIterations ?? 1} iters · Not Code Design)`
                  : uiLang === 'fa'
                    ? 'تعادل استاتیکی تایید شد (تحلیل خطی مرتبه اول · غیرآیین‌نامه‌ای)'
                    : 'Global Equilibrium Verified (First-Order Elastic · Not Code Design)'}
              </span>
            </div>
            <div dir="ltr" className="font-mono-tabular">
              Free DOF: {solved.freeDofCount}/{solved.dofCount} · ΣFx={solved.sumFxResidual_kN.toExponential(1)} ·
              ΣFy={solved.sumFyResidual_kN.toExponential(1)}
            </div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {uiLang === 'fa' ? solved.analysisScope.signConventionFa : solved.analysisScope.signConventionEn}
          </p>
        </details>
      )}
      {solved.ok && solved.warningsFa.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 rounded-xl p-2.5 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            {(uiLang === 'fa' ? solved.warningsFa : solved.warningsEn).map((w, idx) => (
              <div key={idx}>{w}</div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
