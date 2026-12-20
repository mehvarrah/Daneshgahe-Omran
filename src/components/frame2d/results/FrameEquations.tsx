import { Sigma } from 'lucide-react';
import { RichMathText, TextbookMath } from '../../TextbookMath';
import { useFrame } from '../FrameContext';

export function FrameEquations() {
  const { inspectorTab, model, solved, uiLang } = useFrame();

  return (
    <>
      {' '}
      {inspectorTab === 'equations' && (
        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
            <Sigma className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span>
              {uiLang === 'fa'
                ? 'ماتریس سختی المان قاب و بارهای متمرکز / ذوزنقه‌ای'
                : '2D Frame Stiffness Matrix & Work-Equivalent Nodal Loads'}
            </span>
          </div>
          {solved.ok && (
            <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
              <div className="font-bold text-teal-700 dark:text-teal-400">
                {uiLang === 'fa' ? 'خلاصه کنترل مهندسی مدل فعلی' : 'Live Engineering Equilibrium Audit'}
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono-tabular text-[11px]" dir="ltr">
                <div className="text-slate-600 dark:text-slate-300">
                  Nodes / Members:{' '}
                  <strong>
                    {model.nodes.length} / {model.members.length}
                  </strong>
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  DOF (Free/Tot):{' '}
                  <strong>
                    {solved.freeDofCount}/{solved.dofCount}
                  </strong>
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  Reactions (r): <strong>{solved.reactionCount}</strong>
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  Determinacy Ds:{' '}
                  <strong>{solved.indeterminacyDeg === 0 ? '0 (Det)' : `${solved.indeterminacyDeg}°`}</strong>
                </div>
                <div className="col-span-2 text-emerald-700 dark:text-emerald-400">
                  ΣFx={solved.sumFxResidual_kN.toExponential(1)} · ΣFy={solved.sumFyResidual_kN.toExponential(1)} ·
                  ΣMz={solved.sumMzResidual_kNm.toExponential(1)}
                </div>
              </div>
            </div>
          )}
          <div
            dir="ltr"
            className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 overflow-x-auto text-teal-800 dark:text-teal-300"
          >
            <TextbookMath
              expr={`[K^{(e)}] = [T]^T [k^{(e)}]_{\\text{local}} [T] \\;,\\quad \\sigma_{\\max} = \\dfrac{|N|}{A} + \\dfrac{|M|\\,(h/2)}{I} \\le f_y`}
              displayMode
              size="sm"
            />
          </div>
          <div
            dir="ltr"
            className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 overflow-x-auto text-slate-800 dark:text-slate-200"
          >
            <TextbookMath
              expr={`r_{v1}^{(M_0)} = +\\dfrac{6 M_0 a b}{L^3} \\;,\\quad r_{\\theta 1}^{(M_0)} = \\dfrac{M_0 b(2a - b)}{L^2}`}
              displayMode
              size="sm"
            />
          </div>
          <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
            <RichMathText
              text={
                uiLang === 'fa'
                  ? 'علاوه بر بارهای گسترده خطی ($w_1 \\to w_2$) و نقطه‌ای ($P$)، ممان متمرکز $M_0$ روی دهانه نیز با فرمول دقیق هرمی‌تی تبدیل شده و نقاط صفر برش ($V=0$) برای دقت بیشینه لنگر در نمودار $M(s)$ محاسبه می‌شوند.'
                  : 'Linear distributed loads ($w_1 \\to w_2$), point forces ($P$), and member moments ($M_0$) use exact Hermite fixed-end actions with exact zero-shear ($V=0$) peak moment tracking.'
              }
            />
          </div>
        </div>
      )}
    </>
  );
}
