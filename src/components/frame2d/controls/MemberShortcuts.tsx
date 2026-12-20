import { Scissors, Trash2 } from 'lucide-react';
import {
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
  syncMemberLegacyLoadFields,
} from '../../../lib/structural/frame2d_engine';
import { useFrame } from '../FrameContext';

export function MemberShortcuts() {
  const {
    activeMember,
    appendMomentLoadToMember,
    appendPointLoadToMember,
    applyDistLoadToMember,
    brushVal,
    commitModel,
    deleteMember,
    handleSplitMember,
    model,
    nextFreeLoadRatio,
    setSelectedLoad,
    setShowLoads,
    uiLang,
    updateMember,
  } = useFrame();

  return (
    <>
      {' '}
      {activeMember &&
        (() => {
          const dists = getMemberDistLoads(activeMember);
          const pts = getMemberPointLoads(activeMember);
          const moms = getMemberMomentLoads(activeMember);
          const hasAnyLoad = dists.length > 0 || pts.length > 0 || moms.length > 0;
          return (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 sm:px-3 py-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-1.5 font-mono-tabular text-slate-700 dark:text-slate-200">
                <span className="font-bold text-teal-700 dark:text-teal-400">
                  {uiLang === 'fa' ? `عضو ${activeMember.label}` : `Member ${activeMember.label}`}
                </span>
                <span>·</span>
                <span>
                  {dists.length === 0
                    ? 'w=0'
                    : dists
                        .map((d) =>
                          Math.abs(d.w1_kNm - (d.w2_kNm ?? d.w1_kNm)) < 1e-3
                            ? `w=${d.w1_kNm}`
                            : `w=${d.w1_kNm}→${d.w2_kNm ?? d.w1_kNm}`
                        )
                        .join(' + ') + ' kN/m'}
                </span>
                <span>·</span>
                <span>
                  {pts.length === 0 ? 'P=0' : pts.map((p) => `${p.p_kN}kN@${p.ratio.toFixed(2)}L`).join(' + ')}
                </span>
                <span>·</span>
                <span>
                  {moms.length === 0
                    ? 'M₀=0'
                    : moms.map((mm) => `${mm.m0_kNm}@${mm.ratio.toFixed(2)}L`).join(' + ')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const nextKind = activeMember.kind === 'frame' ? 'truss' : 'frame';
                    updateMember(activeMember.id, {
                      kind: nextKind,
                      releaseStart: nextKind === 'truss',
                      releaseEnd: nextKind === 'truss',
                    });
                  }}
                  className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  {activeMember.kind === 'frame'
                    ? uiLang === 'fa'
                      ? 'قاب'
                      : 'Frame'
                    : uiLang === 'fa'
                      ? 'خرپا'
                      : 'Truss'}
                </button>
                {activeMember.kind === 'frame' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateMember(activeMember.id, { releaseStart: !activeMember.releaseStart })}
                      className={`min-h-[34px] px-2 py-1 rounded border font-mono-tabular cursor-pointer ${
                        activeMember.releaseStart
                          ? 'bg-[#173B59] hover:bg-[#1F4E75] border-amber-500 text-white'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                      title={uiLang === 'fa' ? 'مفصل ابتدا' : 'Start Hinge'}
                    >
                      ○—
                    </button>
                    <button
                      type="button"
                      onClick={() => updateMember(activeMember.id, { releaseEnd: !activeMember.releaseEnd })}
                      className={`min-h-[34px] px-2 py-1 rounded border font-mono-tabular cursor-pointer ${
                        activeMember.releaseEnd
                          ? 'bg-[#173B59] hover:bg-[#1F4E75] border-amber-500 text-white'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                      title={uiLang === 'fa' ? 'مفصل انتها' : 'End Hinge'}
                    >
                      —○
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowLoads(true);
                    applyDistLoadToMember(activeMember.id, 12, 12, 0, 1, 'auto', true);
                  }}
                  className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  + w {dists.length > 0 ? `(${dists.length})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLoads(true);
                    const r = nextFreeLoadRatio(pts.map((l) => l.ratio));
                    appendPointLoadToMember(activeMember.id, r, brushVal || 25, 'auto');
                  }}
                  className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  + P {pts.length > 0 ? `(${pts.length})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLoads(true);
                    const r = nextFreeLoadRatio(moms.map((l) => l.ratio));
                    appendMomentLoadToMember(activeMember.id, r, brushVal || 20);
                  }}
                  className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  + M₀ {moms.length > 0 ? `(${moms.length})` : ''}
                </button>
                {hasAnyLoad && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLoad(null);
                      commitModel((prev) => ({
                        ...prev,
                        members: prev.members.map((m) =>
                          m.id === activeMember.id
                            ? syncMemberLegacyLoadFields({ ...m, distLoads: [], pointLoads: [], momentLoads: [] })
                            : m
                        ),
                      }));
                    }}
                    className="min-h-[34px] px-2 py-1 rounded text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 cursor-pointer"
                  >
                    {uiLang === 'fa' ? 'پاک‌کردن بار' : 'Clear'}
                  </button>
                )}
                {model.members.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSplitMember(activeMember.id, 0.5)}
                      title={uiLang === 'fa' ? 'تقسیم عضو در میانه (½)' : 'Split member at midpoint (½)'}
                      className="min-h-[34px] px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300 font-semibold flex items-center gap-1 cursor-pointer hover:bg-teal-50 dark:hover:bg-teal-950/30"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      <span>½</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMember(activeMember.id)}
                      className="min-h-[34px] px-2 py-1 rounded bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{uiLang === 'fa' ? 'حذف عضو' : 'Del'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })()}
    </>
  );
}
