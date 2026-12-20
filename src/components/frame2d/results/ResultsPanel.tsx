import { useFrame } from '../FrameContext';
import { ResultsSummary } from './ResultsSummary';
import { FramePlots } from './FramePlots';
import { ResultTables } from './ResultTables';
import { FrameEquations } from './FrameEquations';

export function ResultsPanel() {
  const { inspectorTab, setInspectorTab, solved, uiLang } = useFrame();

  if (!solved.ok)
    return (
      <>
        <ResultsSummary />
        <details className="frame-properties">
          <summary>{uiLang === 'fa' ? 'فرمول‌های تحلیل' : 'Analysis formulas'}</summary>
          <FrameEquations />
        </details>
      </>
    );

  return (
    <>
      <ResultsSummary />
      <div className="frame-tabs flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl">
        {(
          [
            { id: 'member_diag', fa: 'نمودار عضو', en: 'Plot' },
            { id: 'nodes_table', fa: 'گره‌ها', en: 'Nodes' },
            { id: 'members_table', fa: 'اعضا', en: 'Members' },
            { id: 'equations', fa: 'فرمول FEM', en: 'DSM' },
          ] as const
        ).map((t) => (
          <button
            aria-pressed={inspectorTab === t.id}
            key={t.id}
            type="button"
            onClick={() => setInspectorTab(t.id)}
            className={`flex-1 min-w-fit px-2.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              inspectorTab === t.id
                ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {uiLang === 'fa' ? t.fa : t.en}
          </button>
        ))}
      </div>
      <FramePlots />
      <ResultTables />
      {inspectorTab === 'equations' && <FrameEquations />}
    </>
  );
}
