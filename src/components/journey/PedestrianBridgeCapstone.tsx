import { BridgeLandscape } from './BridgeLandscape';
import { useJourneyOwner } from './useJourneyOwner';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  ArrowUp,
  Building2,
  Check,
  CircleCheckBig,
  Info,
  RotateCcw,
  Ruler,
  Scale,
  ShieldAlert,
  Activity,
  Eye,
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
  const [showDeflection, setShowDeflection] = useState(true);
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
        className="trip-m6-bridge-svg"
      >
        <BridgeLandscape />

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
            y={udlBandY - 36}
            width="158"
            height="30"
            rx="5"
            className="trip-m6-svg-pill-bg"
          />
          <text
            x={toX(0.35) + 79}
            y={udlBandY - 14}
            textAnchor="middle"
            fontSize="21"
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
            y={pointLoadTopY - 10}
            width="124"
            height="30"
            rx="5"
            className="trip-m6-svg-pill-bg"
          />
          <text
            x={toX(6) + 72}
            y={pointLoadTopY + 12}
            textAnchor="middle"
            fontSize="21"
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
              strokeWidth={isDeck ? 7 : 5}
              strokeLinecap="round"
              strokeOpacity={stable ? 0.92 : 0.48}
            />
          );
        })}

        {/* Real Magnified Deflected Curve from solveFrame2D Stations (deck + entire truss coherently!) */}
        {showDeflection && stable && solve.ok && dispScalePxPerM > 0 && solve.memberResults.map((mr) => {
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
              strokeWidth={isDeck ? 4 : 2.5}
              strokeDasharray={isDeck ? '10 5' : '6 4'}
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
                <path d={`M${cx - 6} ${cy + 8} l12 12 m0 -12 l-12 12`} stroke="#ff8595" strokeWidth="4" />
              )}
              <circle cx={cx} cy={cy} r="5.5" className="trip-m6-node-dot" strokeWidth="2.2" />
            </g>
          );
        })}

      </svg>
      <div className="trip-m6-overlay">
        <span className={`trip-m6-signal ${evaluation.status}`} role="status">
          {passed ? <CircleCheckBig size={17}/> : <AlertTriangle size={17}/>}
          {!stable ? (fa ? 'ناپایدار' : 'Unstable') : passed ? (fa ? 'پذیرفته شد' : 'Passed') : (fa ? 'نیاز به اصلاح' : 'Revise')}
        </span>
        <button type="button" disabled={!stable} aria-pressed={showDeflection && stable}
          onClick={() => setShowDeflection(v => !v)}>
          <Eye size={16}/> {fa ? 'خیز بزرگ‌نمایی‌شده' : 'Magnified deflection'}
        </button>
      </div>
    </div>
  );
}

