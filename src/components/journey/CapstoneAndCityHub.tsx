import React, { useRef, useState } from 'react';
import { Building2, Compass, Gamepad2, Home, NotebookPen, Wrench } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { MasteryNotebookStore } from '../../lib/journey/mastery_engine';
import type { CityStore } from '../../lib/journey/capstone_city_engine';
import type { Progress } from '../../lib/journey/progress';
import { PedestrianBridgeCapstone } from './PedestrianBridgeCapstone';
import { PersonalIsometricCity } from './PersonalIsometricCity';
import type { JourneyPage } from './JourneyNavigation';
import './bridge-city.css';

export interface CapstoneAndCityHubProps {
  p: Progress;
  langMode: LangMode;
  masteryStore: MasteryNotebookStore;
  cityStore: CityStore;
  onUpdateCityStore: (store: CityStore) => void;
  onOpenInteractiveLab: (exerciseId: string) => void;
  onStartMission: (missionId: string) => void;
  onOpenInFrame2D?: (model: import('../../lib/structural/frame2d_engine').FrameModel) => void;
  onNavigate?: (page: JourneyPage) => void;
}

export function CapstoneAndCityHub({
  p,
  langMode,
  masteryStore,
  cityStore,
  onUpdateCityStore,
  onOpenInteractiveLab,
  onStartMission,
  onOpenInFrame2D,
  onNavigate,
}: CapstoneAndCityHubProps) {
  const fa = langMode !== 'en';
  const t = (a: string, b: string) => (fa ? a : b);
  const [subView, setSubView] = useState<'capstone' | 'city'>(() =>
    typeof window !== 'undefined' && window.history.state?.cityView === 'city' ? 'city' : 'capstone'
  );
  const hubRef = useRef<HTMLDivElement>(null);

  const switchSubView = (next: 'capstone' | 'city') => {
    setSubView(next);
    if (typeof window !== 'undefined') {
      window.history.replaceState({ ...window.history.state, cityView: next }, '');
      window.requestAnimationFrame(() => {
        hubRef.current?.querySelector<HTMLButtonElement>('[role=tab][aria-selected=true]')?.focus({ preventScroll: true });
        hubRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  };

  return (
    <div ref={hubRef} className="trip-m6-hub" data-testid="capstone-city-hub">
      <div className="trip-m6-switcher" role="tablist" aria-label={t('پل و شهر من', 'Bridge and city')}
        onKeyDown={e => {
          if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
          e.preventDefault();
          switchSubView(e.key === 'Home' ? 'capstone' : e.key === 'End' ? 'city' : subView === 'city' ? 'capstone' : 'city');
        }}>
        {(['capstone', 'city'] as const).map(view => {
          const bridge = view === 'capstone';
          const Icon = bridge ? Wrench : Building2;
          return (
            <button type="button" key={view} id={`m6-tab-${view}`} role="tab" aria-selected={view === subView}
              aria-controls={`m6-panel-${view}`} tabIndex={view === subView ? 0 : -1}
              data-testid={`capstone-subtab-${bridge ? 'bridge' : 'city'}`}
              onClick={() => switchSubView(view)}>
              <Icon size={19} aria-hidden="true" />
              {bridge ? t('طراحی پل', 'Design') : t('شهر من', 'My city')}
            </button>
          );
        })}
      </div>
      {/* Retain the unsaved design when inspecting the city. */}
      <div role="tabpanel" id="m6-panel-capstone" aria-labelledby="m6-tab-capstone" hidden={subView !== 'capstone'}>
        <PedestrianBridgeCapstone
          langMode={langMode}
          cityStore={cityStore}
          onUpdateCityStore={onUpdateCityStore}
          onGoToCity={() => switchSubView('city')}
          onOpenInFrame2D={onOpenInFrame2D}
        />
      </div>
      <div role="tabpanel" id="m6-panel-city" aria-labelledby="m6-tab-city" hidden={subView !== 'city'}>
        {subView === 'city' && <PersonalIsometricCity
          p={p}
          langMode={langMode}
          masteryStore={masteryStore}
          cityStore={cityStore}
          onUpdateCityStore={onUpdateCityStore}
          onOpenCapstone={() => switchSubView('capstone')}
          onOpenInteractiveLab={onOpenInteractiveLab}
          onStartMission={onStartMission}
          onOpenInFrame2D={onOpenInFrame2D}
        />}
      </div>

      {onNavigate && (
        <nav
          className="trip-m6-links"
          data-testid="capstone-journey-links"
          aria-label={t('ادامه در مسیر یادگیری', 'Continue in Journey')}
        >
          {([
            ['today', Home, t('برنامهٔ امروز', 'Today')],
            ['roadmap', Compass, t('مسیر یادگیری', 'Roadmap')],
            ['mastery_mistakes', NotebookPen, t('تسلط و اشتباهات', 'Mastery & mistakes')],
            ['reverse_engineering', Gamepad2, t('مهندسی معکوس', 'Reverse hub')],
          ] as const).map(([page, Icon, title]) => (
            <button type="button" key={page} onClick={() => onNavigate(page)}>
              <Icon size={17} aria-hidden="true" />{title}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
