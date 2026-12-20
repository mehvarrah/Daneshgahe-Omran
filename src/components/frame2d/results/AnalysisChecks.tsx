import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { frameCheck, frameCheckLabel } from '../../../lib/structural/frame2d_checks';
import { useFrame } from '../FrameContext';

export function AnalysisChecks() {
  const { fa, solved } = useFrame();
  const status = frameCheck(solved);
  const scope = solved.analysisScope;
  const warnings = fa ? solved.warningsFa : solved.warningsEn;
  const warn = status !== 'balanced' && status !== 'converged';
  const Icon = warn ? AlertTriangle : scope.coversPDelta ? Info : CheckCircle2;
  return (
    <>
      <details className="frame-properties frame-checks" open={warn}>
        <summary>{fa ? 'کنترل تعادل و قرارداد علامت‌ها' : 'Equilibrium and sign conventions'}</summary>
        <div className={warn ? 'text-amber-800 dark:text-amber-200' : 'text-[var(--frame-primary)]'}>
          <Icon size={17} aria-hidden="true" className="inline me-1" />
          {frameCheckLabel(solved, fa)}
        </div>
        <dl dir="ltr">
          {(
            [
              ['ΣFx', solved.sumFxResidual_kN, 'kN'],
              ['ΣFy', solved.sumFyResidual_kN, 'kN'],
              ['ΣMz', solved.sumMzResidual_kNm, 'kN·m'],
            ] as const
          ).map(([label, value, unit]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {Number.isFinite(value) ? value.toExponential(2) : '—'} {unit}
              </dd>
            </div>
          ))}
        </dl>
        <p>
          {scope.coversPDelta
            ? fa
              ? 'مانده‌ها روی هندسهٔ تغییرشکل‌یافته محاسبه می‌شوند. همگرایی فقط به کوچک شدن تغییر جابه‌جایی بین تکرارها اشاره دارد.'
              : 'Residuals use the displaced geometry. Convergence measures the change in displacements between iterations.'
            : fa
              ? 'حد عددی برای قدر مطلق هر مانده، یک‌میلیونیم واحد همان ردیف است.'
              : 'Each absolute residual is checked against 10⁻⁶ in the unit shown.'}
        </p>
        <p>
          {fa ? 'درجات آزادی آزاد از کل' : 'Free / total DOF'}{' '}
          <bdi dir="ltr">
            {solved.freeDofCount} / {solved.dofCount}
          </bdi>
        </p>
        <p>{fa ? scope.signConventionFa : scope.signConventionEn}</p>
      </details>
      {warnings.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 rounded-xl p-2.5 flex items-start gap-2 text-sm text-amber-800 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            {warnings.map((w, idx) => (
              <div key={idx}>{w}</div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
