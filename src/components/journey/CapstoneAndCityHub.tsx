import React, { useRef, useState } from 'react';
import { Building2, Compass, Gamepad2, Home, NotebookPen, Wrench } from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { MasteryNotebookStore } from '../../lib/journey/mastery_engine';
import type { CityStore } from '../../lib/journey/capstone_city_engine';
import type { Progress } from '../../lib/journey/progress';
import { PedestrianBridgeCapstone } from './PedestrianBridgeCapstone';
import { PersonalIsometricCity } from './PersonalIsometricCity';
import type { JourneyPage } from './JourneyNavigation';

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
  const [subView, setSubView] = useState<'capstone' | 'city'>('capstone');
  const hubRef = useRef<HTMLDivElement>(null);

  const switchSubView = (next: 'capstone' | 'city') => {
    setSubView(next);
    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        hubRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  };

  return (
    <div ref={hubRef} className="trip-m6-hub" data-testid="capstone-city-hub">
      <div
        className="trip-m6-switcher"
        role="tablist"
        aria-label={t('انتخاب بخش چالش پایانی یا شهر شخصی', 'Switch between Capstone Challenge and Personal City')}
      >
        <button
          type="button"
          role="tab"
          aria-selected={subView === 'capstone'}
          className={`trip-m6-switch-btn${subView === 'capstone' ? ' active' : ''}`}
          data-testid="capstone-subtab-bridge"
          onClick={() => switchSubView('capstone')}
        >
          <Wrench size={16} aria-hidden="true" />
          <span>{t('چالش پایانی: پل عابر ۱۲ متری (2D Frame)', 'Capstone: 12 m Pedestrian Bridge')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subView === 'city'}
          className={`trip-m6-switch-btn${subView === 'city' ? ' active' : ''}`}
          data-testid="capstone-subtab-city"
          onClick={() => switchSubView('city')}
        >
          <Building2 size={16} aria-hidden="true" />
          <span>
            {cityStore.savedBridge
              ? t('شهر شخصی من (پل ساخته شد ✓)', 'My Personal City (Bridge Built ✓)')
              : t('شهر شخصی ایزومتریک (۷ سازه)', 'Personal Isometric City (7 Landmarks)')}
          </span>
        </button>
      </div>

      {subView === 'capstone' ? (
        <PedestrianBridgeCapstone
          langMode={langMode}
          cityStore={cityStore}
          onUpdateCityStore={onUpdateCityStore}
          onGoToCity={() => switchSubView('city')}
          onOpenInFrame2D={onOpenInFrame2D}
        />
      ) : (
        <PersonalIsometricCity
          p={p}
          langMode={langMode}
          masteryStore={masteryStore}
          cityStore={cityStore}
          onUpdateCityStore={onUpdateCityStore}
          onOpenCapstone={() => switchSubView('capstone')}
          onOpenInteractiveLab={onOpenInteractiveLab}
          onStartMission={onStartMission}
          onOpenInFrame2D={onOpenInFrame2D}
        />
      )}

      {onNavigate && (
        <nav
          className="trip-panel flex flex-wrap items-center justify-between gap-2 p-4"
          data-testid="capstone-journey-links"
          aria-label={t('ادامه در سایر بخش‌های مسیر یادگیری', 'Continue in Journey')}
        >
          <span className="text-xs font-bold text-[#516B7E] dark:text-[#9AC0DC]">
            {t('بازگشت سریع به مسیر:', 'Quick jump in Journey:')}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('today')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Home size={14} aria-hidden="true" />
              <span>{t('برنامهٔ امروز', 'Today')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Compass size={14} aria-hidden="true" />
              <span>{t('مسیر یادگیری', 'Roadmap')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mastery_mistakes')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <NotebookPen size={14} aria-hidden="true" />
              <span>{t('تسلط و اشتباهات', 'Mastery & Mistakes')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reverse_engineering')}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D5E3EE] bg-[#F8FAFC] px-3.5 text-xs font-bold text-[#102B42] transition-colors hover:border-[#0066D6] hover:text-[#0066D6] dark:border-[#244766] dark:bg-[#0E2438] dark:text-[#E6EDF3] dark:hover:border-[#64B5FF]"
            >
              <Gamepad2 size={14} aria-hidden="true" />
              <span>{t('مهندسی معکوس', 'Reverse Hub')}</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
