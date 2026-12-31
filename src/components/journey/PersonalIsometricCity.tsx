import { CityMap } from './CityMap';
import { useJourneyOwner } from './useJourneyOwner';
import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Map,
  List,
  Check,
  Lock,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  BRIDGE_TOPOLOGY_OPTIONS,
  DEFAULT_BRIDGE_DESIGN,
  type CityLandmarkId,
  type CityLandmarkSpec,
} from '../../data/journey/journey_bridge_catalog';
import type { MasteryNotebookStore } from '../../lib/journey/mastery_engine';
import {
  buildPedestrianBridgeModel,
  evaluatePersonalCityLandmarks,
  saveCityStore,
  setCitySimpleMode,
  type CityStore,
} from '../../lib/journey/capstone_city_engine';
import type { Progress } from '../../lib/journey/progress';
import type { FrameModel } from '../../lib/structural/frame2d_engine';
import { saveFrame2DDraft } from '../../lib/structural/frame2d_utils';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';

export interface PersonalIsometricCityProps {
  p: Progress;
  langMode: LangMode;
  masteryStore: MasteryNotebookStore;
  cityStore: CityStore;
  onUpdateCityStore: (store: CityStore) => void;
  onOpenCapstone: () => void;
  onOpenInteractiveLab: (exerciseId: string) => void;
  onStartMission: (missionId: string) => void;
  onOpenInFrame2D?: (model: FrameModel) => void;
}

const LANDMARK_REAL_TOOL: Record<
  CityLandmarkId,
  { path: string; label: readonly [string, string] }
> = {
  city_bridge: {
    path: '/calculators/frame_2d',
    label: ['وارد کردن پل به قاب ۲بعدی (2D Frame)', 'Import Bridge into 2D Frame'],
  },
  city_foundation: {
    path: '/calculators/geotech_lab',
    label: ['ابزار محاسباتی خاک و پی', 'Geotech Calculator Lab'],
  },
  city_frame: {
    path: '/calculators/frame_2d',
    label: ['طراحی قاب ۲بعدی (2D Frame)', '2D Frame Design Studio'],
  },
  city_tower: {
    path: '/calculators/concrete_lab',
    label: ['ابزار محاسباتی بتن‌آرمه', 'Concrete Calculator Lab'],
  },
  city_dam: {
    path: '/calculators/water_env_lab',
    label: ['ابزار محاسباتی آب و هیدرولیک', 'Hydraulics Calculator Lab'],
  },
  city_roads: {
    path: '/calculators/highway_lab',
    label: ['ابزار محاسباتی راه‌سازی', 'Highway Calculator Lab'],
  },
  city_retrofit: {
    path: '/calculators/seismic_lab',
    label: ['ابزار محاسباتی زلزله', 'Seismic Calculator Lab'],
  },
};

