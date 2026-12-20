import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import {
  type MemberDistLoad,
  type MemberMomentLoad,
  type MemberPointLoad,
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
  syncMemberLegacyLoadFields,
} from '../../../lib/structural/frame2d_engine';
import { useFrame } from '../FrameContext';

export function LoadShortcuts() {
  const { commitModel, model, removeMemberLoadItem, selectedLoad, uiLang } = useFrame();

  return (
    <>
      {' '}
      {selectedLoad &&
        (() => {
          const targetMem = model.members.find((m) => m.id === selectedLoad.memberId);
          if (!targetMem) return null;
          if (selectedLoad.kind === 'w') {
            const dl = getMemberDistLoads(targetMem).find((d) => d.id === selectedLoad.loadId);
            if (!dl) return null;
            const patchDl = (patch: Partial<MemberDistLoad>) => {
              commitModel((prev) => ({
                ...prev,
                members: prev.members.map((m) => {
                  if (m.id !== targetMem.id) return m;
                  const nextDists = getMemberDistLoads(m).map((item) =>
                    item.id === dl.id ? { ...item, ...patch } : item
                  );
                  return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
                }),
              }));
            };
            return (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-800/70 rounded-xl px-2.5 py-2 text-xs">
                <div
                  className="flex items-center gap-1.5 font-mono-tabular font-bold text-amber-800 dark:text-amber-300"
                  dir="ltr"
                >
                  <span>w ({targetMem.label}):</span>
                  <span>
                    {dl.w1_kNm}→{dl.w2_kNm ?? dl.w1_kNm} kN/m
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1" dir="ltr">
                  <button
                    type="button"
                    onClick={() => patchDl({ w1_kNm: dl.w1_kNm - 5, w2_kNm: (dl.w2_kNm ?? dl.w1_kNm) - 5 })}
                    className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
                  >
                    −5
                  </button>
                  <button
                    type="button"
                    onClick={() => patchDl({ w1_kNm: dl.w1_kNm + 5, w2_kNm: (dl.w2_kNm ?? dl.w1_kNm) + 5 })}
                    className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    onClick={() => patchDl({ w1_kNm: -dl.w1_kNm, w2_kNm: -(dl.w2_kNm ?? dl.w1_kNm) })}
                    className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                  >
                    ±
                  </button>
                  <button
                    type="button"
                    onClick={() => patchDl({ startRatio: 0, endRatio: 1 })}
                    className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer"
                  >
                    Full
                  </button>
                  <button
                    type="button"
                    onClick={() => patchDl({ startRatio: 0, endRatio: 0.5 })}
                    className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer"
                  >
                    ½ L
                  </button>
                  <button
                    type="button"
                    onClick={() => patchDl({ startRatio: 0.5, endRatio: 1 })}
                    className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer"
                  >
                    ½ R
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMemberLoadItem(targetMem.id, 'w', dl.id)}
                    className="min-h-[34px] px-2.5 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{uiLang === 'fa' ? 'حذف' : 'Del'}</span>
                  </button>
                </div>
              </div>
            );
          }

          if (selectedLoad.kind === 'p') {
            const pl = getMemberPointLoads(targetMem).find((p) => p.id === selectedLoad.loadId);
            if (!pl) return null;
            const patchPl = (patch: Partial<MemberPointLoad>) => {
              commitModel((prev) => ({
                ...prev,
                members: prev.members.map((m) => {
                  if (m.id !== targetMem.id) return m;
                  const nextPts = getMemberPointLoads(m).map((item) =>
                    item.id === pl.id ? { ...item, ...patch } : item
                  );
                  return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
                }),
              }));
            };
            return (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-300/80 dark:border-rose-800/70 rounded-xl px-2.5 py-2 text-xs">
                <div
                  className="flex items-center gap-1.5 font-mono-tabular font-bold text-rose-700 dark:text-rose-300"
                  dir="ltr"
                >
                  <span>P ({targetMem.label}):</span>
                  <span>
                    {pl.p_kN} kN @ {Math.round(pl.ratio * 100)}%
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1" dir="ltr">
                  <button
                    type="button"
                    onClick={() => patchPl({ p_kN: pl.p_kN - 5 })}
                    className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
                  >
                    −5
                  </button>
                  <button
                    type="button"
                    onClick={() => patchPl({ p_kN: pl.p_kN + 5 })}
                    className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
                  >
                    +5
                  </button>
                  <button
                    type="button"
                    onClick={() => patchPl({ p_kN: -pl.p_kN })}
                    className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                  >
                    ±
                  </button>
                  <button
                    type="button"
                    onClick={() => patchPl({ ratio: Math.max(0.05, Math.round((pl.ratio - 0.05) * 100) / 100) })}
                    className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center cursor-pointer"
                    title="Move -5%"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => patchPl({ ratio: Math.min(0.95, Math.round((pl.ratio + 0.05) * 100) / 100) })}
                    className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center cursor-pointer"
                    title="Move +5%"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeMemberLoadItem(targetMem.id, 'p', pl.id)}
                    className="min-h-[34px] px-2.5 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{uiLang === 'fa' ? 'حذف' : 'Del'}</span>
                  </button>
                </div>
              </div>
            );
          }

          const ml = getMemberMomentLoads(targetMem).find((mm) => mm.id === selectedLoad.loadId);
          if (!ml) return null;
          const patchMl = (patch: Partial<MemberMomentLoad>) => {
            commitModel((prev) => ({
              ...prev,
              members: prev.members.map((m) => {
                if (m.id !== targetMem.id) return m;
                const nextMoms = getMemberMomentLoads(m).map((item) =>
                  item.id === ml.id ? { ...item, ...patch } : item
                );
                return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
              }),
            }));
          };
          return (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-violet-50/80 dark:bg-violet-950/30 border border-violet-300/80 dark:border-violet-800/70 rounded-xl px-2.5 py-2 text-xs">
              <div
                className="flex items-center gap-1.5 font-mono-tabular font-bold text-violet-700 dark:text-violet-300"
                dir="ltr"
              >
                <span>M₀ ({targetMem.label}):</span>
                <span>
                  {ml.m0_kNm} kN·m @ {Math.round(ml.ratio * 100)}%
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1" dir="ltr">
                <button
                  type="button"
                  onClick={() => patchMl({ m0_kNm: ml.m0_kNm - 5 })}
                  className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
                >
                  −5
                </button>
                <button
                  type="button"
                  onClick={() => patchMl({ m0_kNm: ml.m0_kNm + 5 })}
                  className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-tabular font-bold cursor-pointer"
                >
                  +5
                </button>
                <button
                  type="button"
                  onClick={() => patchMl({ m0_kNm: -ml.m0_kNm })}
                  className="min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  ±
                </button>
                <button
                  type="button"
                  onClick={() => patchMl({ ratio: Math.max(0.05, Math.round((ml.ratio - 0.05) * 100) / 100) })}
                  className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => patchMl({ ratio: Math.min(0.95, Math.round((ml.ratio + 0.05) * 100) / 100) })}
                  className="min-h-[34px] px-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => removeMemberLoadItem(targetMem.id, 'm0', ml.id)}
                  className="min-h-[34px] px-2.5 rounded-lg bg-rose-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{uiLang === 'fa' ? 'حذف' : 'Del'}</span>
                </button>
              </div>
            </div>
          );
        })()}
    </>
  );
}
