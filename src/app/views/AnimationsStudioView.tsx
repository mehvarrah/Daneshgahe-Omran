import React from 'react';
import type { LangMode } from '../../contracts/app';
import type { AnimationSceneId, CalculatorId } from '../../contracts/calculator_modes';
import { prefetchOnce } from '../../lib/routing/route_prefetch';
import { Box, ArrowUpRight, ArrowUpLeft, Layers, Blocks, Boxes } from 'lucide-react';
import { lazyWithRetry } from '../../platform/loading/lazy_import';
import './studio-header.css';
import { SteelConnections3DLab, StructuralAnimationStudio, importSteelConnections3DLab } from '../lazy_views';

const Workshops = lazyWithRetry(() => import('./StudioWorkshops'));
export type StudioMode = 'fem' | 'steel_connections' | 'workshops';

export interface AnimationsStudioViewProps {
  langMode: LangMode;
  uiLang: 'fa' | 'en';
  theme: 'light' | 'dark';
  studio3DMode: StudioMode;
  animInitialScene: AnimationSceneId;
  onChangeMode: (mode: StudioMode) => void;
  onOpenHome: () => void;
  onOpenFaculties: (facId: string | null, lessonId?: string) => void;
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
  const fa = uiLang === 'fa';
  const steel = studio3DMode === 'steel_connections';
  const LinkArrow = fa ? ArrowUpLeft : ArrowUpRight;
  const tabs = [
    { id: 'fem', icon: Layers, title: fa ? 'سازه و FEM' : 'FEM' },
    { id: 'steel_connections', icon: Blocks, title: fa ? 'اتصالات' : 'Joints' },
    { id: 'workshops', icon: Boxes, title: fa ? 'کارگاه‌ها' : 'Labs' },
  ] as const;
  const prefetchSteel = () => prefetchOnce('view:steel_connections_3d', importSteelConnections3DLab);
  return (
    <div key="animations" className="uni-view-enter studio-page">
      <header className="studio-heading">
        <div>
          <button
            type="button"
            className="studio-emblem"
            onClick={onOpenHome}
            aria-label={fa ? 'خانه' : 'Home'}
          >
            <Box size={23} />
          </button>
          <h1 className="uni-h1">{fa ? 'استودیوی سه‌بعدی' : '3D Studio'}</h1>
          <button
            type="button"
            className="studio-link"
            onClick={() => (steel ? onOpenFaculties('fac06') : onOpenCalculator('frame_2d'))}
          >
            {steel ? (fa ? 'دانشکدهٔ فولاد' : 'Steel faculty') : fa ? 'قاب دوبعدی' : '2D Frame'}
            <LinkArrow size={16} aria-hidden="true" />
          </button>
        </div>
        <div
          className="studio-workstations"
          role="tablist"
          aria-label={fa ? 'انتخاب آزمایشگاه' : 'Select studio'}
        >
          {tabs.map(({ id, title, icon: Icon }, index) => (
            <button
              type="button"
              key={id}
              role="tab"
              className="whitespace-normal"
              id={`studio-tab-${id}`}
              aria-label={id === 'steel_connections' ? (fa ? 'اتصالات فولادی' : 'Steel joints') : undefined}
              aria-controls={`studio-panel-${id}`}
              aria-selected={studio3DMode === id}
              tabIndex={studio3DMode === id ? 0 : -1}
              onKeyDown={(e) => {
                if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
                e.preventDefault();
                const next = (e.key === 'ArrowLeft') === fa ? 1 : -1;
                const target =
                  tabs[
                    e.key === 'Home'
                      ? 0
                      : e.key === 'End'
                        ? tabs.length - 1
                        : (index + next + tabs.length) % tabs.length
                  ].id;
                document.getElementById(`studio-tab-${target}`)?.focus();
                onChangeMode(target);
              }}
              data-testid={`studio3d-tab-${id}`}
              onClick={() => onChangeMode(id)}
              onMouseEnter={id === 'steel_connections' ? prefetchSteel : undefined}
              onFocus={id === 'steel_connections' ? prefetchSteel : undefined}
            >
              <Icon size={17} aria-hidden="true" />
              {title}
            </button>
          ))}
        </div>
      </header>

      <React.Suspense fallback={<div role="status">{fa ? 'در حال آماده‌سازی مدل…' : 'Loading model…'}</div>}>
        <div
          role="tabpanel"
          id="studio-panel-steel_connections"
          aria-labelledby="studio-tab-steel_connections"
          hidden={!steel}
        >
          {steel && <SteelConnections3DLab langMode={langMode} />}
        </div>
        <div
          role="tabpanel"
          id="studio-panel-fem"
          aria-labelledby="studio-tab-fem"
          hidden={studio3DMode !== 'fem'}
        >
          {studio3DMode === 'fem' && (
            <StructuralAnimationStudio langMode={langMode} initialScene={animInitialScene} theme={theme} />
          )}
        </div>
        <div
          role="tabpanel"
          id="studio-panel-workshops"
          aria-labelledby="studio-tab-workshops"
          hidden={studio3DMode !== 'workshops'}
        >
          {studio3DMode === 'workshops' && (
            <Workshops lang={langMode} theme={theme} onSoilLesson={(id) => onOpenFaculties('fac03', id)}
              onAsphaltLesson={(id) => onOpenFaculties('fac04', id)} />
          )}
        </div>
      </React.Suspense>
    </div>
  );
};
