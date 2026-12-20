import { GitCompareArrows, RotateCcw, Scale, X } from 'lucide-react';
import { useFrame } from '../FrameContext';
import { hasUsableResults, captureReference, comparePeak, metrics, peakText } from './comparison';

export function PeakComparison() {
  const { fa, solved, model, reference, setReference, restoreReference, switchPage } = useFrame();
  const valid = hasUsableResults(solved);
  if (!reference) {
    if (!valid) return null;
    return (
      <button
        type="button"
        className="frame-action w-full"
        onClick={() => setReference(captureReference(model, solved))}
      >
        <GitCompareArrows size={18} />
        {fa ? 'ثبت مدل برای مقایسه' : 'Set comparison reference'}
      </button>
    );
  }

  const same = reference.model === model;
  const mode = (second: boolean) => (second ? 'P-Δ' : fa ? 'مرتبهٔ اول' : '1st order');
  return (
    <section className="frame-comparison" aria-label={fa ? 'مقایسهٔ نتایج' : 'Compare results'}>
      <div className="flex items-center justify-between gap-1">
        <h3 className="flex items-center gap-2 font-bold">
          <GitCompareArrows size={18} />
          {same ? (fa ? 'مبنا ثبت شد' : 'Reference set') : fa ? 'مقایسهٔ بیشینه‌ها' : 'Compare peaks'}
        </h3>
        <button type="button" onClick={() => setReference(null)} className="frame-action">
          <X size={15} />
          {fa ? 'پایان مقایسه' : 'End comparison'}
        </button>
      </div>
      {same ? (
        <p>
          {fa
            ? 'بار، مقطع یا تکیه‌گاه را تغییر بده و به «نتایج» برگرد. مبنا تا بستن یا بازنشانی این مدل می‌ماند.'
            : 'Change a load, section or support and return to Results. The reference lasts until you close or reset this model.'}
        </p>
      ) : valid ? (
        <table>
          <thead>
            <tr>
              <th scope="col">{fa ? 'کمیت' : 'Peak'}</th>
              <th scope="col">
                {fa ? 'مبنا' : 'Base'}
                <span>{mode(reference.model.analysisMode === 'p_delta')}</span>
              </th>
              <th scope="col">
                {fa ? 'فعلی' : 'Now'}
                <span>{mode(solved.analysisScope.coversPDelta)}</span>
              </th>
              <th scope="col">{fa ? 'تغییر' : 'Change'}</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((item) => {
              const { key, unit } = item;
              const base = reference.peaks[key];
              const { delta, percent } = comparePeak(base, solved[key]);
              return (
                <tr key={key}>
                  <th scope="row">
                    {fa ? item.fa : item.en}
                    <span dir="ltr">{unit}</span>
                  </th>
                  <td dir="ltr">{peakText(base)}</td>
                  <td dir="ltr">{peakText(solved[key])}</td>
                  <td dir="ltr">
                    {peakText(delta, true)}
                    {percent !== null && <span>{peakText(percent, true, 1)}%</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p>
          {fa
            ? 'برای مقایسه، اول مشکل تحلیل را برطرف کن. مدل مبنا محفوظ است.'
            : 'Resolve the analysis issue to compare. Your reference is still available.'}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {valid && (
          <button type="button" className="frame-action grow" onClick={() => switchPage('edit', 'loads')}>
            <Scale size={17} />
            {fa ? 'تغییر بارها' : 'Edit loads'}
          </button>
        )}
        {!same && (
          <button type="button" className="frame-action grow" onClick={restoreReference}>
            <RotateCcw size={16} />
            {fa ? 'بازگرداندن مبنا' : 'Restore reference'}
          </button>
        )}
      </div>
    </section>
  );
}
