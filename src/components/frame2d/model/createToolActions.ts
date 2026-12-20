import type { CanvasTool } from '../types';
import { drawTools, loadQuickModes, supportTools } from '../controls/tools';
import type { FrameState } from '../useFrameState';

export function createToolActions(state: FrameState) {
  const { setHoverInfo, setLayersOpen, setPendingStartNodeId, setShowLoads, setTool, tool } = state;
  const selectCadTool = (id: CanvasTool) => {
    setLayersOpen(false);
    setTool(id);
    setPendingStartNodeId(null);
    setHoverInfo(null);
    if (id.startsWith('load_')) setShowLoads(true);
  };
  const isMemberMenuActive = tool === 'add_frame' || tool === 'add_truss' || tool === 'hinge_release';
  const isDrawGroupActive = isMemberMenuActive || tool === 'add_node';
  const isSupportMenuActive =
    tool === 'sup_fixed' ||
    tool === 'sup_pin' ||
    tool === 'sup_roller_y' ||
    tool === 'sup_roller_x' ||
    tool === 'sup_spring' ||
    tool === 'sup_free';
  const isLoadMenuActive =
    tool === 'load_fy' ||
    tool === 'load_fx' ||
    tool === 'load_mz' ||
    tool === 'load_w' ||
    tool === 'load_p' ||
    tool === 'load_m0';

  const modes = isDrawGroupActive
    ? drawTools
    : isSupportMenuActive
      ? supportTools
      : isLoadMenuActive
        ? loadQuickModes
        : null;

  return { selectCadTool, isMemberMenuActive, isDrawGroupActive, isSupportMenuActive, isLoadMenuActive, modes };
}
export type ToolActions = ReturnType<typeof createToolActions>;
