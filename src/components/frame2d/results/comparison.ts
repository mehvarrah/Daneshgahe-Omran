import type { FrameModel, FrameSolveResult } from '../../../lib/structural/frame2d_engine';
import { frameCheck } from '../../../lib/structural/frame2d_checks';

export const metrics = [
  { key: 'maxDisp_mm', fa: 'جابه‌جایی', en: 'Disp.', symbol: 'u', unit: 'mm' },
  { key: 'maxAbsM_kNm', fa: 'لنگر', en: 'Moment', symbol: '|M|', unit: 'kN·m' },
  { key: 'maxAbsV_kN', fa: 'برش', en: 'Shear', symbol: '|V|', unit: 'kN' },
  { key: 'maxAbsN_kN', fa: 'محوری', en: 'Axial', symbol: '|N|', unit: 'kN' },
] as const;

type Peaks = Pick<FrameSolveResult, (typeof metrics)[number]['key']>;
export type FrameReference = { model: FrameModel; peaks: Peaks };

export function hasUsableResults(solved: FrameSolveResult) {
  const check = frameCheck(solved);
  return (
    (check === 'balanced' || check === 'converged') &&
    metrics.every(({ key }) => Number.isFinite(solved[key]))
  );
}

// Model edits always clone the previous history entry. Retain one immutable model,
// without keeping the solver's station arrays or the rest of the history alive.
export function captureReference(model: FrameModel, solved: FrameSolveResult): FrameReference | null {
  if (!hasUsableResults(solved)) return null;
  const { maxDisp_mm, maxAbsM_kNm, maxAbsN_kN, maxAbsV_kN } = solved;
  return { model, peaks: { maxDisp_mm, maxAbsM_kNm, maxAbsN_kN, maxAbsV_kN } };
}

export function comparePeak(before: number, after: number) {
  // Suppress round-off at nominally zero forces. A zero baseline has no percent change.
  const delta = Math.abs(after - before) < 1e-9 ? 0 : after - before;
  return { delta, percent: Math.abs(before) < 1e-9 ? null : (100 * delta) / Math.abs(before) };
}

export function peakText(value: number, signed = false, decimals = 2) {
  const size = Math.abs(value);
  if (size < 1e-9) return '0';
  const sign = signed && value > 0 ? '+' : '';
  if (size < 10 ** -decimals || size >= 1e5) return sign + value.toExponential(1);
  return sign + String(Number(value.toFixed(decimals)));
}
