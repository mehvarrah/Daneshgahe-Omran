import { createContext, useContext } from 'react';
import type { Workspace } from './useWorkspace';
import type { CanvasHandlers } from './interaction/createCanvasHandlers';
import type { ElementHandlers } from './interaction/createElementHandlers';

type FrameSession = Workspace & CanvasHandlers & ElementHandlers;
export const FrameContext = createContext<FrameSession | null>(null);
export function useFrame() {
  const value = useContext(FrameContext);
  if (!value) throw new Error('Frame controls require a FrameContext provider');
  return value;
}
