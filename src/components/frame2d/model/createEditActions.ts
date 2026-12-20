import type { AnalysisMode, FrameMember, FrameNode } from '../../../lib/structural/frame2d_engine';
import {
  clearAllModelLoads,
  scaleAllModelLoads,
  splitMemberAtRatio,
  toggleSelfWeightOnModel,
} from '../../../lib/structural/frame2d_utils';
import type { FrameState } from '../useFrameState';
import type { GeometryActions } from './createGeometryActions';
import type { LoadActions } from './createLoadActions';

export function createEditActions(state: FrameState & GeometryActions & LoadActions) {
  const {
    page,
    commitModel,
    nextNodeLabel,
    nextUid,
    selfWeightActive,
    setSelectedLoad,
    setSelectedMemberId,
    setSelectedNodeId,
    setShowLoads,
    showToast,
    uiLang,
  } = state;
  const handleToggleSelfWeight = () => {
    const nextEnable = !selfWeightActive;
    commitModel((prev) => toggleSelfWeightOnModel(prev, nextEnable));
    setShowLoads(true);
    showToast(
      nextEnable
        ? uiLang === 'fa'
          ? 'وزن خود سازه (γ·A) به تمام اعضا اضافه شد.'
          : 'Member self-weight (γ·A) added to all members.'
        : uiLang === 'fa'
          ? 'وزن خود سازه از اعضا حذف شد.'
          : 'Member self-weight removed.',
      'info'
    );
  };

  const handleSplitMember = (memberId: string, ratio = 0.5) => {
    let createdNode = '';
    let createdFirstMember = '';
    commitModel((prev) => {
      const nId = nextUid('N');
      const nLabel = nextNodeLabel(prev.nodes);
      const mId1 = nextUid('M');
      const mId2 = nextUid('M');
      const res = splitMemberAtRatio(prev, memberId, ratio, nId, nLabel, mId1, mId2);
      if (!res) return prev;
      createdNode = res.createdNodeId;
      createdFirstMember = res.createdMemberIds[0];
      return res.nextModel;
    });
    if (createdNode) {
      setSelectedNodeId(page === 'edit' ? '' : createdNode);
      setSelectedMemberId(page === 'edit' ? createdFirstMember : '');
      setSelectedLoad(null);
      showToast(
        uiLang === 'fa'
          ? 'عضو با حفظ بارها و مشخصات مقطع به دو بخش تقسیم شد.'
          : 'Member split into two segments with loads preserved.',
        'ok'
      );
    }
  };

  const handleApplySectionToAll = (srcMember: FrameMember) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => ({
        ...m,
        sectionName: srcMember.sectionName,
        A_cm2: srcMember.A_cm2,
        I_cm4: srcMember.I_cm4,
        h_mm: srcMember.h_mm,
        E_GPa: srcMember.E_GPa,
        fy_MPa: srcMember.fy_MPa,
        materialClass: srcMember.materialClass,
      })),
    }));
    showToast(
      uiLang === 'fa' ? 'مشخصات مقطع و مصالح به تمام اعضا اعمال شد.' : 'Section & material applied to all members.',
      'info'
    );
  };

  const handleScaleAllLoads = (factor: number) => {
    commitModel((prev) => scaleAllModelLoads(prev, factor));
    showToast(
      uiLang === 'fa' ? `همه بارهای سازه در ضریب ${factor}× ضرب شدند.` : `Scaled all applied loads by ${factor}×.`,
      'info'
    );
  };

  const handleClearAllLoads = () => {
    setSelectedLoad(null);
    commitModel((prev) => clearAllModelLoads(prev));
    showToast(
      uiLang === 'fa' ? 'تمام بارهای گره‌ای و عضوی پاک شدند.' : 'Cleared all nodal and member loads.',
      'info'
    );
  };

  const handleToggleAnalysisMode = (mode: AnalysisMode) => {
    commitModel((prev) => ({ ...prev, analysisMode: mode }));
  };

  const updateNode = (id: string, patch: Partial<FrameNode>) => {
    commitModel((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
    }));
  };

  const updateMember = (id: string, patch: Partial<FrameMember>) => {
    commitModel((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteNode = (id: string) => {
    let fallbackNodeId = '';
    commitModel((prev) => {
      const remNodes = prev.nodes.filter((n) => n.id !== id);
      const remMembers = prev.members.filter((m) => m.startId !== id && m.endId !== id);
      fallbackNodeId = remNodes[0]?.id || '';
      return { ...prev, nodes: remNodes, members: remMembers };
    });
    setSelectedNodeId(page === 'edit' ? fallbackNodeId : '');
    setSelectedLoad(null);
    setSelectedMemberId('');
  };

  const deleteMember = (id: string) => {
    let fallbackMemberId = '';
    commitModel((prev) => {
      const rem = prev.members.filter((m) => m.id !== id);
      fallbackMemberId = rem[0]?.id || '';
      return { ...prev, members: rem };
    });
    setSelectedMemberId(page === 'edit' ? fallbackMemberId : '');
    setSelectedLoad((prev) => (prev?.memberId === id ? null : prev));
  };

  return {
    handleToggleSelfWeight,
    handleSplitMember,
    handleApplySectionToAll,
    handleScaleAllLoads,
    handleClearAllLoads,
    handleToggleAnalysisMode,
    updateNode,
    updateMember,
    deleteNode,
    deleteMember,
  };
}
export type EditActions = ReturnType<typeof createEditActions>;