function BridgeReadings({ result, fa }: { result: BridgeEvaluationResult; fa: boolean }) {
  const spec = BRIDGE_CAPSTONE_SPEC;
  const readings = [
    { icon: Ruler, title: fa ? 'خیز' : 'Deflection', id: 'disp', value: result.stable ? result.maxDisp_mm : null,
      unit: 'mm', limit: spec.maxDeflection_mm, ok: result.deflectionOk },
    { icon: Scale, title: fa ? 'جرم فولاد' : 'Mass', id: 'mass', value: result.steelMass_kg,
      unit: 'kg', limit: spec.maxSteelMass_kg, ok: result.massOk },
    { icon: Activity, title: fa ? 'تنش' : 'Stress', id: 'stress', value: result.stable ? result.maxStress_MPa : null,
      unit: 'MPa', limit: spec.steelFy_MPa * spec.maxStressUtilizationPct / 100, ok: result.stressOk },
  ];
  return (
    <div className="trip-m6-kpi-grid" data-testid="bridge-telemetry">
      {readings.map(({ icon: Icon, title, id, value, unit, limit, ok }) => (
        <div key={id} className="trip-m6-reading" data-check={value === null ? 'none' : ok ? 'pass' : 'fail'}>
          <span><Icon size={16}/>{title}</span>
          <strong dir="ltr" data-testid={`bridge-kpi-${id}`}>{value === null ? '—' : <>{value} <small>{unit}</small></>}</strong>
          <div className="trip-m6-gauge" aria-hidden="true"><i style={{width: `${Math.min(100, (value ?? 0) * 100 / limit)}%`}}/></div>
          <small>{value !== null && (ok ? <Check size={14}/> : <AlertTriangle size={14}/>)}
            {fa ? 'حد' : 'Max'} <bdi>{limit}</bdi>
          </small>
        </div>
      ))}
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

  const previewRef = useRef<HTMLDivElement>(null);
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
    if (!saveCityStore(res.store, owner)) {
      setSavedNotice(t('ذخیره انجام نشد. فضای مرورگر را بررسی کن.', 'Save failed. Check your browser storage.'));
      return;
    }
    lastSavedAtRef.current = res.store.savedBridge?.savedAt ?? null;
    onUpdateCityStore(res.store);
    setSavedNotice(t('پل در شهر تو ذخیره شد.', 'Bridge saved to your city.'));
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
      <section className="trip-m6-workbench">
        <div className="trip-m6-preview" ref={previewRef} tabIndex={-1}>
          <div className="trip-m6-card">
            <div className="trip-m6-head">
              <h2>{t('پل عابر ۱۲ متری', '12 m footbridge')}</h2>
              <button type="button" data-testid="bridge-open-frame-2d" onClick={handleOpenInFrame2D}
                aria-label={t('باز کردن طرح در قاب دوبعدی', 'Open design in 2D Frame')} dir="ltr">
                2D Frame <ArrowUpRight size={17}/>
              </button>
            </div>
            <BridgeStructuralSvg evaluation={evaluation} fa={fa}/>
            <BridgeReadings result={evaluation} fa={fa}/>
            <details className="trip-m6-assumptions">
              <summary><Info size={17}/>{t('بارگذاری، واکنش‌ها و فرضیات', 'Loads, reactions & assumptions')}</summary>
              <p>{BRIDGE_CAPSTONE_SPEC.brief[i]}</p>
              {evaluation.stable && <p>{t('واکنش‌های قائم', 'Vertical reactions')}{' '}
                <bdi dir="ltr">RA = {evaluation.reactionLeft_kN} kN · RB = {evaluation.reactionRight_kN} kN</bdi>
              </p>}
              <ul>{BRIDGE_CAPSTONE_SPEC.assumptions.map(([f, e]) => <li key={e}>{fa ? f : e}</li>)}</ul>
            </details>
          </div>
          <div className="trip-m6-disclaimer" role="note" data-testid="bridge-safety-disclaimer">
            <ShieldAlert size={18} aria-hidden="true"/>
            <span>{t('تحلیل آموزشی است و ایمنی ساخت را تأیید نمی‌کند.', 'For learning only. This analysis does not certify construction safety.')}</span>
          </div>
        </div>
        <div className="trip-m6-controls trip-m6-card">
          <div className="trip-m6-head">
            <h2>{t('طرح پل', 'Design')}</h2>
            <button type="button" data-testid="bridge-reset-default" disabled={isDefaultConfig}
              onClick={() => { setSavedNotice(null); setConfig(DEFAULT_BRIDGE_DESIGN); }}>
              <RotateCcw size={16}/>{t('بازنشانی', 'Reset')}
            </button>
          </div>
          <div className="trip-m6-control-group">
            <h3>{t('سیستم سازه‌ای', 'Structural system')}</h3>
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
                  <svg viewBox="0 0 84 32" width="70" height="32" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <path d="M2 25h80M7 25l-4 6h8zM77 25l-4 6h8z"/>
                    {opt.id === 'king_post' && <path d="M7 25L42 4l35 21M42 4v21"/>}
                    {opt.id === 'pratt_truss' && <path d="M7 25L24 6h36l17 19M24 25V6l18 19L60 6v19M42 6v19"/>}
                  </svg>
                  <span>{opt.id === 'beam_only' ? t('تیر ساده', 'Beam') : opt.id === 'king_post' ? t('مهار میانی', 'King post') : t('خرپای پرت', 'Pratt truss')}</span>
                </button>
              ))}
            </div>
            <p className="trip-m6-hint">{BRIDGE_TOPOLOGY_OPTIONS.find(opt => opt.id === config.topology)?.hint[i]}</p>
          </div>

          <div className="trip-m6-control-group">
            <h3>{t('تکیه‌گاه‌ها', 'Supports')}</h3>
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
                  {opt.label[i].split(' (')[0]}
                </button>
              ))}
            </div>
            <p className="trip-m6-hint">{BRIDGE_SUPPORT_OPTIONS.find(opt => opt.id === config.supportConfig)?.hint[i]}</p>
          </div>

          <div className="trip-m6-control-row">
            <div className="trip-m6-control-group">
              <h3>{t('مقطع عرشه (ST37)', 'Deck section (ST37)')}</h3>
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
                  <h3>{t('مقطع خرپا یا مهار', 'Truss or bracing section')}</h3>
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
                  <h3>{t('ارتفاع سازه', 'Height')}</h3>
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

          {/* Explicit Accept / Reject / Unstable Engineering Verdict */}
          <div
            className={`trip-m6-verdict ${evaluation.status}`}
            role="status"
            data-testid="bridge-verdict-box"
          >
            <details>
              <summary>
                {evaluation.passed ? <CircleCheckBig size={21}/> : <AlertTriangle size={21}/>}
                {evaluation.passed ? t('آمادهٔ ساخت در شهر', 'Ready to build') : evaluation.stable
                  ? t('چطور طرح را اصلاح کنم؟', 'How can I improve the design?') : t('چرا پل ناپایدار است؟', 'Why is the bridge unstable?')}
              </summary>
              <ul>{(fa ? evaluation.reasonsFa : evaluation.reasonsEn).map(reason => <li key={reason}>{reason}</li>)}</ul>
              <p>{BRIDGE_CAPSTONE_SPEC.safetyDisclaimer[i]}</p>
            </details>
            <button type="button" className="trip-m6-jump" onClick={() => {
              previewRef.current?.focus({ preventScroll: true });
              previewRef.current?.scrollIntoView({ block: 'start' });
            }}>
              <ArrowUp size={16}/>{t('دیدن نتیجهٔ تحلیل', 'Review analysis')}
            </button>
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
                    ? t('به‌روزرسانی پل', 'Update bridge')
                    : t('ساخت پل در شهر من', 'Build in my city')}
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
                  <span>{t('دیدن پل در شهر', 'View in city')}</span>
                </button>
              )}
            </div>

            {savedNotice && (
              <p className="trip-m6-saved-toast" data-testid="bridge-saved-toast">
                <span>{savedNotice}</span>
              </p>
            )}
          </div>

        </div>
      </section>
    </div>
  );
}