function navigateToAppPath(path: string): void {
  if (typeof window === 'undefined') return;
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function PersonalIsometricCity({
  p,
  langMode,
  masteryStore,
  cityStore,
  onUpdateCityStore,
  onOpenCapstone,
  onOpenInteractiveLab,
  onStartMission,
  onOpenInFrame2D,
}: PersonalIsometricCityProps) {
  const owner = useJourneyOwner();
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');
  const Forward = fa ? ArrowLeft : ArrowRight;

  const landmarks = useMemo(
    () => evaluatePersonalCityLandmarks(p, masteryStore, cityStore),
    [p, masteryStore, cityStore]
  );
  const builtCount = landmarks.filter((l) => l.unlocked).length;
  const [selectedId, setSelectedId] = useState<CityLandmarkId>('city_bridge');
  const selected = landmarks.find((l) => l.spec.id === selectedId) ?? landmarks[0];
  const inspectorRef = useRef<HTMLDivElement>(null);

  const [saveFailed, setSaveFailed] = useState(false);
  const handleToggleSimpleMode = () => {
    const next = setCitySimpleMode(cityStore, !cityStore.simpleMode);
    setSaveFailed(!saveCityStore(next, owner));
    onUpdateCityStore(next);
  };

  const launchLandmarkPractice = (spec: CityLandmarkSpec) => {
    if (spec.practiceAction.kind === 'capstone') {
      onOpenCapstone();
    } else if (spec.practiceAction.kind === 'interactive_lab') {
      onOpenInteractiveLab(spec.practiceAction.exerciseId);
    } else {
      onStartMission(spec.practiceAction.missionId);
    }
  };

  const openRealToolForLandmark = (landmarkId: CityLandmarkId) => {
    if (landmarkId === 'city_bridge') {
      const cfg = cityStore.savedBridge?.config ?? DEFAULT_BRIDGE_DESIGN;
      const { model } = buildPedestrianBridgeModel(cfg);
      saveFrame2DDraft(model, model.id);
      if (onOpenInFrame2D) {
        onOpenInFrame2D(model);
        return;
      }
    }
    navigateToAppPath(LANDMARK_REAL_TOOL[landmarkId].path);
  };

  const inspectLandmark = (id: CityLandmarkId, scrollToInspector = false) => {
    setSelectedId(id);
    if (scrollToInspector && typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        inspectorRef.current?.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'nearest',
        });
      });
    }
  };

  const bridge = selected.spec.id === 'city_bridge' ? cityStore.savedBridge : null;
  const topology = BRIDGE_TOPOLOGY_OPTIONS.find(opt => opt.id === bridge?.config.topology);
  const sections = bridge?.config;
  return (
    <div className="trip-m6-city" data-testid="personal-isometric-city">
      <div className="trip-m6-city-main">
        <section className="trip-m6-card">
          <div className="trip-m6-head">
            <h2>{t('شهر من', 'My city')}</h2>
            <button type="button" data-testid="city-simple-mode-toggle" onClick={handleToggleSimpleMode}>
              {cityStore.simpleMode ? <Map size={17}/> : <List size={17}/>}
              {cityStore.simpleMode ? t('نمای نقشه', 'Show map') : t('نمای ساده', 'Simple list')}
            </button>
          </div>
          <div className="trip-m6-progress">
            <span>{t(`${n(builtCount)} از ${n(landmarks.length)} سازه ساخته شده`, `${builtCount} of ${landmarks.length} built`)}</span>
            <div aria-hidden="true">{landmarks.map(({spec, unlocked}) => <i key={spec.id} data-built={unlocked}/>)}</div>
          </div>
          {saveFailed && <p role="alert">{t('انتخاب نما در مرورگر ذخیره نشد.', 'Could not save your view preference.')}</p>}
          {cityStore.simpleMode ? (
            <div className="trip-m6-simple" data-testid="city-simple-list">
              {landmarks.map(({spec, unlocked}) => (
                <button key={spec.id} type="button" aria-pressed={spec.id === selected.spec.id}
                  onClick={() => inspectLandmark(spec.id, true)}>
                  {unlocked ? <Check size={16}/> : <Lock size={16}/>}
                  {spec.structureLabel[i]}
                </button>
              ))}
            </div>
          ) : (
            <CityMap landmarks={landmarks} selected={selected.spec.id} fa={fa}
              topology={cityStore.savedBridge?.config.topology} onSelect={id => inspectLandmark(id)}/>
          )}
        </section>
        <div ref={inspectorRef} className="trip-m6-card trip-m6-inspector" data-testid="city-selected-inspector">
          <div className="trip-m6-inspector-head">
            <div>
              <span
                className="trip-m6-discipline-badge"
                data-discipline={selected.spec.discipline}
              >
                {selected.spec.disciplineLabel[i]} · {selected.spec.structureLabel[i]}
              </span>
            </div>
            <span className={`trip-m6-unlock-pill${selected.unlocked ? ' unlocked' : ''}`} data-testid="city-selected-status">
              {selected.unlocked ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  <span>{t('ساخته‌شده', 'Built')}</span>
                </>
              ) : (
                <>
                  <Lock size={14} aria-hidden="true" />
                  <span>{t('قفل', 'Locked')}</span>
                </>
              )}
            </span>
          </div>

          <h3 aria-live="polite">{selected.spec.title[i]}</h3>
          {bridge && sections ? (
            <div className="trip-m6-saved-bridge-specs" data-testid="city-saved-bridge-specs">
              <strong><Sparkles size={16} aria-hidden="true"/>{topology?.label[i]}</strong>
              <dl>
                {[
                  [t('خیز', 'Deflection'), `${bridge.maxDisp_mm} mm`],
                  [t('جرم فولاد', 'Steel mass'), `${bridge.steelMass_kg} kg`],
                  [t('تنش', 'Stress'), `${bridge.maxStress_MPa} MPa`],
                  [t('عرشه', 'Deck'), sections.deckProfileId],
                  ...(sections.topology === 'beam_only' ? [] : [
                    [t('اعضای مهاری', 'Bracing'), sections.chordProfileId],
                    [t('ارتفاع', 'Height'), `${sections.trussHeight_m.toFixed(1)} m`],
                  ]),
                ].map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd dir="ltr">{value}</dd></div>
                ))}
              </dl>
            </div>
          ) : <p className="trip-m6-inspector-desc">{selected.spec.unlockRequirement[i]}</p>}

          <div className="trip-m6-inspector-actions">
            <button
              type="button"
              className="trip-primary"
              data-testid={`city-practice-${selected.spec.id}`}
              onClick={() => launchLandmarkPractice(selected.spec)}
            >
              <Wrench size={16} aria-hidden="true" />
              <span>
                {selected.spec.practiceAction.kind === 'capstone'
                  ? t('طراحی پل عابر', 'Design footbridge')
                  : t('شروع تمرین', 'Start practice')}
              </span>
              <Forward size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="trip-m6-secondary-btn"
              data-testid={`city-open-real-tool-${selected.spec.id}`}
              onClick={() => openRealToolForLandmark(selected.spec.id)}
            >
              <ArrowUpRight size={16} aria-hidden="true" />
              <span>{LANDMARK_REAL_TOOL[selected.spec.id].label[i]}</span>
            </button>
          </div>
        </div>

      </div>
      <section className="trip-m6-card">
        <h2>{t('سازه‌های شهر', 'City landmarks')}</h2>
        <div className="trip-m6-roster" data-testid="city-landmark-roster">
          {landmarks.map((lm) => (
            <article key={lm.spec.id} className="trip-m6-roster-card" data-testid={`city-card-${lm.spec.id}`}>
              <button type="button" className="trip-m6-roster-heading" aria-pressed={lm.spec.id === selected.spec.id}
                onClick={() => inspectLandmark(lm.spec.id, true)}>
                {lm.unlocked ? <Check size={17}/> : <Lock size={16}/>}
                <span>{lm.spec.structureLabel[i]}<small>{lm.spec.disciplineLabel[i]}</small></span>
              </button>
              <div className="trip-m6-roster-actions">
                <button
                  type="button"
                  aria-label={`${t('تمرین', 'Practice')} ${lm.spec.structureLabel[i]}`}
                  data-testid={`city-roster-practice-${lm.spec.id}`}
                  onClick={() => launchLandmarkPractice(lm.spec)}
                >
                  <span>{t('تمرین', 'Practice')}</span>
                  <Forward size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="trip-m6-chip"
                  data-testid={`city-roster-tool-${lm.spec.id}`}
                  aria-label={LANDMARK_REAL_TOOL[lm.spec.id].label[i]}
                  onClick={() => openRealToolForLandmark(lm.spec.id)}
                >
                  <span>{t('ابزار', 'Tool')}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
