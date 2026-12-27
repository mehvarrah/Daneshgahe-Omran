import { Cloud, CloudUpload } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { FrameNavigation } from './FrameWorkspace';
import { FrameContext } from '../frame2d/FrameContext';
import { useWorkspace } from '../frame2d/useWorkspace';
import { useFrameEvents } from '../frame2d/interaction/useFrameEvents';
import { createCanvasHandlers } from '../frame2d/interaction/createCanvasHandlers';
import { createElementHandlers } from '../frame2d/interaction/createElementHandlers';
import { FrameStage } from '../frame2d/FrameStage';
import { FrameDialogs } from '../frame2d/FrameDialogs';
import { EditPanel } from '../frame2d/editor/EditPanel';
import { ResultsPanel } from '../frame2d/results/ResultsPanel';
import { ProjectPanel } from '../frame2d/ProjectPanel';
import { ModelPicker } from '../frame2d/ModelPicker';
import { useFrameCloudProjects } from '../frame2d/useFrameCloudProjects';

interface Frame2DAnalyzerProps {
  langMode: LangMode;
  compact?: boolean;
  initialModel?: import('../../lib/structural/frame2d_engine').FrameModel;
  initialCloudProjectId?: string | null;
}

export function Frame2DAnalyzer({
  langMode,
  compact = false,
  initialModel,
  initialCloudProjectId,
}: Frame2DAnalyzerProps) {
  const workspace = useWorkspace(langMode, initialModel);
  useFrameEvents(workspace);
  const {
    workspaceRef,
    fa,
    uiLang,
    page,
    switchPage,
    expanded,
    toggleFullscreen,
    narrow,
    savedDraft,
    model,
    resetToModel,
    showToast,
  } = workspace;
  const cloud = useFrameCloudProjects({
    model,
    uiLang,
    resetToModel,
    showToast,
    initialCloudProjectId,
  });

  const panelOpen = page === 'edit' || page === 'results';
  const singleColumn = narrow || (compact && !expanded);
  const locale = fa ? 'fa-IR' : 'en-US';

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
        data-active-cloud-project-id={cloud.activeCloudProject?.id ?? ''}
        data-active-cloud-project-version={cloud.activeCloudProject?.version ?? ''}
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

        {(cloud.loadingInitial || (cloud.activeCloudProject && page !== 'project')) && (
          <div
            data-testid="frame2d-active-cloud-banner"
            className="mb-2 px-3.5 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-200"
          >
            {cloud.loadingInitial ? (
              <span>
                {fa
                  ? 'در حال بازگشایی مدل ذخیره‌شده از میز مطالعه...'
                  : 'Opening saved model from Study Desk...'}
              </span>
            ) : cloud.activeCloudProject ? (
              <>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                  <Cloud className="w-3.5 h-3.5 shrink-0 text-[#0066D6] dark:text-[#7CC4FF]" aria-hidden="true" />
                  <span className="font-bold truncate">{cloud.activeCloudProject.title}</span>
                  <span aria-hidden="true" className="opacity-50">·</span>
                  <span className="tabular-nums opacity-80">
                    {fa
                      ? `نسخه ${cloud.activeCloudProject.version.toLocaleString(locale)}`
                      : `v${cloud.activeCloudProject.version.toLocaleString(locale)}`}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid="frame2d-quick-cloud-save"
                    onClick={() => void cloud.saveToCloud()}
                    disabled={cloud.busyAction !== null}
                    className="min-h-[32px] px-2.5 rounded-lg bg-[#0066D6] hover:bg-[#0055B3] disabled:opacity-60 text-white font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CloudUpload className="w-3.5 h-3.5" />
                    <span>{fa ? 'ذخیرهٔ نسخهٔ جدید' : 'Save update'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchPage('project')}
                    className="min-h-[32px] px-2 rounded-lg text-[#173B59] dark:text-[#7CC4FF] hover:underline font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {fa ? 'مدیریت پروژه‌ها' : 'Projects'}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}

        {page === 'project' && <ProjectPanel cloud={cloud} />}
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
