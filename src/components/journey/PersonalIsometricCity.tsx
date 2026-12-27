import { useJourneyOwner } from './useJourneyOwner';
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Lock,
  Smartphone,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import { type CityLandmarkId, type CityLandmarkSpec } from '../../data/journey/journey_bridge_catalog';
import type { MasteryNotebookStore } from '../../lib/journey/mastery_engine';
import {
  evaluatePersonalCityLandmarks,
  saveCityStore,
  setCitySimpleMode,
  type CityStore,
  type EvaluatedCityLandmark,
} from '../../lib/journey/capstone_city_engine';
import type { Progress } from '../../lib/journey/progress';

export interface PersonalIsometricCityProps {
  p: Progress;
  langMode: LangMode;
  masteryStore: MasteryNotebookStore;
  cityStore: CityStore;
  onUpdateCityStore: (store: CityStore) => void;
  onOpenCapstone: () => void;
  onOpenInteractiveLab: (exerciseId: string) => void;
  onStartMission: (missionId: string) => void;
}

const LANDMARK_REAL_TOOL: Record<
  CityLandmarkId,
  { path: string; label: readonly [string, string] }
> = {
  city_bridge: {
    path: '/calculators/frame_2d',
    label: ['طراحی قاب ۲بعدی (2D Frame)', '2D Frame Design Studio'],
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

function LandmarkIsoGraphic({
  landmark,
  selected,
  fa,
  onSelect,
}: {
  landmark: EvaluatedCityLandmark;
  selected: boolean;
  fa: boolean;
  onSelect: () => void;
}) {
  const { spec, unlocked } = landmark;
  const x = spec.isoX;
  const y = spec.isoY;
  const label = spec.structureLabel[fa ? 0 : 1];

  return (
    <g
      transform={`translate(${x}, ${y})`}
      className={`trip-m6-iso-plot${unlocked ? ' unlocked' : ' locked'}${selected ? ' selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`${spec.disciplineLabel[fa ? 0 : 1]}: ${spec.title[fa ? 0 : 1]}`}
      data-testid={`iso-landmark-${spec.id}`}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {/* Isometric Diamond Plot Pad */}
      <polygon
        points="0,-24 46,0 0,24 -46,0"
        fill={unlocked ? spec.accentColor : '#94A3B8'}
        fillOpacity={unlocked ? 0.2 : 0.12}
        stroke={selected ? '#0066D6' : unlocked ? spec.accentColor : '#94A3B8'}
        strokeWidth={selected ? 2.6 : 1.5}
        strokeDasharray={unlocked ? undefined : '4 3'}
      />

      {/* Lightweight Discipline-Specific Isometric Architectural Silhouette */}
      {spec.id === 'city_bridge' && (
        <g opacity={unlocked ? 1 : 0.42}>
          {/* Steel Truss Pedestrian Bridge Spanning the River */}
          <path d="M -42 8 L 42 -12" stroke={unlocked ? '#0F172A' : '#64748B'} strokeWidth="5" strokeLinecap="round" />
          <path d="M -32 -8 L 32 -24" stroke={unlocked ? '#0066D6' : '#64748B'} strokeWidth="3" strokeLinecap="round" />
          <path
            d="M -42 8 L -32 -8 L -14 1 L 0 -16 L 14 -5 L 32 -24 L 42 -12"
            fill="none"
            stroke={unlocked ? '#38BDF8' : '#94A3B8'}
            strokeWidth="2.2"
          />
          <line x1="-14" y1="1" x2="-14" y2="-13" stroke={unlocked ? '#0066D6' : '#94A3B8'} strokeWidth="1.8" />
          <line x1="14" y1="-5" x2="14" y2="-20" stroke={unlocked ? '#0066D6' : '#94A3B8'} strokeWidth="1.8" />
        </g>
      )}

      {spec.id === 'city_foundation' && (
        <g opacity={unlocked ? 1 : 0.42}>
          <polygon points="0,-10 26,3 0,16 -26,3" fill={unlocked ? '#D97706' : '#94A3B8'} fillOpacity="0.65" />
          <polygon points="-26,3 0,16 0,22 -26,9" fill={unlocked ? '#92400E' : '#64748B'} />
          <polygon points="26,3 0,16 0,22 26,9" fill={unlocked ? '#B45309' : '#475569'} />
        </g>
      )}

      {spec.id === 'city_frame' && (
        <g opacity={unlocked ? 1 : 0.42} stroke={unlocked ? '#0284C7' : '#64748B'} strokeWidth="2.5" fill="none">
          <line x1="-18" y1="6" x2="-18" y2="-30" />
          <line x1="18" y1="6" x2="18" y2="-30" />
          <line x1="0" y1="14" x2="0" y2="-22" />
          <path d="M -18 -30 L 0 -22 L 18 -30" />
          <path d="M -18 -14 L 0 -6 L 18 -14" />
        </g>
      )}

      {spec.id === 'city_tower' && (
        <g opacity={unlocked ? 1 : 0.42}>
          <polygon points="0,-46 18,-36 0,-26 -18,-36" fill={unlocked ? '#64748B' : '#94A3B8'} />
          <polygon points="-18,-36 0,-26 0,14 -18,4" fill={unlocked ? '#334155' : '#64748B'} />
          <polygon points="18,-36 0,-26 0,14 18,4" fill={unlocked ? '#475569' : '#94A3B8'} />
        </g>
      )}

      {spec.id === 'city_dam' && (
        <g opacity={unlocked ? 1 : 0.42}>
          <path d="M -26 2 Q 0 -16 26 2 L 20 14 Q 0 2 -20 14 Z" fill={unlocked ? '#0891B2' : '#94A3B8'} />
          <path d="M -12 4 Q 0 12 12 4" fill="none" stroke="#E0F2FE" strokeWidth="2" />
        </g>
      )}

      {spec.id === 'city_roads' && (
        <g opacity={unlocked ? 1 : 0.42}>
          <path d="M -30 0 L 30 0" stroke={unlocked ? '#4F46E5' : '#64748B'} strokeWidth="6" strokeLinecap="round" />
          <path d="M 0 -14 L 0 14" stroke={unlocked ? '#4F46E5' : '#64748B'} strokeWidth="5" strokeLinecap="round" />
          <path d="M -24 0 L 24 0" stroke="#FFFFFF" strokeWidth="1.2" strokeDasharray="4 4" />
        </g>
      )}

      {spec.id === 'city_retrofit' && (
        <g opacity={unlocked ? 1 : 0.42}>
          <polygon points="0,-32 20,-22 0,-12 -20,-22" fill={unlocked ? '#10B981' : '#94A3B8'} />
          <polygon points="-20,-22 0,-12 0,14 -20,4" fill={unlocked ? '#047857' : '#64748B'} />
          <polygon points="20,-22 0,-12 0,14 20,4" fill={unlocked ? '#059669' : '#94A3B8'} />
          {/* X-Bracing Seismic Retrofit */}
          <path d="M 2 -10 L 18 2 M 18 -18 L 2 10" stroke="#ECFDF5" strokeWidth="1.6" />
        </g>
      )}

      {/* Label Pill */}
      <g transform="translate(0, 32)">
        <rect
          x="-46"
          y="-10"
          width="92"
          height="20"
          rx="9"
          fill={unlocked ? spec.accentColor : '#1E293B'}
          fillOpacity={unlocked ? 0.94 : 0.72}
        />
        <text x="0" y="3.5" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#FFFFFF">
          {unlocked ? `✓ ${label}` : label}
        </text>
      </g>
    </g>
  );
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

  const handleToggleSimpleMode = () => {
    const next = setCitySimpleMode(cityStore, !cityStore.simpleMode);
    saveCityStore(next, owner);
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

  return (
    <div className="trip-m6-city" data-testid="personal-isometric-city">
      <section className="trip-panel trip-m6-city-panel">
        <div className="trip-m6-head">
          <div>
            <span className="trip-m6-kicker">
              <Building2 size={15} aria-hidden="true" />
              <span>{t('شهر مهندسی اختصاصی تو', 'Your Personal Civil Engineering City')}</span>
            </span>
            <h2>
              {t(
                `شهر شخصی من (${n(builtCount)} از ${n(landmarks.length)} سازه فعال)`,
                `My Personal City (${builtCount} of ${landmarks.length} landmarks unlocked)`
              )}
            </h2>
            <p>
              {t(
                'هر گرایش عمران یک سازهٔ مشخص در شهر می‌سازد: خاک ← پی، تحلیل ← اسکلت، فولاد ← پل، بتن ← برج، آب ← سد، راه‌سازی ← شبکهٔ راه و زلزله ← مقاوم‌سازی. با کلیک روی هر سازه مستقیماً به تمرین مرتبط برمی‌گردی.',
                'Each civil branch builds a dedicated landmark: Geotech → Foundation, Analysis → Frame, Steel → Bridge, Concrete → Tower, Water → Dam, Roads → Network, Seismic → Retrofit. Click any plot to jump back to its practice.'
              )}
            </p>
          </div>

          <button
            type="button"
            className={`trip-m6-chip${cityStore.simpleMode ? ' active' : ''}`}
            aria-pressed={cityStore.simpleMode}
            data-testid="city-simple-mode-toggle"
            onClick={handleToggleSimpleMode}
          >
            <Smartphone size={15} aria-hidden="true" />
            <span>
              {cityStore.simpleMode
                ? t('نمای ساده فعال است (نمایش ایزومتریک)', 'Simple View On (Show Isometric)')
                : t('نمای ساده برای گوشی ضعیف', 'Simple Mode (Low-Power Phone)')}
            </span>
          </button>
        </div>

        {/* Either Lightweight Isometric SVG OR Zero-SVG Low-Power Simple List */}
        {!cityStore.simpleMode ? (
          <div className="trip-m6-iso-stage" data-testid="city-isometric-svg">
            <svg
              viewBox="0 0 720 420"
              role="img"
              aria-label={t('نقشهٔ ایزومتریک شهر شخصی مهندسی عمران', 'Isometric map of your personal civil engineering city')}
              className="trip-m6-iso-svg"
            >
              {/* Isometric Base Terrain Diamond */}
              <polygon
                points="360,26 694,210 360,394 26,210"
                fill="#E0F2FE"
                fillOpacity="0.45"
                stroke="#0284C7"
                strokeOpacity="0.28"
                strokeWidth="2"
              />
              {/* River Canal Crossing the City Center (under the Steel Bridge!) */}
              <path
                d="M 190,118 Q 360,210 530,302 L 560,285 Q 390,194 220,102 Z"
                fill="#38BDF8"
                fillOpacity="0.38"
              />
              {/* Road Axis Crossing Perpendicularly */}
              <path
                d="M 185,305 L 535,115"
                stroke="#64748B"
                strokeOpacity="0.24"
                strokeWidth="12"
                strokeLinecap="round"
              />

              {/* 7 Civil Engineering Discipline Landmarks */}
              {landmarks.map((lm) => (
                <LandmarkIsoGraphic
                  key={lm.spec.id}
                  landmark={lm}
                  selected={lm.spec.id === selected.spec.id}
                  fa={fa}
                  onSelect={() => setSelectedId(lm.spec.id)}
                />
              ))}
            </svg>
          </div>
        ) : (
          <div className="trip-m6-simple-banner" data-testid="city-simple-list">
            <Smartphone size={17} aria-hidden="true" />
            <span>
              {t(
                'نمای سادهٔ کم‌مصرف فعال است (بدون گرافیک ایزومتریک سنگین — مناسب گوشی‌های ضعیف و اینترنت محدود).',
                'Low-power simple list active (zero isometric canvas overhead — ideal for older phones).'
              )}
            </span>
          </div>
        )}

        {/* Selected Landmark Detail Card (shows persisted Bridge specs when built!) */}
        <div className="trip-m6-inspector" data-testid="city-selected-inspector">
          <div className="trip-m6-inspector-head">
            <div>
              <span className="trip-m6-discipline-badge" style={{ borderColor: selected.spec.accentColor, color: selected.spec.accentColor }}>
                {selected.spec.disciplineLabel[i]} ← {selected.spec.structureLabel[i]}
              </span>
              <h3>{selected.spec.title[i]}</h3>
            </div>
            <span className={`trip-m6-unlock-pill${selected.unlocked ? ' unlocked' : ''}`} data-testid="city-selected-status">
              {selected.unlocked ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  <span>{t('ساخته‌شده و ذخیره‌شده', 'Built & Saved')}</span>
                </>
              ) : (
                <>
                  <Lock size={14} aria-hidden="true" />
                  <span>{t('آمادهٔ باز شدن با مهارت تأییدشده', 'Unlocks via verified skill')}</span>
                </>
              )}
            </span>
          </div>

          <p className="trip-m6-inspector-desc">{selected.spec.unlockRequirement[i]}</p>

          {selected.spec.id === 'city_bridge' && cityStore.savedBridge && (
            <div className="trip-m6-saved-bridge-specs" data-testid="city-saved-bridge-specs">
              <Sparkles size={16} aria-hidden="true" />
              <span className="tabular-nums">
                {fa ? (
                  <>
                    مشخصات پل ذخیره‌شده تو: خیز{' '}
                    <bdi dir="ltr">{cityStore.savedBridge.maxDisp_mm} mm</bdi> · جرم فولاد{' '}
                    <bdi dir="ltr">{cityStore.savedBridge.steelMass_kg} kg</bdi> · تنش{' '}
                    <bdi dir="ltr">{cityStore.savedBridge.maxStress_MPa} MPa</bdi> · مقطع عرشه{' '}
                    <bdi dir="ltr">{cityStore.savedBridge.config.deckProfileId}</bdi>
                  </>
                ) : (
                  `Your saved bridge: δ=${cityStore.savedBridge.maxDisp_mm} mm · Steel=${cityStore.savedBridge.steelMass_kg} kg · σ=${cityStore.savedBridge.maxStress_MPa} MPa (${cityStore.savedBridge.config.deckProfileId})`
                )}
              </span>
            </div>
          )}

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
                  ? t('بازگشت به چالش طراحی پل عابر', 'Open Pedestrian Bridge Capstone')
                  : t('رفتن به تمرین و آزمایشگاه مرتبط', 'Go to Related Practice / Lab')}
              </span>
              <Forward size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="trip-m6-secondary-btn"
              data-testid={`city-open-real-tool-${selected.spec.id}`}
              onClick={() => navigateToAppPath(LANDMARK_REAL_TOOL[selected.spec.id].path)}
            >
              <ArrowUpRight size={16} aria-hidden="true" />
              <span>{LANDMARK_REAL_TOOL[selected.spec.id].label[i]}</span>
            </button>
          </div>
        </div>

        {/* Full 7-Discipline Landmark Roster */}
        <div className="trip-m6-roster" data-testid="city-landmark-roster">
          {landmarks.map((lm) => (
            <article
              key={lm.spec.id}
              className={`trip-m6-roster-card${lm.unlocked ? ' unlocked' : ''}${lm.spec.id === selected.spec.id ? ' selected' : ''}`}
              data-testid={`city-card-${lm.spec.id}`}
            >
              <div className="trip-m6-roster-top">
                <span className="trip-m6-discipline-mini">
                  {lm.spec.disciplineLabel[i]} ← {lm.spec.structureLabel[i]}
                </span>
                <span className={`trip-m6-mini-state${lm.unlocked ? ' ok' : ''}`}>
                  {lm.unlocked ? t('ساخته‌شده', 'Built') : t('قفل', 'Locked')}
                </span>
              </div>
              <strong>{lm.spec.title[i]}</strong>
              <p>{lm.spec.unlockRequirement[i]}</p>
              <div className="trip-m6-roster-actions">
                <button
                  type="button"
                  className="trip-m6-chip"
                  onClick={() => setSelectedId(lm.spec.id)}
                >
                  <span>{t('جزئیات', 'Inspect')}</span>
                </button>
                <button
                  type="button"
                  className="trip-m6-secondary-btn"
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
                  onClick={() => navigateToAppPath(LANDMARK_REAL_TOOL[lm.spec.id].path)}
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
