import { useCallback, useState } from 'react';
import type { FrameModel } from '../../lib/structural/frame2d_engine';
import type { CanvasTool } from './types';

export interface ActiveCloudProjectRef {
  readonly id: string;
  readonly title: string;
  readonly version: number;
}

export interface FrameCloudProjectsController {
  readonly activeCloudProject: ActiveCloudProjectRef | null;
  readonly loadingInitial: boolean;
  readonly busyAction: 'save' | 'load' | 'delete' | null;
  readonly saveToCloud: () => Promise<void>;
}

interface UseFrameCloudProjectsArgs {
  model: FrameModel;
  uiLang: 'fa' | 'en';
  resetToModel: (target: FrameModel, nextPresetId: string, initialTool?: CanvasTool) => void;
  showToast: (msg: string) => void;
  initialCloudProjectId?: string | null;
}

export function useFrameCloudProjects({
  uiLang,
  showToast,
}: UseFrameCloudProjectsArgs): FrameCloudProjectsController {
  const [activeCloudProject] = useState<ActiveCloudProjectRef | null>(null);
  const [loadingInitial] = useState(false);
  const [busyAction] = useState<'save' | 'load' | 'delete' | null>(null);

  const saveToCloud = useCallback(async () => {
    showToast(
      uiLang === 'fa'
        ? 'ذخیرهٔ ابری پروژه‌ها پس از تکمیل همگام‌سازی بک‌اند فعال می‌شود؛ فعلاً از خروجی JSON محلی استفاده کنید.'
        : 'Cloud project sync is unavailable until the backend project module is synced; use local JSON export for now.'
    );
  }, [showToast, uiLang]);

  return {
    activeCloudProject,
    loadingInitial,
    busyAction,
    saveToCloud,
  };
}
