import { Download } from 'lucide-react';
import { useFrame } from '../FrameContext';

export function ResultTables() {
  const {
    handleExportMembersCsv,
    handleExportNodesCsv,
    inspectorTab,
    model,
    selectedMemberId,
    selectedNodeId,
    setInspectorTab,
    setSelectedMemberId,
    setSelectedNodeId,
    solved,
    uiLang,
  } = useFrame();

  return (
    <>
      {' '}
      {inspectorTab === 'nodes_table' && solved.ok && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              {uiLang === 'fa'
                ? 'برای انتخاب روی بوم، روی ردیف گره کلیک کنید.'
                : 'Click any row to highlight node on canvas.'}
            </span>
            <button
              type="button"
              onClick={handleExportNodesCsv}
              className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-mono-tabular font-semibold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Download className="w-3 h-3" />
              <span>CSV</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-1 text-start">{uiLang === 'fa' ? 'گره' : 'Node'}</th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    ux (mm)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    uy (mm)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    θ (mrad)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    Rx (kN)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    Ry (kN)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    Mz (kN·m)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono-tabular">
                {model.nodes.map((n) => {
                  const nr = solved.nodeResults[n.id];
                  const isNodeSel = n.id === selectedNodeId;
                  return (
                    <tr
                      key={n.id}
                      onClick={() => {
                        setSelectedNodeId(n.id);
                        setSelectedMemberId('');
                      }}
                      className={`cursor-pointer ${
                        isNodeSel
                          ? 'bg-teal-50/80 dark:bg-teal-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2 px-1 font-bold text-slate-800 dark:text-slate-200">{n.label}</td>
                      <td className="py-2 px-1 text-end" dir="ltr">
                        {nr.ux_mm.toFixed(2)}
                      </td>
                      <td className="py-2 px-1 text-end" dir="ltr">
                        {nr.uy_mm.toFixed(2)}
                      </td>
                      <td className="py-2 px-1 text-end text-slate-500 dark:text-slate-400" dir="ltr">
                        {nr.theta_mrad.toFixed(2)}
                      </td>
                      <td className="py-2 px-1 text-end text-teal-700 dark:text-teal-400" dir="ltr">
                        {Math.abs(nr.rx_kN) > 1e-3 ? nr.rx_kN.toFixed(1) : '—'}
                      </td>
                      <td className="py-2 px-1 text-end text-teal-700 dark:text-teal-400" dir="ltr">
                        {Math.abs(nr.ry_kN) > 1e-3 ? nr.ry_kN.toFixed(1) : '—'}
                      </td>
                      <td className="py-2 px-1 text-end text-amber-600 dark:text-amber-400" dir="ltr">
                        {Math.abs(nr.rmz_kNm) > 1e-3 ? nr.rmz_kNm.toFixed(1) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {inspectorTab === 'members_table' && solved.ok && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">
              {uiLang === 'fa'
                ? 'کلیک روی نام عضو = نمایش نمودار مقطعی.'
                : 'Click member name to open section plot.'}
            </span>
            <button
              type="button"
              onClick={handleExportMembersCsv}
              className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-mono-tabular font-semibold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Download className="w-3 h-3" />
              <span>CSV</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400">
                  <th className="py-2 px-1 text-start">{uiLang === 'fa' ? 'عضو' : 'Mem'}</th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    L (m)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    N (kN)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    |V| (kN)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    |M| (kN·m)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    δ (mm)
                  </th>
                  <th className="py-2 px-1 text-end" dir="ltr">
                    σ/fy
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono-tabular">
                {solved.memberResults.map((mr) => {
                  const isMemSel = mr.memberId === selectedMemberId;
                  const midN = mr.stations[Math.floor(mr.stations.length / 2)]?.N_kN ?? 0;
                  const nTag =
                    Math.abs(midN) < 0.05
                      ? '0.0'
                      : `${midN >= 0 ? '+' : ''}${midN.toFixed(1)}${midN >= 0 ? 'T' : 'C'}`;
                  return (
                    <tr
                      key={mr.memberId}
                      onClick={() => {
                        setSelectedMemberId(mr.memberId);
                        setSelectedNodeId('');
                      }}
                      className={`cursor-pointer ${
                        isMemSel
                          ? 'bg-teal-50/80 dark:bg-teal-950/35'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-2 px-1 font-bold text-slate-800 dark:text-slate-200">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMemberId(mr.memberId);
                            setInspectorTab('member_diag');
                          }}
                          title={uiLang === 'fa' ? 'مشاهده نمودار عضو' : 'Open Member Plot'}
                          className="hover:underline text-start cursor-pointer"
                        >
                          {mr.label}
                        </button>
                      </td>
                      <td className="py-2 px-1 text-end text-slate-500 dark:text-slate-400" dir="ltr">
                        {mr.length_m.toFixed(2)}
                      </td>
                      <td
                        className={`py-2 px-1 text-end ${
                          Math.abs(midN) < 0.05
                            ? 'text-slate-400'
                            : midN >= 0
                              ? 'text-teal-700 dark:text-teal-400'
                              : 'text-amber-600 dark:text-amber-400'
                        }`}
                        dir="ltr"
                      >
                        {nTag}
                      </td>
                      <td className="py-2 px-1 text-end text-sky-600 dark:text-sky-400" dir="ltr">
                        {mr.maxAbsV_kN.toFixed(1)}
                      </td>
                      <td className="py-2 px-1 text-end text-rose-600 dark:text-rose-400" dir="ltr">
                        {mr.maxAbsM_kNm.toFixed(1)}
                      </td>
                      <td className="py-2 px-1 text-end text-slate-700 dark:text-slate-200" dir="ltr">
                        {mr.maxLocalDefl_mm.toFixed(2)}
                      </td>
                      <td
                        className={`py-2 px-1 text-end font-bold ${
                          mr.stressCheckKind === 'rc_elastic_only_unchecked'
                            ? 'text-slate-500 dark:text-slate-400'
                            : mr.utilizationPct > 100
                              ? 'text-rose-600 dark:text-rose-400'
                              : mr.utilizationPct > 75
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-teal-700 dark:text-teal-400'
                        }`}
                        dir="ltr"
                      >
                        {mr.stressCheckKind === 'rc_elastic_only_unchecked'
                          ? 'N/A (RC)'
                          : `${mr.utilizationPct.toFixed(0)}%`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
