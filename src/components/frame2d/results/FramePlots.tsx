import React from 'react';
import { useFrame } from '../FrameContext';

export function FramePlots() {
  const {
    inspectorTab,
    probeMemberResult,
    probeRatio,
    probeStation,
    setProbeRatio,
    setSelectedMemberId,
    setSelectedNodeId,
    setSelectedLoad,
    solved,
    uiLang,
  } = useFrame();

  return (
    <>
      {' '}
      {inspectorTab === 'member_diag' && !probeMemberResult && (
        <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs text-slate-500 dark:text-slate-400">
          {uiLang === 'fa'
            ? 'ابتدا حداقل یک عضو ترسیم و تکیه‌گاه‌ها را نصب کنید تا نمودارهای داخلی عضو نمایش داده شوند.'
            : 'Draw and constrain at least one member to inspect its section M/V/N plots.'}
        </div>
      )}
      {inspectorTab === 'member_diag' && probeMemberResult && (
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-slate-800 dark:text-white">
              {uiLang === 'fa' ? 'بررسی مقطعی عضو' : 'Section Probe'} {probeMemberResult.label}
            </span>
            <select
              value={probeMemberResult.memberId}
              onChange={(e) => {
                setSelectedMemberId(e.target.value);
                setSelectedNodeId('');
                setSelectedLoad(null);
              }}
              className="px-2 py-1 rounded bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-700 font-mono-tabular"
            >
              {solved.memberResults.map((mr) => (
                <option key={mr.memberId} value={mr.memberId}>
                  {mr.label} ({mr.length_m.toFixed(2)} m)
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2">
            <div className="flex justify-between font-mono-tabular">
              <span>{uiLang === 'fa' ? 'مکان مقطع s' : 'Position s'}</span>
              <span dir="ltr" className="font-bold text-teal-700 dark:text-teal-400">
                {(probeStation?.s ?? 0).toFixed(2)} / {probeMemberResult.length_m.toFixed(2)} m
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={probeRatio}
              onChange={(e) => setProbeRatio(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            {probeStation && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono-tabular">
                <div>
                  <div className="text-[10px] text-slate-500">N(s)</div>
                  <div
                    className={`font-bold ${probeStation.N_kN >= 0 ? 'text-teal-700 dark:text-teal-400' : 'text-amber-600 dark:text-amber-400'}`}
                  >
                    {probeStation.N_kN.toFixed(2)} kN{' '}
                    <span className="text-[9px]">
                      {Math.abs(probeStation.N_kN) < 1e-2 ? '' : probeStation.N_kN >= 0 ? '(T)' : '(C)'}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">V(s)</div>
                  <div className="font-bold text-sky-600 dark:text-sky-400">{probeStation.V_kN.toFixed(2)} kN</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">M(s)</div>
                  <div className="font-bold text-rose-600 dark:text-rose-400">
                    {probeStation.M_kNm.toFixed(2)} kN·m
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">σ_max(s)</div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {probeStation.sigmaMax_MPa.toFixed(1)} MPa
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5">
            {(() => {
              const x0 = 38;
              const x1 = 318;
              const scrubFromEvent = (e: React.PointerEvent<SVGSVGElement>) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const svgX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 340;
                const nextR = Math.min(1, Math.max(0, (svgX - x0) / (x1 - x0)));
                setProbeRatio(Math.round(nextR * 100) / 100);
              };
              const L = Math.max(0.01, probeMemberResult.length_m);
              const maxN = Math.max(1e-3, probeMemberResult.maxAbsN_kN);
              const maxV = Math.max(1e-3, probeMemberResult.maxAbsV_kN);
              const maxM = Math.max(1e-3, probeMemberResult.maxAbsM_kNm);
              const mapX = (s: number) => x0 + (s / L) * (x1 - x0);
              const nZero = 36;
              const vZero = 96;
              const mZero = 158;
              const nPts = probeMemberResult.stations
                .map((st) => `${mapX(st.s).toFixed(1)},${(nZero - (st.N_kN / maxN) * 20).toFixed(1)}`)
                .join(' ');
              const vPts = probeMemberResult.stations
                .map((st) => `${mapX(st.s).toFixed(1)},${(vZero - (st.V_kN / maxV) * 24).toFixed(1)}`)
                .join(' ');
              const mPts = probeMemberResult.stations
                .map((st) => `${mapX(st.s).toFixed(1)},${(mZero + (st.M_kNm / maxM) * 26).toFixed(1)}`)
                .join(' ');
              const pxProbe = mapX(probeStation?.s ?? 0);
              const midN = probeMemberResult.stations[Math.floor(probeMemberResult.stations.length / 2)]?.N_kN ?? 0;
              return (
                <svg
                  viewBox="0 0 340 206"
                  className="w-full h-48 select-none cursor-ew-resize touch-none"
                  onPointerDown={(e) => {
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {}
                    scrubFromEvent(e);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons === 1 || e.pointerType === 'touch') scrubFromEvent(e);
                  }}
                >
                  <line
                    x1={x0}
                    y1={nZero}
                    x2={x1}
                    y2={nZero}
                    className="stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="1"
                  />
                  <line
                    x1={x0}
                    y1={vZero}
                    x2={x1}
                    y2={vZero}
                    className="stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="1"
                  />
                  <line
                    x1={x0}
                    y1={mZero}
                    x2={x1}
                    y2={mZero}
                    className="stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="1"
                  />
                  <polygon
                    points={`${x0},${nZero} ${nPts} ${x1},${nZero}`}
                    className={
                      midN >= 0
                        ? 'fill-teal-500/20 stroke-teal-600 dark:stroke-teal-400'
                        : 'fill-amber-500/20 stroke-amber-600 dark:stroke-amber-400'
                    }
                    strokeWidth="1.6"
                  />
                  <polygon
                    points={`${x0},${vZero} ${vPts} ${x1},${vZero}`}
                    className="fill-sky-500/20 stroke-sky-600 dark:stroke-sky-400"
                    strokeWidth="1.7"
                  />
                  <polygon
                    points={`${x0},${mZero} ${mPts} ${x1},${mZero}`}
                    className="fill-rose-500/20 stroke-rose-600 dark:stroke-rose-400"
                    strokeWidth="1.7"
                  />
                  <line
                    x1={pxProbe}
                    y1={10}
                    x2={pxProbe}
                    y2={188}
                    className="stroke-amber-500"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />
                  <text
                    x="6"
                    y={nZero + 3}
                    className="fill-teal-700 dark:fill-teal-400 font-mono-tabular text-[10px] font-bold"
                  >
                    N
                  </text>
                  <text
                    x="6"
                    y={vZero + 3}
                    className="fill-sky-700 dark:fill-sky-400 font-mono-tabular text-[10px] font-bold"
                  >
                    V
                  </text>
                  <text
                    x="6"
                    y={mZero + 3}
                    className="fill-rose-600 dark:fill-rose-400 font-mono-tabular text-[10px] font-bold"
                  >
                    M
                  </text>
                  <text x="178" y="200" textAnchor="middle" className="fill-slate-500 font-mono-tabular text-[9px]">
                    L={L.toFixed(2)}m · |N|={probeMemberResult.maxAbsN_kN.toFixed(1)} · |V|=
                    {probeMemberResult.maxAbsV_kN.toFixed(1)} · |M|={probeMemberResult.maxAbsM_kNm.toFixed(1)} · δ=
                    {probeMemberResult.maxLocalDefl_mm.toFixed(2)}mm
                  </text>
                </svg>
              );
            })()}
          </div>
        </div>
      )}
    </>
  );
}
