import { useFrame } from '../FrameContext';
import { AnalysisChecks } from './AnalysisChecks';
import { PeakComparison } from './PeakComparison';
import { ModelHelp } from './ModelHelp';
import { hasUsableResults, metrics, peakText } from './comparison';

export function ResultsSummary() {
  const { fa, solved, reference, model } = useFrame();
  if (!solved.ok)
    return (
      <>
        <ModelHelp />
        <PeakComparison />
      </>
    );

  const comparing = reference && reference.model !== model && hasUsableResults(solved);
  const concreteOnly = solved.memberResults.every((m) => m.stressCheckKind === 'rc_elastic_only_unchecked');
  const ratio = solved.maxUtilizationPct;
  const ratioTone = concreteOnly
    ? ''
    : ratio > 100
      ? 'text-rose-600 dark:text-rose-400'
      : ratio > 75
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-teal-700 dark:text-teal-400';
  return (
    <>
      <PeakComparison />
      <div className="frame-peaks">
        {!comparing &&
          metrics.map((item) => (
            <div key={item.key}>
              {fa
                ? item.key === 'maxDisp_mm'
                  ? 'بیشترین جابه‌جایی'
                  : 'بیشینهٔ ' + item.symbol
                : item.key === 'maxDisp_mm'
                  ? 'Max displacement'
                  : 'Peak ' + item.symbol}
              <bdi dir="ltr">
                {peakText(solved[item.key])} {item.unit}
              </bdi>
            </div>
          ))}
        <div>
          {fa ? 'نسبت σ به مرجع' : 'Elastic σ / Ref'}
          <bdi dir="ltr" className={ratioTone}>
            {concreteOnly ? 'N/A (RC)' : peakText(ratio, false, 1) + '%'}
          </bdi>
        </div>
        <div>
          {fa ? 'درجهٔ نامعینی' : 'Indeterminacy'}
          <bdi>
            {solved.indeterminacyDeg === 0 ? (fa ? 'معین (0)' : 'Determinate (0)') : solved.indeterminacyDeg}
          </bdi>
        </div>
      </div>
      <AnalysisChecks />
    </>
  );
}
