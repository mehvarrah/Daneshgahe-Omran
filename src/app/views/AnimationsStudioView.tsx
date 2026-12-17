import React from 'react';
import { motion } from 'motion/react';
import type { LangMode } from '../../contracts/app';
import type { AnimationSceneId, CalculatorId } from '../../contracts/calculator_modes';
import { prefetchOnce } from '../../lib/route_prefetch';
import { UniversityGlassButton, UniversityGlassTabs } from '../../components/university-glass';
import {
  SteelConnections3DLab,
  StructuralAnimationStudio,
  importSteelConnections3DLab,
} from '../lazy_views';
import { formatBilingual } from '../chapter_display';

export interface AnimationsStudioViewProps {
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  theme: 'light' | 'dark';
  studio3DMode: 'fem' | 'steel_connections';
  animInitialScene: AnimationSceneId;
  onChangeMode: (mode: 'fem' | 'steel_connections') => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId: string | null) => void;
  onOpenCalculator: (calcId: CalculatorId) => void;
}

export const AnimationsStudioView: React.FC<AnimationsStudioViewProps> = ({
  langMode,
  uiLang,
  theme,
  studio3DMode,
  animInitialScene,
  onChangeMode,
  onOpenHome,
  onOpenFaculties,
  onOpenCalculator,
}) => {
  const t = (fa: string, en: string) => formatBilingual(langMode, fa, en);

  return (
    <motion.div
      key="animations"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      className="space-y-4"
    >
      <div className="uni-panel px-3.5 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 min-w-0 max-w-full">
          <div className="text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenHome}
              className="hover:text-[#173B59] dark:hover:text-white cursor-pointer"
            >
              {uiLang === 'fa' ? 'خانه' : 'Home'}
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#1A242D] dark:text-white font-semibold">
              {t('استودیو سه‌بعدی دانشگاه', 'University 3D Studio')}
            </span>
          </div>

          <div className="overflow-x-auto no-scrollbar max-w-full rounded-full">
            <UniversityGlassTabs<'fem' | 'steel_connections'>
              aria-label={t('انتخاب آزمایشگاه سه‌بعدی', 'Select 3D studio workstation')}
              size="sm"
              cssOnly
              value={studio3DMode}
              onValueChange={onChangeMode}
              options={[
                {
                  value: 'fem',
                  label: t('انیمیشن‌های FEM و شکست', 'FEM & Fracture 3D'),
                },
                {
                  value: 'steel_connections',
                  label: t('اتصالات فولادی سه‌بعدی (۱۹ مدل)', '3D Steel Connections (19 AISC)'),
                  onPrefetch: () =>
                    prefetchOnce('view:steel_connections_3d', importSteelConnections3DLab),
                },
              ]}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {studio3DMode === 'steel_connections' ? (
            <UniversityGlassButton
              size="sm"
              material="tinted"
              cssOnly
              onClick={() => onOpenFaculties('fac06')}
              className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
            >
              {t('دانشکده سازه‌های فولادی (CE-600)', 'Steel Structures Faculty')}
            </UniversityGlassButton>
          ) : (
            <UniversityGlassButton
              size="sm"
              material="tinted"
              cssOnly
              onClick={() => onOpenCalculator('frame_2d')}
              className="bg-[#007AFF] hover:bg-[#0066D6] text-white dark:bg-[#0A84FF] dark:hover:bg-[#3291FF] dark:text-white font-bold"
            >
              {t('تحلیلگر قاب دوبعدی (FEM)', '2D Frame FEA Analyzer')}
            </UniversityGlassButton>
          )}
        </div>
      </div>

      {studio3DMode === 'steel_connections' ? (
        <SteelConnections3DLab langMode={langMode} />
      ) : (
        <StructuralAnimationStudio
          langMode={langMode}
          initialScene={animInitialScene}
          theme={theme}
        />
      )}
    </motion.div>
  );
};
