import type { LangMode } from '../views/ChapterSandbox';
import { useFrameState } from './useFrameState';
import { useViewport } from './useViewport';
import { createGeometryActions } from './model/createGeometryActions';
import { createLoadActions } from './model/createLoadActions';
import { createEditActions } from './model/createEditActions';
import { useAnalysis } from './useAnalysis';
import { createProjectActions } from './model/createProjectActions';
import { createToolActions } from './model/createToolActions';

export function useWorkspace(langMode: LangMode, initialModel?: import('../../lib/structural/frame2d_engine').FrameModel) {
  const state = useFrameState(langMode, initialModel);
  const viewport = useViewport(state);
  const geometry = createGeometryActions(state);
  const loads = createLoadActions({ ...state, ...geometry });
  const edit = createEditActions({ ...state, ...geometry, ...loads });
  const analysis = useAnalysis({ ...state, ...viewport });
  const projects = createProjectActions({ ...state, ...analysis });
  const tools = createToolActions(state);
  return { ...state, ...viewport, ...geometry, ...loads, ...edit, ...analysis, ...projects, ...tools };
}
export type Workspace = ReturnType<typeof useWorkspace>;
