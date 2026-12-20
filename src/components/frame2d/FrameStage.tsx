import { ChevronDown, ChevronLeft, ChevronRight, AlertTriangle, PencilLine } from 'lucide-react';
import type { CanvasTool } from './types';
import { TextbookMath } from '../TextbookMath';
import { useFrame } from './FrameContext';
import { FrameCanvas } from './canvas/FrameCanvas';
import { FrameViewportTools } from '../FrameWorkspace';
import { ToolStrip, ViewControls } from './controls/ToolStrip';
import { LoadShortcuts } from './controls/LoadShortcuts';
import { NodeShortcuts } from './controls/NodeShortcuts';
import { MemberShortcuts } from './controls/MemberShortcuts';

function SelectionBar() {
  const { activeMember, activeNode, selectedLoad, fa, switchPage } = useFrame();
  if (!activeNode && !activeMember && !selectedLoad) return null;
  const title = selectedLoad
    ? fa
      ? 'بار انتخابی'
      : 'Selected load'
    : activeNode
      ? (fa ? 'گره ' : 'Node ') + activeNode.label
      : (fa ? 'عضو ' : 'Member ') + activeMember?.label;
  return (
    <div className="frame-selection">
      <button type="button" onClick={() => switchPage('edit')}>
        <PencilLine size={17} />
        {fa ? 'ویرایش ' : 'Edit '}
        {title}
      </button>
      <details key={selectedLoad?.loadId || activeNode?.id || activeMember?.id}>
        <summary>
          {fa ? 'ابزارهای سریع' : 'Quick actions'}
          <ChevronDown size={16} />
        </summary>
        {selectedLoad ? <LoadShortcuts /> : activeNode ? <NodeShortcuts /> : <MemberShortcuts />}
      </details>
    </div>
  );
}

function toolHint(tool: CanvasTool, fa: boolean, pending: boolean) {
  switch (tool) {
    case 'select':
      return fa ? 'برای ویرایش، گره یا عضو را انتخاب کن.' : 'Select a node or member to edit.';
    case 'pan':
      return fa ? 'بوم را بکش تا جابه‌جا شود.' : 'Drag to pan.';
    case 'add_frame':
    case 'add_truss':
      if (pending) return fa ? 'نقطهٔ پایان را بزن.' : 'Tap the end point.';
      return fa ? 'دو سر عضو را بزن یا بین آن‌ها بکش.' : 'Tap both ends or drag between them.';
    case 'delete_item':
      return fa ? 'برای حذف روی جزء موردنظر بزن.' : 'Tap an item to erase it.';
    case 'add_node':
      return fa ? 'روی شبکه یا عضو بزن.' : 'Tap the grid or a member.';
    case 'hinge_release':
      return fa ? 'روی انتهای عضو بزن تا مفصل تغییر کند.' : 'Tap a member end to toggle its hinge.';
    case 'load_fx':
    case 'load_fy':
    case 'load_mz':
      return fa ? 'گره موردنظر را بزن.' : 'Tap a node.';
    case 'load_w':
    case 'load_m0':
    case 'load_p':
      return fa ? 'محل موردنظر روی عضو را بزن.' : 'Tap the target on a member.';
    default:
      return fa ? 'محل تکیه‌گاه را روی سازه بزن.' : 'Tap the support location.';
  }
}

function AnalysisGuide({ fa }: { fa: boolean }) {
  return (
    <details className="frame-guide">
      <summary>{fa ? 'راهنمای ویرایش و تحلیل' : 'Editing and analysis guide'}</summary>
      <p>
        {fa
          ? 'روی یک گره یا عضو بزن و از «ویرایش» مشخصاتش را تغییر بده. برای دیدن اثر بار روی سازه، از فهرست «نمای سازه» یک نمودار انتخاب کن.'
          : 'Select a node or member and change its properties in Edit. Pick a diagram from Structure to see how the loads affect the model.'}
      </p>
      <TextbookMath expr={String.raw`\mathbf{K}_{ff}\,\mathbf{u}_{f}=\mathbf{F}_{f}^{\mathrm{eq}}`} size="sm" />
      <p>
        {fa
          ? 'در تحلیل خطی، جابه‌جایی‌های آزاد گره‌ها (u) از سختی سازه (K) و بارهای معادل گره‌ای (F) به دست می‌آیند. برای مقایسه، بار یک گره را دو برابر کن و تغییر جابه‌جایی را در «نتایج» ببین.'
          : 'In linear analysis, the stiffness matrix K and equivalent nodal loads F determine the free nodal displacements u. Try doubling a nodal load and compare the displacements in Results.'}
      </p>
    </details>
  );
}

export function FrameStage({ hidden }: { hidden: boolean }) {
  const {
    fa,
    expanded,
    handleUndo,
    handleRedo,
    canUndo,
    canRedo,
    handleZoomBy,
    handleFitView,
    zoomPct,
    solved,
    switchPage,
    page,
    model,
    tool,
    pendingStartNodeId,
    activeMember,
    activeNode,
  } = useFrame();
  return (
    <section hidden={hidden} data-frame-stage="" className="uni-panel">
      <div className="frame-ribbon">
        <ToolStrip />
        <ViewControls />
      </div>
      <FrameCanvas />
      <div className="frame-bottom">
        <FrameViewportTools
          fa={fa}
          undo={handleUndo}
          redo={handleRedo}
          canUndo={canUndo}
          canRedo={canRedo}
          zoom={handleZoomBy}
          fit={handleFitView}
          percentage={zoomPct}
        />
        {page === 'design' && model.members.length > 0 && (
          <button type="button" className="frame-status" onClick={() => switchPage('results')}>
            {!solved.ok && <AlertTriangle size={17} />}
            {solved.ok ? (fa ? 'بیشترین جابه‌جایی' : 'Max displacement') : fa ? 'بررسی مدل' : 'Check model'}
            {solved.ok && <bdi dir="ltr">{solved.maxDisp_mm.toFixed(2)} mm</bdi>}
            {fa ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          </button>
        )}
        {tool !== 'select' ? (
          <p className="frame-hint">{toolHint(tool, fa, !!pendingStartNodeId)}</p>
        ) : (
          page === 'design' && !expanded && !activeNode && !activeMember && <AnalysisGuide fa={fa} />
        )}
      </div>
      {page === 'design' && <SelectionBar />}
    </section>
  );
}
