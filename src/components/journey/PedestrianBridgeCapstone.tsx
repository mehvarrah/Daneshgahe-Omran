import { useJourneyOwner } from './useJourneyOwner';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Check,
  CircleCheckBig,
  Info,
  RotateCcw,
  Ruler,
  Scale,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import {
  BRIDGE_CAPSTONE_SPEC,
  BRIDGE_CHORD_SECTIONS,
  BRIDGE_DECK_SECTIONS,
  BRIDGE_HEIGHT_OPTIONS,
  BRIDGE_SUPPORT_OPTIONS,
  BRIDGE_TOPOLOGY_OPTIONS,
  DEFAULT_BRIDGE_DESIGN,
  type BridgeDesignConfig,
} from '../../data/journey/journey_bridge_catalog';
import {
  evaluatePedestrianBridgeDesign,
  saveCityStore,
  savePassedBridgeToCity,
  type BridgeEvaluationResult,
  type CityStore,
} from '../../lib/journey/capstone_city_engine';
import type { FrameModel } from '../../lib/structural/frame2d_engine';
import { saveFrame2DDraft } from '../../lib/structural/frame2d_utils';

export interface PedestrianBridgeCapstoneProps {
  langMode: LangMode;
  cityStore: CityStore;
  onUpdateCityStore: (store: CityStore) => void;
  onGoToCity: () => void;
  onOpenInFrame2D?: (model: FrameModel) => void;
}

const DECK_MEMBER_RE = /^D\d+$/;

