import {
  type FrameMember,
  type FrameNode,
  type LoadDirection,
  type MemberDistLoad,
  type MemberMomentLoad,
  type MemberPointLoad,
  getMemberDistLoads,
  getMemberMomentLoads,
  getMemberPointLoads,
  syncMemberLegacyLoadFields,
} from '../../../lib/structural/frame2d_engine';
import type { FrameState } from '../useFrameState';
import type { GeometryActions } from './createGeometryActions';

export function createLoadActions(state: FrameState & GeometryActions) {
  const { commitModel, liveRef, nextUid, setSelectedLoad } = state;
  const resolveMemberLoadDir = (
    m: FrameMember,
    nodes: FrameNode[],
    dirPref: 'auto' | LoadDirection = 'auto'
  ): LoadDirection => {
    if (dirPref !== 'auto') return dirPref;
    const n1 = nodes.find((n) => n.id === m.startId);
    const n2 = nodes.find((n) => n.id === m.endId);
    if (!n1 || !n2) return 'gravity';
    const isNearlyVertical = Math.abs(n2.x - n1.x) < 0.25 * Math.abs(n2.y - n1.y);
    return isNearlyVertical ? 'global_x' : 'gravity';
  };

  const nextFreeLoadRatio = (existingRatios: number[]): number => {
    const candidates = [0.5, 0.33, 0.67, 0.25, 0.75, 0.2, 0.8, 0.4, 0.6];
    for (const c of candidates) {
      if (existingRatios.every((r) => Math.abs(r - c) > 0.08)) return c;
    }
    return 0.5;
  };

  const appendPointLoadToMember = (
    memberId: string,
    ratio: number,
    p_kN: number,
    dirPref: 'auto' | LoadDirection = liveRef.current.loadDirBrush
  ): string => {
    const loadId = nextUid('PL');
    const clampedR = Math.round(Math.min(0.95, Math.max(0.05, ratio)) * 100) / 100;
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const dir = resolveMemberLoadDir(m, prev.nodes, dirPref);
        const existing = getMemberPointLoads(m);
        const nextPts: MemberPointLoad[] = [...existing, { id: loadId, p_kN, ratio: clampedR, dir }];
        return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
      }),
    }));
    return loadId;
  };

  const removeNearestPointLoad = (memberId: string, ratio: number) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const existing = getMemberPointLoads(m);
        if (existing.length === 0) return m;
        let bestIdx = 0;
        let bestDist = Infinity;
        existing.forEach((p, idx) => {
          const d = Math.abs(p.ratio - ratio);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        const nextPts = existing.filter((_, idx) => idx !== bestIdx);
        return syncMemberLegacyLoadFields({ ...m, pointLoads: nextPts });
      }),
    }));
  };

  const appendMomentLoadToMember = (memberId: string, ratio: number, m0_kNm: number): string => {
    const loadId = nextUid('ML');
    const clampedR = Math.round(Math.min(0.95, Math.max(0.05, ratio)) * 100) / 100;
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const existing = getMemberMomentLoads(m);
        const nextMoms: MemberMomentLoad[] = [...existing, { id: loadId, m0_kNm, ratio: clampedR }];
        return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
      }),
    }));
    return loadId;
  };

  const removeNearestMomentLoad = (memberId: string, ratio: number) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const existing = getMemberMomentLoads(m);
        if (existing.length === 0) return m;
        let bestIdx = 0;
        let bestDist = Infinity;
        existing.forEach((mm, idx) => {
          const d = Math.abs(mm.ratio - ratio);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        const nextMoms = existing.filter((_, idx) => idx !== bestIdx);
        return syncMemberLegacyLoadFields({ ...m, momentLoads: nextMoms });
      }),
    }));
  };

  const applyDistLoadToMember = (
    memberId: string,
    w1_kNm: number,
    w2_kNm: number,
    startRatio: number,
    endRatio: number,
    dirPref: 'auto' | LoadDirection = liveRef.current.loadDirBrush,
    forceAppend = false
  ): string => {
    const sr = Math.max(0, Math.min(0.95, Math.min(startRatio, endRatio)));
    const er = Math.min(1, Math.max(sr + 0.05, Math.max(startRatio, endRatio)));
    let targetId = nextUid('DL');
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const dir = resolveMemberLoadDir(m, prev.nodes, dirPref);
        const existing = getMemberDistLoads(m);
        const matchIdx = forceAppend
          ? -1
          : existing.findIndex(
              (d) =>
                Math.abs((d.startRatio ?? 0) - sr) < 0.02 &&
                Math.abs((d.endRatio ?? 1) - er) < 0.02 &&
                (d.dir || 'gravity') === dir
            );
        let nextDists: MemberDistLoad[];
        if (matchIdx >= 0) {
          targetId = existing[matchIdx].id;
          nextDists = existing.map((d, idx) =>
            idx === matchIdx ? { ...d, w1_kNm, w2_kNm, startRatio: sr, endRatio: er, dir } : d
          );
        } else {
          nextDists = [...existing, { id: targetId, w1_kNm, w2_kNm, startRatio: sr, endRatio: er, dir }];
        }
        return syncMemberLegacyLoadFields({ ...m, distLoads: nextDists });
      }),
    }));
    return targetId;
  };

  const removeMemberLoadItem = (memberId: string, kind: 'p' | 'm0' | 'w', loadId: string) => {
    setSelectedLoad((prevSel) =>
      prevSel && prevSel.memberId === memberId && prevSel.kind === kind && prevSel.loadId === loadId
        ? null
        : prevSel
    );
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        if (kind === 'p') {
          return syncMemberLegacyLoadFields({
            ...m,
            pointLoads: getMemberPointLoads(m).filter((l) => l.id !== loadId),
          });
        }
        if (kind === 'm0') {
          return syncMemberLegacyLoadFields({
            ...m,
            momentLoads: getMemberMomentLoads(m).filter((l) => l.id !== loadId),
          });
        }
        return syncMemberLegacyLoadFields({
          ...m,
          distLoads: getMemberDistLoads(m).filter((l) => l.id !== loadId),
        });
      }),
    }));
  };

  const clearMemberDistLoads = (memberId: string) => {
    setSelectedLoad((prevSel) =>
      prevSel && prevSel.memberId === memberId && prevSel.kind === 'w' ? null : prevSel
    );
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? syncMemberLegacyLoadFields({ ...m, distLoads: [] }) : m
      ),
    }));
  };

  return {
    resolveMemberLoadDir,
    nextFreeLoadRatio,
    appendPointLoadToMember,
    removeNearestPointLoad,
    appendMomentLoadToMember,
    removeNearestMomentLoad,
    applyDistLoadToMember,
    removeMemberLoadItem,
    clearMemberDistLoads,
  };
}
export type LoadActions = ReturnType<typeof createLoadActions>;
