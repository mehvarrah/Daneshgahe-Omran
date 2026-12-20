import type { FrameSolveResult } from './frame2d_engine';

// Absolute residual limit used by the first-order Frame 2D benchmarks (kN and kN·m).
// The approximate P-Δ scheme checks moments in the displaced configuration.
// Its iteration convergence is a separate observation from global equilibrium.
export function frameCheck(solved: FrameSolveResult) {
  if (!solved.ok) return 'failed';
  const residuals = [solved.sumFxResidual_kN, solved.sumFyResidual_kN, solved.sumMzResidual_kNm];
  if (!residuals.every(Number.isFinite)) return 'invalid';
  if (solved.analysisScope.coversPDelta) {
    return solved.analysisScope.pDeltaConverged ? 'converged' : 'unconverged';
  }
  return residuals.every((r) => Math.abs(r) < 1e-6) ? 'balanced' : 'review';
}

export function frameCheckLabel(solved: FrameSolveResult, fa: boolean) {
  const iterations = solved.analysisScope.pDeltaIterations ?? 0;
  switch (frameCheck(solved)) {
    case 'failed':
      return fa ? 'تحلیل انجام نشد' : 'Analysis failed';
    case 'invalid':
      return fa ? 'ماندهٔ تعادل عدد معتبر نیست' : 'Non-finite equilibrium residual';
    case 'balanced':
      return fa ? 'مرتبهٔ اول · تعادل در محدودهٔ خطای عددی' : 'First order · Residuals within tolerance';
    case 'review':
      return fa ? 'مرتبهٔ اول · ماندهٔ تعادل را بررسی کن' : 'First order · Check equilibrium residuals';
    case 'converged':
      return fa
        ? `تحلیل P-Δ پس از ${iterations} تکرار همگرا شد`
        : `P-Δ converged in ${iterations} iterations`;
    case 'unconverged':
      return fa
        ? `تحلیل P-Δ پس از ${iterations} تکرار همگرا نشد`
        : `P-Δ did not converge in ${iterations} iterations`;
  }
}