function BridgeStructuralSvg({
  evaluation,
  fa,
}: {
  evaluation: BridgeEvaluationResult;
  fa: boolean;
}) {
  const { model, solve, stable, passed, config } = evaluation;
  const W = 680;
  const H = 294;
  const padX = 66;
  const baseY = 216;
  const scaleX = (W - padX * 2) / 12; // 12 m span
  const scaleY = 40; // px per meter upward

  const toX = (x: number) => padX + x * scaleX;
  const toY = (y: number) => baseY - y * scaleY;

  const nodeMap = useMemo(
    () => new Map(model.nodes.map((n) => [n.id, n])),
    [model.nodes]
  );

  // Compute safe visual deflection amplification so real 2D Frame deformation is legible without clipping
  const dispScalePxPerM = useMemo(() => {
    if (!stable || !solve.ok || solve.maxDisp_mm <= 0.01) return 0;
    const maxDispM = solve.maxDisp_mm / 1000;
    const targetPx = Math.min(34, Math.max(8, solve.maxDisp_mm * 0.65));
    return targetPx / maxDispM;
  }, [stable, solve]);

  const statusTone = !stable ? 'unstable' : passed ? 'passed' : 'rejected';
  const hasSuperstructure = config.topology !== 'beam_only';
  const highestY = hasSuperstructure ? toY(config.trussHeight_m) : baseY;
  // Place load band cleanly above the deck when beam_only, or cleanly above the top chord when truss/king_post
  // so uniform load arrows and text badges NEVER collide with truss verticals/diagonals.
  const udlBandY = hasSuperstructure ? Math.max(58, highestY - 26) : baseY - 28;
  const udlTipY = hasSuperstructure ? highestY - 6 : baseY - 6;
  const pointLoadTopY = Math.max(46, udlBandY - 26);

  return (
    <div className="trip-m6-svg-wrap" data-testid="bridge-svg-preview">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={
          fa
            ? 'مدل تحلیل ۲بعدی پل عابر پیاده ۱۲ متری با بارگذاری و تغییرمکان واقعی'
            : '2D Frame structural model of the 12 m pedestrian bridge with real solver deflection'
        }
        className={`trip-m6-bridge-svg tone-${statusTone}`}
      >
        {/* Subtle Engineering Grid */}
        <defs>
          <pattern id="m6-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeOpacity="0.07" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={W} height={H} rx="14" fill="url(#m6-grid)" />

        {/* River Canal Below Span */}
        <path
          d={`M ${padX + 24} ${baseY + 34} Q ${W / 2} ${baseY + 26} ${W - padX - 24} ${baseY + 34} L ${W - padX - 10} ${H - 8} L ${padX + 10} ${H - 8} Z`}
          className="trip-m6-svg-river"
        />
        <text
          x={W / 2}
          y={H - 16}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          className="trip-m6-svg-span-label"
        >
          {fa ? (
            <>
              دهانهٔ آزاد{' '}
              <tspan direction="ltr" unicodeBidi="isolate">L = 12.0 m</tspan>
            </>
          ) : (
            'Clear Span L = 12.0 m'
          )}
        </text>

        {/* Left & Right Abutments */}
        <rect x={padX - 40} y={baseY + 18} width="54" height="58" rx="4" fill="currentColor" fillOpacity="0.14" />
        <rect x={W - padX - 14} y={baseY + 18} width="54" height="58" rx="4" fill="currentColor" fillOpacity="0.14" />

        {/* Uniform Pedestrian Live Load w = 5.0 kN/m (always clear of truss diagonals/verticals) */}
        <g className="trip-m6-svg-udl">
          <line
            x1={toX(0)}
            y1={udlBandY}
            x2={toX(12)}
            y2={udlBandY}
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          {[0.8, 2.2, 3.8, 5.2, 6.8, 8.2, 9.8, 11.2].map((xm) => (
            <g key={xm} strokeWidth="1.4" fill="none">
              <line x1={toX(xm)} y1={udlBandY} x2={toX(xm)} y2={udlTipY} />
              <path d={`M ${toX(xm) - 3} ${udlTipY - 5} L ${toX(xm)} ${udlTipY} L ${toX(xm) + 3} ${udlTipY - 5}`} />
            </g>
          ))}
          <rect
            x={toX(0.35)}
            y={udlBandY - 22}
            width="92"
            height="18"
            rx="5"
            className="trip-m6-svg-pill-bg"
          />
          <text
            x={toX(0.35) + 46}
            y={udlBandY - 9}
            textAnchor="middle"
            fontSize="10.8"
            fontWeight="800"
            className="trip-m6-svg-load-text"
          >
            <tspan direction="ltr" unicodeBidi="isolate">w = 5.0 kN/m</tspan>
          </text>
        </g>

        {/* Midspan Concentrated Service Load P = 10 kN */}
        <g className="trip-m6-svg-point-load" fill="none">
          {hasSuperstructure && (
            <line
              x1={toX(6)}
              y1={udlTipY}
              x2={toX(6)}
              y2={baseY - 8}
              strokeWidth="1.3"
              strokeDasharray="3 3"
              opacity="0.45"
            />
          )}
          <line x1={toX(6)} y1={pointLoadTopY} x2={toX(6)} y2={udlTipY + 1} strokeWidth="2.4" />
          <path
            d={`M ${toX(6) - 5} ${udlTipY - 7} L ${toX(6)} ${udlTipY + 2} L ${toX(6) + 5} ${udlTipY - 7}`}
            strokeWidth="2.4"
          />
          <rect
            x={toX(6) + 10}
            y={pointLoadTopY - 3}
            width="76"
            height="19"
            rx="5"
            className="trip-m6-svg-pill-bg"
          />
          <text
            x={toX(6) + 48}
            y={pointLoadTopY + 10}
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            className="trip-m6-svg-point-text"
          >
            <tspan direction="ltr" unicodeBidi="isolate">P = 10 kN</tspan>
          </text>
        </g>

        {/* Undeformed Bridge Members (strictly /^D\d+$/ for deck beams so DG1/DG2 render as truss diagonals) */}
        {model.members.map((m) => {
          const a = nodeMap.get(m.startId)!;
          const b = nodeMap.get(m.endId)!;
          const isDeck = DECK_MEMBER_RE.test(m.id);
          return (
            <line
              key={m.id}
              x1={toX(a.x)}
              y1={toY(a.y)}
              x2={toX(b.x)}
              y2={toY(b.y)}
              className={isDeck ? 'trip-m6-deck-member' : 'trip-m6-truss-member'}
              strokeWidth={isDeck ? 5 : 3}
              strokeLinecap="round"
              strokeOpacity={stable ? 0.92 : 0.48}
            />
          );
        })}

        {/* Real Magnified Deflected Curve from solveFrame2D Stations (deck + entire truss coherently!) */}
        {stable && solve.ok && dispScalePxPerM > 0 && solve.memberResults.map((mr) => {
          if (mr.stations.length < 2) return null;
          const isDeck = DECK_MEMBER_RE.test(mr.memberId);
          const dPath = mr.stations
            .map((st, idx) => {
              const px = toX(st.x) + st.dx_m * dispScalePxPerM;
              const py = toY(st.y) - st.dy_m * dispScalePxPerM;
              return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
            })
            .join(' ');
          return (
            <path
              key={`def_${mr.memberId}`}
              d={dPath}
              fill="none"
              className={`trip-m6-deflected-curve${isDeck ? ' deck' : ' truss'}`}
              strokeWidth={isDeck ? 3.2 : 1.7}
              strokeDasharray={isDeck ? '6 4' : '4 4'}
              strokeOpacity={isDeck ? 0.96 : 0.6}
            />
          );
        })}

        {/* Nodes & Support Symbols */}
        {model.nodes.map((node) => {
          const cx = toX(node.x);
          const cy = toY(node.y);
          return (
            <g key={node.id}>
              {node.support === 'pin' && (
                <polygon
                  points={`${cx},${cy + 2} ${cx - 11},${cy + 18} ${cx + 11},${cy + 18}`}
                  className="trip-m6-support-pin"
                  strokeWidth="2"
                />
              )}
              {node.support === 'roller_y' && (
                <g className="trip-m6-support-roller">
                  <polygon
                    points={`${cx},${cy + 2} ${cx - 10},${cy + 14} ${cx + 10},${cy + 14}`}
                    strokeWidth="2"
                  />
                  <circle cx={cx - 5} cy={cy + 17.5} r="2.6" />
                  <circle cx={cx + 5} cy={cy + 17.5} r="2.6" />
                </g>
              )}
              {node.id === 'B4' && node.support === 'free' && (
                <g transform={`translate(${cx + 10}, ${cy + 16})`}>
                  <rect
                    x="-132"
                    y="-10"
                    width="132"
                    height="22"
                    rx="6"
                    className="trip-m6-free-badge-bg"
                  />
                  <text
                    x="-66"
                    y="4.5"
                    textAnchor="middle"
                    fontSize="10.8"
                    fontWeight="800"
                    className="trip-m6-free-badge-text"
                  >
                    {fa ? 'آزاد (بدون تکیه‌گاه!)' : 'Free (No support!)'}
                  </text>
                </g>
              )}
              <circle cx={cx} cy={cy} r="4.2" className="trip-m6-node-dot" strokeWidth="2.2" />
            </g>
          );
        })}

        {/* Status Legend Pill inside SVG (BiDi-isolated units so RTL never flips mm/numbers) */}
        <g transform="translate(14, 12)">
          <rect width="262" height="28" rx="8" className="trip-m6-status-pill-bg" strokeWidth="1.2" />
          <text x="131" y="18" textAnchor="middle" fontSize="11.5" fontWeight="800" className="trip-m6-status-pill-text">
            {!stable ? (
              fa ? 'ناپایدار · مکانیزم تکیه‌گاهی' : 'Unstable Mechanism'
            ) : passed ? (
              fa ? (
                <>
                  پذیرفته‌شده · خیز{' '}
                  <tspan direction="ltr" unicodeBidi="isolate">{evaluation.maxDisp_mm} mm</tspan>
                </>
              ) : (
                `Passed · δ = ${evaluation.maxDisp_mm} mm`
              )
            ) : fa ? (
              <>
                نیاز به اصلاح · خیز{' '}
                <tspan direction="ltr" unicodeBidi="isolate">{evaluation.maxDisp_mm} mm</tspan>
              </>
            ) : (
              `Needs revision · δ = ${evaluation.maxDisp_mm} mm`
            )}
          </text>
        </g>
      </svg>
    </div>
  );
}

export function PedestrianBridgeCapstone({
  langMode,
  cityStore,
  onUpdateCityStore,
  onGoToCity,
  onOpenInFrame2D,
}: PedestrianBridgeCapstoneProps) {
  const owner = useJourneyOwner();
  const fa = langMode !== 'en';
  const i = fa ? 0 : 1;
  const t = (a: string, b: string) => (fa ? a : b);
  const n = (v: number) => v.toLocaleString(fa ? 'fa-IR' : 'en');

  const [config, setConfig] = useState<BridgeDesignConfig>(
    () => cityStore.savedBridge?.config ?? DEFAULT_BRIDGE_DESIGN
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const lastSavedAtRef = useRef<string | null>(cityStore.savedBridge?.savedAt ?? null);

  useEffect(() => {
    const incomingSavedAt = cityStore.savedBridge?.savedAt ?? null;
    if (incomingSavedAt && incomingSavedAt !== lastSavedAtRef.current && cityStore.savedBridge?.config) {
      lastSavedAtRef.current = incomingSavedAt;
      setConfig(cityStore.savedBridge.config);
    }
  }, [cityStore.savedBridge]);

  const evaluation = useMemo(() => evaluatePedestrianBridgeDesign(config), [config]);

  const handleSaveToCity = () => {
    const res = savePassedBridgeToCity(cityStore, evaluation);
    if (!res.saved) return;
    lastSavedAtRef.current = res.store.savedBridge?.savedAt ?? null;
    saveCityStore(res.store, owner);
    onUpdateCityStore(res.store);
    setSavedNotice(
      t(
        'پل عابر ۱۲ متری در «شهر شخصی من» ساخته و ذخیره شد! پس از بازگشت یا بارگذاری مجدد هم پابرجا می‌ماند.',
        'Your 12 m pedestrian bridge has been built and saved in My Personal City! It persists across reloads.'
      )
    );
  };

  const handleOpenInFrame2D = () => {
    // Also persist as draft so even a refresh keeps the imported pedestrian bridge model intact
    saveFrame2DDraft(evaluation.model, evaluation.model.id);
    if (onOpenInFrame2D) {
      onOpenInFrame2D(evaluation.model);
      return;
    }
    if (typeof window === 'undefined') return;
    window.history.pushState(null, '', '/calculators/frame_2d');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const isDefaultConfig =
    config.topology === DEFAULT_BRIDGE_DESIGN.topology &&
    config.supportConfig === DEFAULT_BRIDGE_DESIGN.supportConfig &&
    config.trussHeight_m === DEFAULT_BRIDGE_DESIGN.trussHeight_m &&
    config.deckProfileId === DEFAULT_BRIDGE_DESIGN.deckProfileId &&
    config.chordProfileId === DEFAULT_BRIDGE_DESIGN.chordProfileId;

  const showTrussControls = config.topology !== 'beam_only';

  return (
    <div className="trip-m6-capstone" data-testid="capstone-bridge-lab">
      {/* Educational Safety Disclaimer */}
      <div className="trip-m6-disclaimer" role="note" data-testid="bridge-safety-disclaimer">
        <ShieldAlert size={20} aria-hidden="true" />
        <p>{BRIDGE_CAPSTONE_SPEC.safetyDisclaimer[i]}</p>
      </div>

      {/* Main Split: Live 2D Solver Viewport + Interactive Engineering Controls */}
      <section className="trip-panel trip-m6-workbench">
        <div className="trip-m6-head">
          <div>
            <span className="trip-m6-kicker">
              <Wrench size={15} aria-hidden="true" />
              <span>{t('موتور محاسباتی واقعی 2D Frame DSM', 'Powered by Real 2D Frame DSM Solver')}</span>
            </span>
            <h2>{BRIDGE_CAPSTONE_SPEC.title[i]}</h2>
            <p>{BRIDGE_CAPSTONE_SPEC.brief[i]}</p>
          </div>
          <div className="trip-m6-head-actions">
            <button
              type="button"
              className="trip-m6-secondary-btn"
              onClick={onGoToCity}
            >
              <Building2 size={16} aria-hidden="true" />
              <span>{t('مشاهدهٔ شهر شخصی من', 'View My Personal City')}</span>
            </button>
            <button
              type="button"
              className="trip-m6-secondary-btn"
              data-testid="bridge-open-frame-2d"
              onClick={handleOpenInFrame2D}
            >
              <ArrowUpRight size={16} aria-hidden="true" />
              <span>{t('وارد کردن کامل به 2D Frame', 'Import Full Bridge to 2D Frame')}</span>
            </button>
            {!isDefaultConfig && (
              <button
                type="button"
                className="trip-m6-secondary-btn"
                data-testid="bridge-reset-default"
                onClick={() => {
                  setSavedNotice(null);
                  setConfig(DEFAULT_BRIDGE_DESIGN);
                }}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>{t('بازنشانی', 'Reset')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Live 2D Structural Model Preview */}
        <BridgeStructuralSvg evaluation={evaluation} fa={fa} />

        {/* Live Solver Telemetry Strip */}
        <div className="trip-m6-kpi-grid" data-testid="bridge-telemetry">
          <div className={`trip-m6-kpi${evaluation.stable ? (evaluation.deflectionOk ? ' ok' : ' bad') : ' bad'}`}>
            <span className="trip-m6-kpi-label">
              <Ruler size={14} aria-hidden="true" />
              <span>{t('بیشینه تغییرمکان (خیز)', 'Max Deflection')}</span>
            </span>
            <strong className="tabular-nums" dir="ltr" data-testid="bridge-kpi-disp">
              {evaluation.stable ? `${evaluation.maxDisp_mm} mm` : '—'}
            </strong>
            <small className="tabular-nums">
              {fa ? (
                <>حد مجاز: <bdi dir="ltr">{BRIDGE_CAPSTONE_SPEC.maxDeflection_mm} mm (L/400)</bdi></>
              ) : (
                `Limit: ${BRIDGE_CAPSTONE_SPEC.maxDeflection_mm} mm (L/400)`
              )}
            </small>
          </div>

          <div className={`trip-m6-kpi${evaluation.massOk ? ' ok' : ' bad'}`}>
            <span className="trip-m6-kpi-label">
              <Scale size={14} aria-hidden="true" />
              <span>{t('جرم مصالح فولادی', 'Structural Steel Mass')}</span>
            </span>
            <strong className="tabular-nums" dir="ltr" data-testid="bridge-kpi-mass">
              {evaluation.steelMass_kg} kg
            </strong>
            <small className="tabular-nums">
              {fa ? (
                <>سقف مصالح: <bdi dir="ltr">{n(BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg)} kg</bdi></>
              ) : (
                `Budget: ${BRIDGE_CAPSTONE_SPEC.maxSteelMass_kg} kg`
              )}
            </small>
          </div>

          <div className={`trip-m6-kpi${evaluation.stable ? (evaluation.stressOk ? ' ok' : ' bad') : ' bad'}`}>
            <span className="trip-m6-kpi-label">
              <Info size={14} aria-hidden="true" />
              <span>{t('بیشینه تنش الاستیک', 'Peak Elastic Stress')}</span>
            </span>
            <strong className="tabular-nums" dir="ltr" data-testid="bridge-kpi-stress">
              {evaluation.stable ? `${evaluation.maxStress_MPa} MPa (${evaluation.maxUtilizationPct}%)` : '—'}
            </strong>
            <small className="tabular-nums">
              {fa ? (
                <>سقف آموزشی: <bdi dir="ltr">180 MPa (75% fy)</bdi></>
              ) : (
                'Limit: 180 MPa (75% fy)'
              )}
            </small>
          </div>

          <div className="trip-m6-kpi neutral">
            <span className="trip-m6-kpi-label">
              <span>{t('واکنش‌های قائم تکیه‌گاه‌ها', 'Vertical Reactions')}</span>
            </span>
            <strong className="tabular-nums" dir="ltr">
              {evaluation.stable
                ? `RA=${evaluation.reactionLeft_kN} · RB=${evaluation.reactionRight_kN} kN`
                : t('مکانیزم ناپایدار', 'Unstable')}
            </strong>
            <small className="tabular-nums">
              {fa ? (
                <>بار کل قائم: <bdi dir="ltr">70 kN</bdi></>
              ) : (
                'Total vertical load = 70 kN'
              )}
            </small>
          </div>
        </div>

        {/* Interactive Design Controls */}
        <div className="trip-m6-controls">
          <div className="trip-m6-control-group">
            <h3>{t('۱. سیستم سازه‌ای پل', '1. Structural Topology')}</h3>
            <div className="trip-m6-option-grid three">
              {BRIDGE_TOPOLOGY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`trip-m6-choice${config.topology === opt.id ? ' active' : ''}`}
                  aria-pressed={config.topology === opt.id}
                  data-testid={`bridge-topo-${opt.id}`}
                  onClick={() => {
                    setSavedNotice(null);
                    setConfig((prev) => ({ ...prev, topology: opt.id }));
                  }}
                >
                  <strong>{opt.label[i]}</strong>
                  <small>{opt.hint[i]}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="trip-m6-control-group">
            <h3>{t('۲. شرایط تکیه‌گاهی (کنترل پایداری)', '2. Support Conditions (Stability Check)')}</h3>
            <div className="trip-m6-option-grid two">
              {BRIDGE_SUPPORT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`trip-m6-choice${config.supportConfig === opt.id ? ' active' : ''}`}
                  aria-pressed={config.supportConfig === opt.id}
                  data-testid={`bridge-support-${opt.id}`}
                  onClick={() => {
                    setSavedNotice(null);
                    setConfig((prev) => ({ ...prev, supportConfig: opt.id }));
                  }}
                >
                  <strong>{opt.label[i]}</strong>
                  <small>{opt.hint[i]}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="trip-m6-control-row">
            <div className="trip-m6-control-group">
              <h3>{t('۳. مقطع تیر عرشه (فولاد ST37)', '3. Deck Beam Section')}</h3>
              <div className="trip-m6-chip-row">
                {BRIDGE_DECK_SECTIONS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    className={`trip-m6-chip${config.deckProfileId === sec.id ? ' active' : ''}`}
                    aria-pressed={config.deckProfileId === sec.id}
                    data-testid={`bridge-deck-${sec.id}`}
                    onClick={() => {
                      setSavedNotice(null);
                      setConfig((prev) => ({ ...prev, deckProfileId: sec.id }));
                    }}
                  >
                    <span dir="ltr">{sec.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {showTrussControls && (
              <>
                <div className="trip-m6-control-group">
                  <h3>{t('۴. مقطع اعضای خرپا / مهار', '4. Truss / Bracing Section')}</h3>
                  <div className="trip-m6-chip-row">
                    {BRIDGE_CHORD_SECTIONS.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        className={`trip-m6-chip${config.chordProfileId === sec.id ? ' active' : ''}`}
                        aria-pressed={config.chordProfileId === sec.id}
                        data-testid={`bridge-chord-${sec.id}`}
                        onClick={() => {
                          setSavedNotice(null);
                          setConfig((prev) => ({ ...prev, chordProfileId: sec.id }));
                        }}
                      >
                        <span dir="ltr">{sec.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="trip-m6-control-group">
                  <h3>{t('۵. ارتفاع خرپا (H)', '5. Truss Height (H)')}</h3>
                  <div className="trip-m6-chip-row">
                    {BRIDGE_HEIGHT_OPTIONS.map((h) => (
                      <button
                        key={h}
                        type="button"
                        className={`trip-m6-chip${config.trussHeight_m === h ? ' active' : ''}`}
                        aria-pressed={config.trussHeight_m === h}
                        data-testid={`bridge-height-${h}`}
                        onClick={() => {
                          setSavedNotice(null);
                          setConfig((prev) => ({ ...prev, trussHeight_m: h }));
                        }}
                      >
                        <span dir="ltr">{h.toFixed(1)} m</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Explicit Accept / Reject / Unstable Engineering Verdict */}
        <div
          className={`trip-m6-verdict ${evaluation.status}`}
          role="status"
          data-testid="bridge-verdict-box"
        >
          <div className="trip-m6-verdict-head">
            {evaluation.passed ? (
              <CircleCheckBig size={21} aria-hidden="true" />
            ) : (
              <AlertTriangle size={21} aria-hidden="true" />
            )}
            <strong>
              {evaluation.status === 'unstable'
                ? t('نتیجهٔ تحلیل: سازه ناپایدار (مکانیزم)', 'Verdict: Unstable Mechanism')
                : evaluation.passed
                  ? t('طرح آموزشی پذیرفته شد! آمادهٔ ساخت در شهر شخصی تو', 'Educational Design Passed! Ready to Build in Your Personal City')
                  : t('طرح آموزشی رد شد — دلایل فنی را بررسی و اصلاح کن', 'Educational Design Rejected — Review Technical Reasons')}
            </strong>
          </div>
          <ul>
            {(fa ? evaluation.reasonsFa : evaluation.reasonsEn).map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>

          <div className="trip-m6-verdict-actions">
            <button
              type="button"
              className="trip-primary"
              disabled={!evaluation.passed}
              data-testid="save-bridge-to-city-btn"
              onClick={handleSaveToCity}
            >
              <Check size={18} aria-hidden="true" />
              <span>
                {cityStore.savedBridge
                  ? t('به‌روزرسانی و ذخیرهٔ پل در شهر شخصی من', 'Update & Save Bridge in My City')
                  : t('ساخت و ذخیرهٔ پل در شهر شخصی من', 'Build & Save Bridge in My City')}
              </span>
            </button>

            {cityStore.savedBridge && (
              <button
                type="button"
                className="trip-m6-secondary-btn"
                data-testid="go-to-built-city-btn"
                onClick={onGoToCity}
              >
                <Building2 size={16} aria-hidden="true" />
                <span>{t('دیدن پل ساخته‌شده در شهر', 'See Built Bridge in City')}</span>
              </button>
            )}
          </div>

          {savedNotice && (
            <p className="trip-m6-saved-toast" data-testid="bridge-saved-toast">
              <CircleCheckBig size={16} aria-hidden="true" />
              <span>{savedNotice}</span>
            </p>
          )}
        </div>

        {/* Explicit Engineering Assumptions & Units */}
        <details className="trip-m6-assumptions" open>
          <summary>
            <Info size={16} aria-hidden="true" />
            <span>{t('فرضیات مدل، بارها، واحدهای SI و دامنهٔ اعتبار تحلیل', 'Model Assumptions, Loads, SI Units & Analysis Scope')}</span>
          </summary>
          <ul>
            {BRIDGE_CAPSTONE_SPEC.assumptions.map((pair, idx) => (
              <li key={idx}>{pair[i]}</li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
