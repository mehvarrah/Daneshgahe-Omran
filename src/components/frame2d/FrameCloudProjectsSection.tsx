import React from 'react';
import type { FrameCloudProjectsController } from './useFrameCloudProjects';

interface FrameCloudProjectsSectionProps {
  cloud: FrameCloudProjectsController;
  uiLang: 'fa' | 'en';
}

export const FrameCloudProjectsSection: React.FC<FrameCloudProjectsSectionProps> = ({
  cloud,
  uiLang,
}) => {
  if (!cloud.activeCloudProject) return null;
  return (
    <div className="rounded-xl border border-[#D5E3EE] dark:border-[#244766] px-3 py-2 text-xs flex items-center justify-between gap-2">
      <span className="font-semibold truncate">{cloud.activeCloudProject.title}</span>
      <button
        type="button"
        onClick={() => void cloud.saveToCloud()}
        disabled={cloud.busyAction !== null}
        className="px-2.5 py-1 rounded-lg bg-[#0066D6] text-white font-bold cursor-pointer disabled:opacity-50"
      >
        {uiLang === 'fa' ? 'ذخیرهٔ نسخه' : 'Save'}
      </button>
    </div>
  );
};
