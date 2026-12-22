import type { LangMode } from './ChapterSandbox';
import { FrameNavigation } from './FrameWorkspace';
import { FrameContext } from './frame2d/FrameContext';
import { useWorkspace } from './frame2d/useWorkspace';
import { useFrameEvents } from './frame2d/interaction/useFrameEvents';
import { createCanvasHandlers } from './frame2d/interaction/createCanvasHandlers';
import { createElementHandlers } from './frame2d/interaction/createElementHandlers';
import { FrameStage } from './frame2d/FrameStage';
import { FrameDialogs } from './frame2d/FrameDialogs';
import { EditPanel } from './frame2d/editor/EditPanel';
import { ResultsPanel } from './frame2d/results/ResultsPanel';
import { ProjectPanel } from './frame2d/ProjectPanel';
import { ModelPicker } from './frame2d/ModelPicker';

interface Frame2DAnalyzerProps {
  langMode: LangMode;
  compact?: boolean;
  initialModel?: import('../lib/structural/frame2d_engine').FrameModel;
}

export function Frame2DAnalyzer({ langMode, compact = false, initialModel }: Frame2DAnalyzerProps) {
  const workspace = useWorkspace(langMode, initialModel);
  useFrameEvents(workspace);
  const { workspaceRef, fa, page, switchPage, expanded, toggleFullscreen, narrow, savedDraft } = workspace;
  const panelOpen = page === 'edit' || page === 'results';
  const singleColumn = narrow || (compact && !expanded);
  return (
    <FrameContext.Provider
      value={{ ...workspace, ...createCanvasHandlers(workspace), ...createElementHandlers(workspace) }}
    >
      <div
        ref={workspaceRef}
        data-frame-workspace=""
        data-expanded={expanded}
        data-page={page}
        data-compact={singleColumn}
      >
        <div className="frame-heading">
          <FrameNavigation
            fa={fa}
            page={page}
            select={switchPage}
            expanded={expanded}
            hasDraft={!!savedDraft}
            toggle={toggleFullscreen}
          />
          {!singleColumn && page !== 'project' && <ModelPicker />}
        </div>
        {page === 'project' && <ProjectPanel />}
        <div className="frame-layout" data-split={panelOpen && !singleColumn}>
          {/* Keep one SVG mounted for gestures, camera state and SVG export on every page. */}
          <FrameStage hidden={page === 'project' || (singleColumn && panelOpen)} />
          {panelOpen && (
            <section key={page} className="frame-inspector uni-panel space-y-3">
              {page === 'edit' ? <EditPanel /> : <ResultsPanel />}
            </section>
          )}
        </div>
        <FrameDialogs />
      </div>
    </FrameContext.Provider>
  );
}
