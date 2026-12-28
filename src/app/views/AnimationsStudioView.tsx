import React from 'react';
import type { LangMode } from '../../contracts/app';
import type { AnimationSceneId, CalculatorId } from '../../contracts/calculator_modes';
import { prefetchOnce } from '../../lib/routing/route_prefetch';
import { UniversityGlassButton } from '../../components/university-glass';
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

  const tabOptions: ReadonlyArray<{
    value: 'fem' | 'steel_connections';
    label: string;
    onPrefetch?: () => void;
  }> = [
    {
      value: 'fem',
      label: t('انیمیشن‌های FEM و شکست', 'FEM & Fracture 3D'),
    },
    {
      value: 'steel_connections',
      label: t('اتصالات فولادی (۱۹ مدل)', '3D Steel Connections (19)'),
      onPrefetch: () =>
        prefetchOnce('view:steel_connections_3d', importSteelConnections3DLab),
    },
  ];

  return (
    <div key="animations" className="uni-view-enter space-y-4">
      <div className="uni-panel px-3.5 sm:px-5 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0 space-y-0.5">
            <nav
              aria-label={uiLang === 'fa' ? 'مسیر صفحه' : 'Breadcrumb'}
              className="text-xs text-[#647783] dark:text-[#94A8B6] flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={onOpenHome}
                className="min-h-11 px-2 -ms-2 inline-flex items-center rounded-lg hover:text-[#173B59] dark:hover:text-white cursor-pointer transition-colors"
              >
                {uiLang === 'fa' ? 'خانه' : 'Home'}
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-[#1A242D] dark:text-white font-semibold">
                {t('استودیو سه‌بعدی دانشگاه', 'University 3D Studio')}
              </span>
            </nav>
            <h1 className="uni-h1 text-lg sm:text-xl font-extrabold text-[#0F273B] dark:text-white">
              {t('استودیو سه‌بعدی و انیمیشن‌های مهندسی', 'University 3D & Animation Studio')}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {studio3DMode === 'steel_connections' ? (
              <UniversityGlassButton
                size="md"
                material="tinted"
                cssOnly
                onClick={() => onOpenFaculties('fac06')}
                className="min-h-[44px] bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold"
              >
                {t('دانشکده سازه‌های فولادی (CE-600)', 'Steel Structures Faculty')}
              </UniversityGlassButton>
            ) : (
              <UniversityGlassButton
                size="md"
                material="tinted"
                cssOnly
                onClick={() => onOpenCalculator('frame_2d')}
                className="min-h-[44px] bg-[#0066D6] hover:bg-[#0055B3] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold"
              >
                {t('تحلیلگر قاب دوبعدی (FEM)', '2D Frame FEA Analyzer')}
              </UniversityGlassButton>
            )}
          </div>
        </div>

        <div
          role="tablist"
          aria-label={t('انتخاب آزمایشگاه سه‌بعدی', 'Select 3D studio workstation')}
          className="grid grid-cols-2 sm:inline-flex gap-1.5 p-1 rounded-2xl bg-[#E8F0F8]/80 dark:bg-white/[0.06] border border-[#173B59]/12 dark:border-white/12 w-full sm:w-auto"
        >
          {tabOptions.map((opt) => {
            const active = studio3DMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`studio3d-tab-${opt.value}`}
                onClick={() => onChangeMode(opt.value)}
                onMouseEnter={opt.onPrefetch}
                onFocus={opt.onPrefetch}
                className={`min-h-[44px] px-3 sm:px-4 py-2 rounded-xl text-xs font-bold leading-snug text-center whitespace-normal transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0066D6] text-white dark:bg-[#0062CC] dark:text-white shadow-xs'
                    : 'text-[#173B59] dark:text-[#CFE1EF] hover:bg-white/75 dark:hover:bg-white/10'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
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
    </div>
  );
};
