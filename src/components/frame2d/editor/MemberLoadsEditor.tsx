import { Trash2 } from 'lucide-react';
import {
  type LoadDirection,
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
  syncMemberLegacyLoadFields,
} from '../../../lib/structural/frame2d_engine';
import { NumericField } from './NumericField';
import { useFrame } from '../FrameContext';

export function MemberLoadsEditor() {
  const {
    activeMember,
    appendMomentLoadToMember,
    appendPointLoadToMember,
    applyDistLoadToMember,
    commitModel,
    nextFreeLoadRatio,
    nextUid,
    removeMemberLoadItem,
    resolveMemberLoadDir,
    selectedLoad,
    setSelectedLoad,
    setShowLoads,
    uiLang,
    updateMember,
  } = useFrame();
  if (!activeMember) return null;
  const activeDists = getMemberDistLoads(activeMember);
  const activePts = getMemberPointLoads(activeMember);
  const activeMoms = getMemberMomentLoads(activeMember);
  const totalLoads = activeDists.length + activePts.length + activeMoms.length;

  return (
    <>
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#122333] p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
            {uiLang === 'fa' ? `بارهای هم‌زمان عضو (${totalLoads})` : `Combined Loads (${totalLoads})`}
          </span>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setShowLoads(true);
                const r = nextFreeLoadRatio(activePts.map((l) => l.ratio));
                appendPointLoadToMember(activeMember.id, r, 25, 'auto');
              }}
              className="px-2 py-1 rounded-md bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 text-[11px] font-semibold cursor-pointer hover:bg-rose-100 dark:hover:bg-rose-900/50 whitespace-nowrap"
            >
              + P
            </button>
            <button
              type="button"
              onClick={() => {
                setShowLoads(true);
                applyDistLoadToMember(activeMember.id, 12, 12, 0, 1, 'auto', true);
              }}
              className="px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-[11px] font-semibold cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-900/50 whitespace-nowrap"
            >
              + w
            </button>
            <button
              type="button"
              onClick={() => {
                setShowLoads(true);
                const r = nextFreeLoadRatio(activeMoms.map((l) => l.ratio));
                appendMomentLoadToMember(activeMember.id, r, 20);
              }}
              className="px-2 py-1 rounded-md bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/60 text-[11px] font-semibold cursor-pointer hover:bg-violet-100 dark:hover:bg-violet-900/50 whitespace-nowrap"
            >
              + M₀
            </button>
          </div>
        </div>

        {activeMember.kind === 'truss' && totalLoads > 0 && (
          <div className="rounded-lg border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/80 dark:bg-amber-950/35 px-2.5 py-2 text-[11px] text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              {uiLang === 'fa'
                ? 'عضو خرپایی فقط نیروی محوری تحمل می‌کند (لنگر صفر است).'
                : 'Truss members carry axial load only (M=0).'}
            </span>
            <button
              type="button"
              onClick={() =>
                updateMember(activeMember.id, { kind: 'frame', releaseStart: false, releaseEnd: false })
              }
              className="px-2 py-1 rounded bg-[#173B59] hover:bg-[#1F4E75] text-white text-[10px] font-semibold cursor-pointer whitespace-nowrap"
            >
              {uiLang === 'fa' ? 'تبدیل به قابی (Frame)' : 'Convert to Frame'}
            </button>
          </div>
        )}

        {totalLoads === 0 && (
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-[#0B1722] rounded-lg px-2.5 py-2">
            <span>
              {uiLang === 'fa'
                ? 'بدون بار — می‌توانید چند بار متمرکز، گسترده و ممان را هم‌زمان ترکیب کنید.'
                : 'No loads yet — combine multiple point, distributed & moment loads.'}
            </span>
            <button
              type="button"
              onClick={() => {
                setShowLoads(true);
                commitModel((prev) => ({
                  ...prev,
                  members: prev.members.map((m) => {
                    if (m.id !== activeMember.id) return m;
                    const dir = resolveMemberLoadDir(m, prev.nodes, 'auto');
                    return syncMemberLegacyLoadFields({
                      ...m,
                      distLoads: [{ id: nextUid('DL'), w1_kNm: 10, w2_kNm: 10, dir, startRatio: 0, endRatio: 1 }],
                      pointLoads: [
                        { id: nextUid('PL'), p_kN: 20, ratio: 0.33, dir },
                        { id: nextUid('PL'), p_kN: 20, ratio: 0.67, dir },
                      ],
                    });
                  }),
                }));
              }}
              className="px-2 py-1 rounded bg-teal-700 text-white text-[10px] font-semibold cursor-pointer whitespace-nowrap"
            >
              {uiLang === 'fa' ? 'الگوی ترکیبی w + 2×P' : 'Preset: w + 2×P'}
            </button>
          </div>
        )}

        {/* Distributed Loads List */}
        {activeDists.map((dl, idx) => {
          const isThisLoadSel =
            selectedLoad?.memberId === activeMember.id &&
            selectedLoad?.kind === 'w' &&
            selectedLoad?.loadId === dl.id;
          return (
            <div
              key={dl.id}
              onClick={() => setSelectedLoad({ memberId: activeMember.id, kind: 'w', loadId: dl.id })}
              className={`rounded-lg border p-2 space-y-2 transition-shadow cursor-pointer ${
                isThisLoadSel
                  ? 'border-teal-500 ring-2 ring-teal-500/35 bg-amber-50/75 dark:bg-amber-950/35'
                  : 'border-amber-200/80 dark:border-amber-800/50 bg-amber-50/40 dark:bg-amber-950/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  {uiLang === 'fa' ? `بار گسترده w#${idx + 1}` : `Dist. Load w#${idx + 1}`}
                  {isThisLoadSel && (
                    <span className="ms-1.5 text-[10px] font-semibold text-teal-700 dark:text-teal-300">
                      {uiLang === 'fa' ? '· فعال روی بوم' : '· Selected'}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => removeMemberLoadItem(activeMember.id, 'w', dl.id)}
                  className="p-1 rounded text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
                  aria-label="Remove distributed load"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-600 dark:text-slate-300">w₁ (kN/m)</span>
                  <NumericField
                    step={2}
                    value={dl.w1_kNm}
                    onChange={(val) => {
                      commitModel((prev) => ({
                        ...prev,
                        members: prev.members.map((m) => {
                          if (m.id !== activeMember.id) return m;
                          const next = getMemberDistLoads(m).map((item) => {
                            if (item.id !== dl.id) return item;
                            const syncEnd = item.w2_kNm === undefined || item.w2_kNm === item.w1_kNm;
                            return { ...item, w1_kNm: val, ...(syncEnd ? { w2_kNm: val } : {}) };
                          });
                          return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                        }),
                      }));
                    }}
                    className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-600 dark:text-slate-300">w₂ (kN/m)</span>
                  <NumericField
                    step={2}
                    value={dl.w2_kNm ?? dl.w1_kNm}
                    onChange={(val) => {
                      commitModel((prev) => ({
                        ...prev,
                        members: prev.members.map((m) => {
                          if (m.id !== activeMember.id) return m;
                          const next = getMemberDistLoads(m).map((item) =>
                            item.id === dl.id ? { ...item, w2_kNm: val } : item
                          );
                          return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                        }),
                      }));
                    }}
                    className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-600 dark:text-slate-300">
                    {uiLang === 'fa' ? 'جهت' : 'Dir'}
                  </span>
                  <select
                    value={dl.dir || 'gravity'}
                    onChange={(e) => {
                      const dir = e.target.value as LoadDirection;
                      commitModel((prev) => ({
                        ...prev,
                        members: prev.members.map((m) => {
                          if (m.id !== activeMember.id) return m;
                          const next = getMemberDistLoads(m).map((item) =>
                            item.id === dl.id ? { ...item, dir } : item
                          );
                          return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                        }),
                      }));
                    }}
                    className="w-full px-1.5 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                  >
                    <option value="gravity">{uiLang === 'fa' ? 'ثقلی ↓' : 'Grav'}</option>
                    <option value="global_x">{uiLang === 'fa' ? 'افقی →' : 'Horz'}</option>
                    <option value="local_n">{uiLang === 'fa' ? 'عمود ⊥' : 'Norm'}</option>
                  </select>
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-600 dark:text-slate-300">
                    {uiLang === 'fa' ? 'از (a/L)' : 'Start'}
                  </span>
                  <NumericField
                    step={0.05}
                    min={0}
                    max={0.95}
                    value={dl.startRatio ?? 0}
                    onChange={(val) => {
                      const sr = Math.min(0.95, Math.max(0, val));
                      commitModel((prev) => ({
                        ...prev,
                        members: prev.members.map((m) => {
                          if (m.id !== activeMember.id) return m;
                          const next = getMemberDistLoads(m).map((item) =>
                            item.id === dl.id
                              ? { ...item, startRatio: sr, endRatio: Math.max(sr + 0.05, item.endRatio ?? 1) }
                              : item
                          );
                          return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                        }),
                      }));
                    }}
                    className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
                <label className="space-y-0.5 col-span-2">
                  <span className="text-[10px] text-slate-600 dark:text-slate-300">
                    {uiLang === 'fa' ? 'تا (b/L)' : 'End'}
                  </span>
                  <NumericField
                    step={0.05}
                    min={0.05}
                    max={1}
                    value={dl.endRatio ?? 1}
                    onChange={(val) => {
                      const er = Math.min(1, Math.max((dl.startRatio ?? 0) + 0.05, val));
                      commitModel((prev) => ({
                        ...prev,
                        members: prev.members.map((m) => {
                          if (m.id !== activeMember.id) return m;
                          const next = getMemberDistLoads(m).map((item) =>
                            item.id === dl.id ? { ...item, endRatio: er } : item
                          );
                          return syncMemberLegacyLoadFields({ ...m, distLoads: next });
                        }),
                      }));
                    }}
                    className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                  />
                </label>
              </div>
            </div>
          );
        })}

        {/* Point Loads List */}
        {activePts.map((pl, idx) => (
          <div
            key={pl.id}
            className="rounded-lg border border-rose-200/80 dark:border-rose-800/50 bg-rose-50/40 dark:bg-rose-950/20 p-2 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300">
                {uiLang === 'fa' ? `بار متمرکز P#${idx + 1}` : `Point Load P#${idx + 1}`}
              </span>
              <button
                type="button"
                onClick={() => removeMemberLoadItem(activeMember.id, 'p', pl.id)}
                className="p-1 rounded text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
                aria-label="Remove point load"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <label className="space-y-0.5">
                <span className="text-[10px] text-slate-600 dark:text-slate-300">P (kN)</span>
                <NumericField
                  step={5}
                  value={pl.p_kN}
                  onChange={(val) => {
                    commitModel((prev) => ({
                      ...prev,
                      members: prev.members.map((m) => {
                        if (m.id !== activeMember.id) return m;
                        const next = getMemberPointLoads(m).map((item) =>
                          item.id === pl.id ? { ...item, p_kN: val } : item
                        );
                        return syncMemberLegacyLoadFields({ ...m, pointLoads: next });
                      }),
                    }));
                  }}
                  className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] text-slate-600 dark:text-slate-300">a/L</span>
                <NumericField
                  step={0.05}
                  min={0.05}
                  max={0.95}
                  value={pl.ratio}
                  onChange={(val) => {
                    const r = Math.min(0.95, Math.max(0.05, val));
                    commitModel((prev) => ({
                      ...prev,
                      members: prev.members.map((m) => {
                        if (m.id !== activeMember.id) return m;
                        const next = getMemberPointLoads(m).map((item) =>
                          item.id === pl.id ? { ...item, ratio: r } : item
                        );
                        return syncMemberLegacyLoadFields({ ...m, pointLoads: next });
                      }),
                    }));
                  }}
                  className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] text-slate-600 dark:text-slate-300">
                  {uiLang === 'fa' ? 'جهت' : 'Dir'}
                </span>
                <select
                  value={pl.dir || 'gravity'}
                  onChange={(e) => {
                    const dir = e.target.value as LoadDirection;
                    commitModel((prev) => ({
                      ...prev,
                      members: prev.members.map((m) => {
                        if (m.id !== activeMember.id) return m;
                        const next = getMemberPointLoads(m).map((item) =>
                          item.id === pl.id ? { ...item, dir } : item
                        );
                        return syncMemberLegacyLoadFields({ ...m, pointLoads: next });
                      }),
                    }));
                  }}
                  className="w-full px-1.5 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700"
                >
                  <option value="gravity">{uiLang === 'fa' ? 'ثقلی ↓' : 'Grav'}</option>
                  <option value="global_x">{uiLang === 'fa' ? 'افقی →' : 'Horz'}</option>
                  <option value="local_n">{uiLang === 'fa' ? 'عمود ⊥' : 'Norm'}</option>
                </select>
              </label>
            </div>
          </div>
        ))}

        {/* Moment Loads List */}
        {activeMoms.map((ml, idx) => (
          <div
            key={ml.id}
            className="rounded-lg border border-violet-200/80 dark:border-violet-800/50 bg-violet-50/40 dark:bg-violet-950/20 p-2 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-violet-700 dark:text-violet-300">
                {uiLang === 'fa' ? `ممان متمرکز M₀#${idx + 1}` : `Moment M₀#${idx + 1}`}
              </span>
              <button
                type="button"
                onClick={() => removeMemberLoadItem(activeMember.id, 'm0', ml.id)}
                className="p-1 rounded text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-950/40 cursor-pointer"
                aria-label="Remove moment load"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <label className="space-y-0.5">
                <span className="text-[10px] text-slate-600 dark:text-slate-300">M₀ (kN·m)</span>
                <NumericField
                  step={5}
                  value={ml.m0_kNm}
                  onChange={(val) => {
                    commitModel((prev) => ({
                      ...prev,
                      members: prev.members.map((m) => {
                        if (m.id !== activeMember.id) return m;
                        const next = getMemberMomentLoads(m).map((item) =>
                          item.id === ml.id ? { ...item, m0_kNm: val } : item
                        );
                        return syncMemberLegacyLoadFields({ ...m, momentLoads: next });
                      }),
                    }));
                  }}
                  className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] text-slate-600 dark:text-slate-300">a/L</span>
                <NumericField
                  step={0.05}
                  min={0.05}
                  max={0.95}
                  value={ml.ratio}
                  onChange={(val) => {
                    const r = Math.min(0.95, Math.max(0.05, val));
                    commitModel((prev) => ({
                      ...prev,
                      members: prev.members.map((m) => {
                        if (m.id !== activeMember.id) return m;
                        const next = getMemberMomentLoads(m).map((item) =>
                          item.id === ml.id ? { ...item, ratio: r } : item
                        );
                        return syncMemberLegacyLoadFields({ ...m, momentLoads: next });
                      }),
                    }));
                  }}
                  className="w-full px-2 py-1 text-xs rounded bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-700 font-mono-tabular"
                />
              </label>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
