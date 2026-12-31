import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Copy,
  RotateCcw,
} from 'lucide-react';
import type { LangMode } from '../../contracts/app';
import type { SpecialStructuresModeId } from '../../contracts/calculator_modes';
import {
  CAPSTONE_MISSING_DATA,
  CAPSTONE_RUBRIC,
  DEFAULT_STRAIT_SITE,
  evaluateCoastalCrossingCapstone,
  type CrossingOptionId,
  type StraitSiteInput,
} from '../../lib/special_structures/coastal_crossing_capstone';

const CAPSTONE_STORAGE_KEY = 'fac11_capstone_brief_v1';

interface SavedCapstoneState {
  selectedOption: CrossingOptionId;
  maxGrade_pct: number;
  navClearance_m: number;
  navDepth_m: number;
  checkedMissingIds: string[];
  checkedRubricIds: string[];
  rationale: string;
}

const DEFAULT_SAVED_STATE: SavedCapstoneState = {
  selectedOption: 'hybrid',
  maxGrade_pct: DEFAULT_STRAIT_SITE.maxGrade_pct,
  navClearance_m: DEFAULT_STRAIT_SITE.navClearance_m,
  navDepth_m: DEFAULT_STRAIT_SITE.navDepth_m,
  checkedMissingIds: [],
  checkedRubricIds: [],
  rationale: '',
};

function readSavedCapstoneState(): SavedCapstoneState {
  if (typeof window === 'undefined') return DEFAULT_SAVED_STATE;
  try {
    const raw = window.localStorage.getItem(CAPSTONE_STORAGE_KEY);
    if (!raw) return DEFAULT_SAVED_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedCapstoneState>;
    const validOption: CrossingOptionId =
      parsed.selectedOption === 'bridge' ||
      parsed.selectedOption === 'tunnel' ||
      parsed.selectedOption === 'hybrid'
        ? parsed.selectedOption
        : DEFAULT_SAVED_STATE.selectedOption;
    return {
      selectedOption: validOption,
      maxGrade_pct:
        typeof parsed.maxGrade_pct === 'number' && Number.isFinite(parsed.maxGrade_pct)
          ? Math.min(5.5, Math.max(2.5, parsed.maxGrade_pct))
          : DEFAULT_SAVED_STATE.maxGrade_pct,
      navClearance_m:
        typeof parsed.navClearance_m === 'number' && Number.isFinite(parsed.navClearance_m)
          ? Math.min(60, Math.max(35, parsed.navClearance_m))
          : DEFAULT_SAVED_STATE.navClearance_m,
      navDepth_m:
        typeof parsed.navDepth_m === 'number' && Number.isFinite(parsed.navDepth_m)
          ? Math.min(24, Math.max(14, parsed.navDepth_m))
          : DEFAULT_SAVED_STATE.navDepth_m,
      checkedMissingIds: Array.isArray(parsed.checkedMissingIds)
        ? parsed.checkedMissingIds.filter((x): x is string => typeof x === 'string')
        : [],
      checkedRubricIds: Array.isArray(parsed.checkedRubricIds)
        ? parsed.checkedRubricIds.filter((x): x is string => typeof x === 'string')
        : [],
      rationale: typeof parsed.rationale === 'string' ? parsed.rationale : '',
    };
  } catch {
    return DEFAULT_SAVED_STATE;
  }
}

const LESSON_LABELS: Record<string, { code: string; fa: string; en: string }> = {
  f11_bridges: { code: 'CE-991', fa: 'پل‌ها و بار متحرک', en: 'Bridges' },
  f11_bridge_design: { code: 'CE-992', fa: 'طراحی عرشه و شالوده', en: 'Bridge Design' },
  f11_tunnels: { code: 'CE-993', fa: 'تونل‌ها و زمین', en: 'Tunnels' },
  f11_underground: { code: 'CE-998', fa: 'سازه‌های زیرزمینی', en: 'Underground' },
  f11_offshore: { code: 'CE-996', fa: 'سازه‌های فراساحلی', en: 'Offshore' },
  f11_coastal: { code: 'CE-999', fa: 'مهندسی سواحل', en: 'Coastal' },
};

const OPTION_TABS: ReadonlyArray<{
  id: CrossingOptionId;
  shortFa: string;
  shortEn: string;
}> = [
  { id: 'bridge', shortFa: 'گزینه A · پل دریایی', shortEn: 'Option A · Bridge' },
  { id: 'tunnel', shortFa: 'گزینه B · تونل زیربستری', shortEn: 'Option B · Subsea Tunnel' },
  { id: 'hybrid', shortFa: 'گزینه C · ترکیبی پل–جزیره–تونل', shortEn: 'Option C · Hybrid Crossing' },
];

interface CoastalCrossingCapstoneStudioProps {
  langMode: LangMode;
  onOpenLesson: (lessonId: string) => void;
  onOpenCalculatorMode: (specialMode: SpecialStructuresModeId) => void;
}

export const CoastalCrossingCapstoneStudio: React.FC<CoastalCrossingCapstoneStudioProps> = ({
  langMode,
  onOpenLesson,
  onOpenCalculatorMode,
}) => {
  const isEn = langMode === 'en';
  const isRtl = langMode !== 'en';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const [saved, setSaved] = useState<SavedCapstoneState>(() => readSavedCapstoneState());
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'unavailable'>('idle');

  useEffect(() => {
    try {
      window.localStorage.setItem(CAPSTONE_STORAGE_KEY, JSON.stringify(saved));
      window.dispatchEvent(new Event('omran:cloud-local-changed'));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [saved]);

  useEffect(() => {
    const onCloudRestored = () => {
      setSaved(readSavedCapstoneState());
    };
    window.addEventListener('omran:cloud-state-restored', onCloudRestored);
    return () => window.removeEventListener('omran:cloud-state-restored', onCloudRestored);
  }, []);

  const siteInput: StraitSiteInput = useMemo(
    () => ({
      ...DEFAULT_STRAIT_SITE,
      maxGrade_pct: saved.maxGrade_pct,
      navClearance_m: saved.navClearance_m,
      navDepth_m: saved.navDepth_m,
    }),
    [saved.maxGrade_pct, saved.navClearance_m, saved.navDepth_m]
  );

  const evaluation = useMemo(() => evaluateCoastalCrossingCapstone(siteInput), [siteInput]);
  const activeOption = evaluation.options[saved.selectedOption];

  const rubricCheckedTotal = useMemo(
    () =>
      CAPSTONE_RUBRIC.reduce(
        (sum, item) => (saved.checkedRubricIds.includes(item.id) ? sum + item.weightPct : sum),
        0
      ),
    [saved.checkedRubricIds]
  );

  const toggleMissing = (id: string) => {
    setSaved((prev) => ({
      ...prev,
      checkedMissingIds: prev.checkedMissingIds.includes(id)
        ? prev.checkedMissingIds.filter((item) => item !== id)
        : [...prev.checkedMissingIds, id],
    }));
  };

  const toggleRubric = (id: string) => {
    setSaved((prev) => ({
      ...prev,
      checkedRubricIds: prev.checkedRubricIds.includes(id)
        ? prev.checkedRubricIds.filter((item) => item !== id)
        : [...prev.checkedRubricIds, id],
    }));
  };

  const resetSiteSliders = () => {
    setSaved((prev) => ({
      ...prev,
      maxGrade_pct: DEFAULT_STRAIT_SITE.maxGrade_pct,
      navClearance_m: DEFAULT_STRAIT_SITE.navClearance_m,
      navDepth_m: DEFAULT_STRAIT_SITE.navDepth_m,
    }));
  };

  const resetWorksheet = () => {
    setSaved(DEFAULT_SAVED_STATE);
    setCopiedState('idle');
  };

  const handleCopyBrief = async () => {
    const metricsSummary = activeOption.metrics
      .map((m) => `- ${isEn ? m.labelEn : m.labelFa}: ${m.valueSi}`)
      .join('\n');
    const missingSummary = CAPSTONE_MISSING_DATA.map((item) => {
      const checked = saved.checkedMissingIds.includes(item.id) ? '[x]' : '[ ]';
      return `${checked} ${isEn ? item.titleEn : item.titleFa}`;
    }).join('\n');
    const rubricSummary = CAPSTONE_RUBRIC.map((item) => {
      const checked = saved.checkedRubricIds.includes(item.id) ? '[x]' : '[ ]';
      return `${checked} ${isEn ? item.titleEn : item.titleFa} (${item.weightPct}%)`;
    }).join('\n');

    const text = isEn
      ? [
          `CE-990 Coastal City Strait Crossing Brief (1,400 m Strait)`,
          `Selected Alternative: ${activeOption.titleEn}`,
          `Assumptions: g_max = ${siteInput.maxGrade_pct.toFixed(1)}%, H_nav = ${siteInput.navClearance_m.toFixed(0)} m, d_nav = ${siteInput.navDepth_m.toFixed(0)} m`,
          `SI Screening Metrics:\n${metricsSummary}`,
          `Incomplete Site Data Addressed:\n${missingSummary}`,
          `Self-Check Rubric (${rubricCheckedTotal}/100):\n${rubricSummary}`,
          `Engineering Justification:\n${saved.rationale.trim() || '(Not yet written)'}`,
        ].join('\n\n')
      : [
          `گزارش پروژه پایانی CE-990 — اتصال دو بخش شهر ساحلی (تنگه ۱٬۴۰۰ متر)`,
          `گزینه منتخب: ${activeOption.titleFa}`,
          `فرض‌های کلیدی: g_max = ${siteInput.maxGrade_pct.toFixed(1)}%, H_nav = ${siteInput.navClearance_m.toFixed(0)} m, d_nav = ${siteInput.navDepth_m.toFixed(0)} m`,
          `محاسبات غربالگری SI:\n${metricsSummary}`,
          `برخورد با داده‌های ناقص سایت:\n${missingSummary}`,
          `خودارزیابی معیار نمره‌دهی (${rubricCheckedTotal}/100):\n${rubricSummary}`,
          `استدلال انتخاب مهندسی:\n${saved.rationale.trim() || '(هنوز ثبت نشده است)'}`,
        ].join('\n\n');

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        setCopiedState('copied');
        window.setTimeout(() => setCopiedState('idle'), 2600);
      } else {
        setCopiedState('unavailable');
      }
    } catch {
      setCopiedState('unavailable');
    }
  };

  // Dynamic SVG Profile Geometry (viewBox 0 0 640 230)
  // Sea level y = 112. Depth mapping: dNav (14..24 m) -> seabed channel y = 112 + dNav * 2.1
  const swlY = 112;
  const channelBedY = Math.round(swlY + siteInput.navDepth_m * 2.15); // ~142..164
  const clayBottomY = Math.min(200, channelBedY + 22);
  // Bridge clearance mapping: Hnav (35..60 m) -> deckY = swlY - Hnav * 1.15
  const bridgeDeckY = Math.max(38, Math.round(swlY - siteInput.navClearance_m * 1.12));
  const bridgePylonTopY = Math.max(12, bridgeDeckY - 26);
  // Tunnel crown & invert below channelBedY
  const tunnelCrownY = Math.min(182, channelBedY + 13);
  const tunnelInvertY = Math.min(198, tunnelCrownY + 15);
  // Hybrid immersed box sits right under seabed with ~3 m armor cover
  const hybridTubeTopY = Math.min(176, channelBedY + 6);
  const hybridTubeBotY = Math.min(190, hybridTubeTopY + 12);

  return (
    <div
      data-testid="fac11-capstone-studio"
      className="pt-6 border-t border-[#647783]/20 dark:border-[#243B4E] space-y-5"
    >
      {/* Header & Site Constraints Strip (zero static pill capsules) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#476177] dark:text-[#9CB2C2]">
          <span className="font-bold text-violet-700 dark:text-violet-300">
            {isEn ? 'Capstone Project · CE-990' : 'پروژهٔ پایانی دانشکده · CE-990'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {isEn
              ? 'Strait Width 1,400 m'
              : 'عرض تنگه ۱٬۴۰۰ متر'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {isEn
              ? 'Shipping Channel 320 m'
              : 'کانال کشتی‌رانی ۳۲۰ متر'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {isEn
              ? '12 m Soft Clay over Fractured Limestone (3 Boreholes Only)'
              : '۱۲ متر رس نرم روی آهک درزه‌دار (تنها ۳ گمانه)'}
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-extrabold text-[#102B42] dark:text-white leading-snug">
          {isEn
            ? 'Coastal City Strait Crossing: Bridge, Subsea Tunnel, or Hybrid?'
            : 'اتصال دو بخش یک شهر ساحلی: پل دریایی، تونل زیربستری یا راه‌حل ترکیبی؟'}
        </h3>

        <p className="text-xs sm:text-sm text-[#476177] dark:text-[#B4CCDF] leading-relaxed max-w-4xl">
          {isEn
            ? 'Connect the historic West Old-Town (sandy beach, low skyline) to the East Port & Airport across a 1,400 m navigable strait (wind 42 m/s, design wave H = 4.5 m, T = 9.0 s). Compare the schematic profiles, test SI sensitivity, account for missing site data, and write a defensible engineering justification.'
            : 'دو بخش یک شهر ساحلی — بافت قدیمی و ساحل ماسه‌ای غرب تا بندر و فرودگاه شرق — باید از روی تنگهٔ قابل کشتی‌رانی ۱٬۴۰۰ متری (باد ۴۲ m/s، موج طرح H = 4.5 m و T = 9.0 s) به هم متصل شوند. مقاطع شماتیک را بسنج، حساسیت محاسبهٔ SI را بررسی کن، داده‌های ناقص سایت را لحاظ کن و انتخاب مهندسی قابل‌دفاع بنویس.'}
        </p>
      </div>

      {/* 3-Option Segmented Selector */}
      <div
        role="tablist"
        aria-label={isEn ? 'Crossing Alternatives' : 'گزینه‌های عبور از تنگه'}
        className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-xl bg-[#EFF3F7] dark:bg-[#0B1722] border border-[#647783]/18 dark:border-[#243B4E]"
      >
        {OPTION_TABS.map((tab) => {
          const isSelected = saved.selectedOption === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              data-testid={`capstone-option-${tab.id}`}
              onClick={() => setSaved((prev) => ({ ...prev, selectedOption: tab.id }))}
              className={`min-h-11 px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer text-center ${
                isSelected
                  ? 'bg-white dark:bg-[#173046] text-[#102B42] dark:text-white shadow-xs border border-[#0065CF]/35 dark:border-[#60A5FA]/45'
                  : 'text-[#476177] dark:text-[#9CB2C2] hover:text-[#102B42] dark:hover:text-white border border-transparent'
              }`}
            >
              {isEn ? tab.shortEn : tab.shortFa}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Interactive Sandbox: Schematic Profile Stage + SI Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left/Top Visual Stage (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0A1520] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="text-sm font-extrabold text-[#102B42] dark:text-white">
              {isEn ? activeOption.titleEn : activeOption.titleFa}
            </div>
            <p className="text-xs text-[#476177] dark:text-[#B4CCDF]">
              {isEn ? activeOption.subtitleEn : activeOption.subtitleFa}
            </p>
          </div>

          {/* Interactive Schematic Cross-Section SVG (wrapped in dir="ltr") */}
          <div dir="ltr" className="w-full overflow-hidden rounded-xl border border-[#647783]/18 dark:border-[#243B4E] bg-white dark:bg-[#071019]">
            <svg
              viewBox="0 0 640 230"
              className="w-full h-auto block"
              role="img"
              aria-label={
                isEn
                  ? `Schematic longitudinal profile of ${activeOption.titleEn} across 1400 m coastal strait`
                  : `مقطع شماتیک طولی ${activeOption.titleFa} در عرض تنگه ۱۴۰۰ متری`
              }
            >
              {/* Sky backdrop */}
              <rect x="0" y="0" width="640" height={swlY} className="fill-[#f8fafc] dark:fill-[#091522]" />

              {/* Sea Water Body */}
              <rect
                x="78"
                y={swlY}
                width="484"
                height={channelBedY - swlY + 8}
                className="fill-[#e0f2fe] dark:fill-[#0c2d48]"
              />

              {/* Still Water Level (SWL) dashed line */}
              <line
                x1="78"
                y1={swlY}
                x2="562"
                y2={swlY}
                className="stroke-[#0284c7] dark:stroke-[#38bdf8]"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />

              {/* West & East Shorelines + Seabed Bathymetry */}
              <path
                d={`M 0 96 L 78 96 L 106 ${swlY + 18} L 235 ${swlY + 18} L 265 ${channelBedY} L 385 ${channelBedY} L 415 ${swlY + 18} L 536 ${swlY + 18} L 562 96 L 640 96 L 640 ${clayBottomY} L 0 ${clayBottomY} Z`}
                className="fill-[#e2e8f0] dark:fill-[#1e293b] stroke-[#64748b] dark:stroke-[#475569]"
                strokeWidth="1.2"
              />

              {/* Fractured Limestone Bedrock Layer (Q ~ 4.0) */}
              <rect
                x="0"
                y={clayBottomY}
                width="640"
                height={230 - clayBottomY}
                className="fill-[#cbd5e1] dark:fill-[#0f172a]"
              />
              <line
                x1="0"
                y1={clayBottomY}
                x2="640"
                y2={clayBottomY}
                className="stroke-[#475569] dark:stroke-[#334155]"
                strokeWidth="1"
                strokeDasharray="6 3"
              />

              {/* Navigable Shipping Channel Band + Vessel Silhouette */}
              <rect
                x="265"
                y={swlY - 2}
                width="120"
                height={channelBedY - swlY + 2}
                className="fill-[#0284c7]/10 dark:fill-[#38bdf8]/12"
              />
              {/* Cargo vessel silhouette in shipping lane */}
              <path
                d={`M 304 ${swlY} L 310 ${swlY + 8} L 344 ${swlY + 8} L 350 ${swlY} Z`}
                className="fill-[#475569] dark:fill-[#94a3b8]"
              />
              <rect
                x="316"
                y={swlY - 12}
                width="18"
                height="12"
                className="fill-[#64748b] dark:fill-[#cbd5e1]"
              />
              <line
                x1="325"
                y1={swlY - 12}
                x2="325"
                y2={swlY - 26}
                className="stroke-[#64748b] dark:stroke-[#cbd5e1]"
                strokeWidth="1.5"
              />

              {/* Option-Specific Structural Geometry */}
              {saved.selectedOption === 'bridge' && (
                <g data-testid="svg-profile-bridge">
                  {/* Main cable-stayed pylons flanking shipping channel */}
                  <line
                    x1="248"
                    y1={bridgePylonTopY}
                    x2="248"
                    y2={clayBottomY + 8}
                    className="stroke-[#d97706] dark:stroke-[#fbbf24]"
                    strokeWidth="4"
                  />
                  <line
                    x1="402"
                    y1={bridgePylonTopY}
                    x2="402"
                    y2={clayBottomY + 8}
                    className="stroke-[#d97706] dark:stroke-[#fbbf24]"
                    strokeWidth="4"
                  />
                  {/* Fan stay cables */}
                  {[268, 288, 310, 224, 200].map((tx) => (
                    <line
                      key={`w-${tx}`}
                      x1="248"
                      y1={bridgePylonTopY + 5}
                      x2={tx}
                      y2={bridgeDeckY}
                      className="stroke-[#d97706]/70 dark:stroke-[#fbbf24]/70"
                      strokeWidth="1"
                    />
                  ))}
                  {[340, 362, 382, 426, 450].map((tx) => (
                    <line
                      key={`e-${tx}`}
                      x1="402"
                      y1={bridgePylonTopY + 5}
                      x2={tx}
                      y2={bridgeDeckY}
                      className="stroke-[#d97706]/70 dark:stroke-[#fbbf24]/70"
                      strokeWidth="1"
                    />
                  ))}
                  {/* Approach marine piers */}
                  {[130, 175, 475, 520].map((px) => (
                    <line
                      key={`pier-${px}`}
                      x1={px}
                      y1={bridgeDeckY + (px < 248 ? (248 - px) * 0.24 : (px - 402) * 0.24)}
                      x2={px}
                      y2={clayBottomY}
                      className="stroke-[#92400e] dark:stroke-[#f59e0b]"
                      strokeWidth="2.5"
                    />
                  ))}
                  {/* High-level deck + long inland ramps */}
                  <polyline
                    points={`18,95 92,95 248,${bridgeDeckY} 402,${bridgeDeckY} 556,95 622,95`}
                    fill="none"
                    className="stroke-[#d97706] dark:stroke-[#fbbf24]"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  {/* Clearance vertical arrow */}
                  <line
                    x1="364"
                    y1={bridgeDeckY + 3}
                    x2="364"
                    y2={swlY - 2}
                    className="stroke-[#e11d48] dark:stroke-[#fb7185]"
                    strokeWidth="1.3"
                    strokeDasharray="3 2"
                  />
                  <text
                    x="370"
                    y={Math.round((bridgeDeckY + swlY) / 2)}
                    className="fill-[#be123c] dark:fill-[#fda4af] text-[10px] font-bold font-mono"
                  >
                    H_nav = {siteInput.navClearance_m.toFixed(0)} m
                  </text>
                </g>
              )}

              {saved.selectedOption === 'tunnel' && (
                <g data-testid="svg-profile-tunnel">
                  {/* Full subsea tunnel tube + shore portals */}
                  <path
                    d={`M 26 96 L 84 96 L 195 ${tunnelCrownY} L 455 ${tunnelCrownY} L 556 96 L 614 96`}
                    fill="none"
                    className="stroke-[#2563eb] dark:stroke-[#60a5fa]"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M 26 96 L 84 96 L 195 ${tunnelCrownY} L 455 ${tunnelCrownY} L 556 96 L 614 96`}
                    fill="none"
                    className="stroke-white dark:stroke-[#0f172a]"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="6 5"
                  />
                  {/* Depth callout */}
                  <line
                    x1="366"
                    y1={swlY + 2}
                    x2="366"
                    y2={tunnelInvertY}
                    className="stroke-[#e11d48] dark:stroke-[#fb7185]"
                    strokeWidth="1.3"
                    strokeDasharray="3 2"
                  />
                  <text
                    x="372"
                    y={Math.round((swlY + tunnelInvertY) / 2 + 4)}
                    className="fill-[#be123c] dark:fill-[#fda4af] text-[10px] font-bold font-mono"
                  >
                    z = {activeOption.verticalDelta_m.toFixed(0)} m
                  </text>
                </g>
              )}

              {saved.selectedOption === 'hybrid' && (
                <g data-testid="svg-profile-hybrid">
                  {/* Low-level West coastal viaduct over shoal */}
                  {[115, 152, 188].map((px) => (
                    <line
                      key={`h-pier-${px}`}
                      x1={px}
                      y1={swlY - 14}
                      x2={px}
                      y2={clayBottomY}
                      className="stroke-[#059669] dark:stroke-[#34d399]"
                      strokeWidth="2.5"
                    />
                  ))}
                  {/* Armored Transition Island (with Hudson rock slope) */}
                  <polygon
                    points={`198,${swlY + 18} 214,${swlY - 12} 252,${swlY - 12} 266,${channelBedY} 198,${channelBedY}`}
                    className="fill-[#b45309]/45 dark:fill-[#f59e0b]/40 stroke-[#b45309] dark:stroke-[#fbbf24]"
                    strokeWidth="1.5"
                  />
                  {/* Viaduct -> Island Portal -> Immersed Tube -> East Shore */}
                  <path
                    d={`M 24 96 L 82 96 L 106 ${swlY - 14} L 224 ${swlY - 14} L 278 ${hybridTubeTopY + 5} L 420 ${hybridTubeTopY + 5} L 538 96 L 616 96`}
                    fill="none"
                    className="stroke-[#059669] dark:stroke-[#34d399]"
                    strokeWidth="5"
                    strokeLinejoin="round"
                  />
                  {/* Immersed concrete box outline under channel */}
                  <rect
                    x="276"
                    y={hybridTubeTopY}
                    width="146"
                    height={hybridTubeBotY - hybridTubeTopY}
                    rx="2"
                    className="fill-[#2563eb]/25 dark:fill-[#60a5fa]/30 stroke-[#2563eb] dark:stroke-[#60a5fa]"
                    strokeWidth="1.6"
                  />
                  <text
                    x="200"
                    y={swlY - 19}
                    className="fill-[#92400e] dark:fill-[#fcd34d] text-[9.5px] font-bold font-mono"
                  >
                    Island (M50)
                  </text>
                  <text
                    x="292"
                    y={hybridTubeBotY + 12}
                    className="fill-[#1d4ed8] dark:fill-[#93c5fd] text-[9.5px] font-bold font-mono"
                  >
                    Immersed Tube
                  </text>
                </g>
              )}

              {/* Compact Ground & Shore Labels */}
              <text x="10" y="88" className="fill-[#334155] dark:fill-[#cbd5e1] text-[10px] font-semibold">
                West Old-Town
              </text>
              <text x="556" y="88" className="fill-[#334155] dark:fill-[#cbd5e1] text-[10px] font-semibold">
                East Port
              </text>
              <text x="86" y={swlY + 11} className="fill-[#0369a1] dark:fill-[#7dd3fc] text-[9px] font-mono">
                SWL (0.0 m)
              </text>
              <text x="10" y={clayBottomY - 5} className="fill-[#475569] dark:fill-[#94a3b8] text-[9px] font-mono">
                Soft Clay (12 m)
              </text>
              <text x="10" y="220" className="fill-[#334155] dark:fill-[#cbd5e1] text-[9px] font-mono">
                Fractured Limestone (Q ~ 4.0 · 3 Boreholes)
              </text>
              <text x="488" y="220" className="fill-[#334155] dark:fill-[#cbd5e1] text-[9px] font-mono">
                d_nav = {siteInput.navDepth_m.toFixed(0)} m · W = 320 m
              </text>
            </svg>
          </div>

          {/* 3 Quantitative SI Screening Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {activeOption.metrics.map((metric) => (
              <div
                key={metric.id}
                data-testid={`capstone-metric-${metric.id}`}
                className="rounded-xl border border-[#647783]/18 dark:border-[#243B4E] bg-white dark:bg-[#102030] p-3 space-y-1"
              >
                <div className="text-[11px] font-semibold text-[#476177] dark:text-[#9CB2C2]">
                  {isEn ? metric.labelEn : metric.labelFa}
                </div>
                <div
                  dir="ltr"
                  className="text-sm sm:text-base font-extrabold font-mono-tabular text-[#102B42] dark:text-white"
                >
                  {metric.valueSi}
                </div>
                <p className="text-[11px] text-[#476177] dark:text-[#B4CCDF] leading-snug">
                  {isEn ? metric.noteEn : metric.noteFa}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right/Bottom Interactive Control & Link Deck (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0A1520] p-4 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#647783]/15 dark:border-[#243B4E] pb-2.5">
              <div className="text-xs sm:text-sm font-extrabold text-[#102B42] dark:text-white">
                {isEn ? 'SI Sensitivity Assumptions' : 'حساسیت فرض‌های مهندسی (SI)'}
              </div>
              <button
                type="button"
                onClick={resetSiteSliders}
                className="min-h-9 px-2.5 rounded-lg border border-[#647783]/22 dark:border-[#243B4E] text-[11px] font-bold text-[#476177] dark:text-[#B4CCDF] hover:text-[#102B42] dark:hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>{isEn ? 'Reset' : 'بازنشانی'}</span>
              </button>
            </div>

            {/* Slider 1: Maximum Roadway Grade */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor="capstone-grade-slider"
                  className="font-bold text-[#102B42] dark:text-[#E2EDF7]"
                >
                  {isEn ? 'Max Corridor Grade (g_max)' : 'حداکثر شیب طولی مسیر (g_max)'}
                </label>
                <span dir="ltr" className="font-mono-tabular font-extrabold text-[#0065CF] dark:text-[#8DCAFF] shrink-0">
                  {saved.maxGrade_pct.toFixed(1)} %
                </span>
              </div>
              <input
                id="capstone-grade-slider"
                type="range"
                min={2.5}
                max={5.5}
                step={0.5}
                value={saved.maxGrade_pct}
                onChange={(e) =>
                  setSaved((prev) => ({ ...prev, maxGrade_pct: Number(e.target.value) }))
                }
                className="w-full accent-[#0065CF] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#476177] dark:text-[#9CB2C2]" dir="ltr">
                <span>2.5% (Rail/Freight)</span>
                <span>4.0% (Base)</span>
                <span>5.5% (Steep)</span>
              </div>
            </div>

            {/* Slider 2: Navigation Vertical Clearance */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor="capstone-clearance-slider"
                  className="font-bold text-[#102B42] dark:text-[#E2EDF7]"
                >
                  {isEn ? 'Navigation Clearance (H_nav)' : 'ارتفاع آزاد ناوبری پل (H_nav)'}
                </label>
                <span dir="ltr" className="font-mono-tabular font-extrabold text-[#0065CF] dark:text-[#8DCAFF] shrink-0">
                  {saved.navClearance_m.toFixed(0)} m
                </span>
              </div>
              <input
                id="capstone-clearance-slider"
                type="range"
                min={35}
                max={60}
                step={1}
                value={saved.navClearance_m}
                onChange={(e) =>
                  setSaved((prev) => ({ ...prev, navClearance_m: Number(e.target.value) }))
                }
                className="w-full accent-[#0065CF] cursor-pointer"
              />
            </div>

            {/* Slider 3: Channel Water Depth */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor="capstone-depth-slider"
                  className="font-bold text-[#102B42] dark:text-[#E2EDF7]"
                >
                  {isEn ? 'Shipping Channel Depth (d_nav)' : 'عمق کانال کشتی‌رانی (d_nav)'}
                </label>
                <span dir="ltr" className="font-mono-tabular font-extrabold text-[#0065CF] dark:text-[#8DCAFF] shrink-0">
                  {saved.navDepth_m.toFixed(0)} m
                </span>
              </div>
              <input
                id="capstone-depth-slider"
                type="range"
                min={14}
                max={24}
                step={1}
                value={saved.navDepth_m}
                onChange={(e) =>
                  setSaved((prev) => ({ ...prev, navDepth_m: Number(e.target.value) }))
                }
                className="w-full accent-[#0065CF] cursor-pointer"
              />
            </div>

            {/* Live Comparison Summary Row across all 3 Options */}
            <div className="pt-2 border-t border-[#647783]/15 dark:border-[#243B4E] space-y-1.5">
              <div className="text-[11px] font-bold text-[#476177] dark:text-[#9CB2C2]">
                {isEn ? 'Approach Ramp Comparison (Each Side)' : 'مقایسهٔ طول رمپ دسترسی (هر سمت)'}
              </div>
              <dl className="grid grid-cols-3 gap-2 text-xs">
                {(['bridge', 'tunnel', 'hybrid'] as const).map((optId) => {
                  const opt = evaluation.options[optId];
                  const active = optId === saved.selectedOption;
                  return (
                    <div
                      key={optId}
                      className={`rounded-lg px-2.5 py-2 border ${
                        active
                          ? 'border-[#0065CF]/40 bg-white dark:bg-[#13293E]'
                          : 'border-[#647783]/15 dark:border-[#243B4E] bg-white/60 dark:bg-[#0D1C2B]'
                      }`}
                    >
                      <dt className="text-[11px] text-[#476177] dark:text-[#9CB2C2] truncate">
                        {optId === 'bridge'
                          ? isEn ? 'Bridge' : 'پل'
                          : optId === 'tunnel'
                          ? isEn ? 'Tunnel' : 'تونل'
                          : isEn ? 'Hybrid' : 'ترکیبی'}
                      </dt>
                      <dd dir="ltr" className="font-mono-tabular font-extrabold text-[#102B42] dark:text-white">
                        {opt.approachRampEachSide_m.toFixed(0)} m
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>

          {/* Direct Verification Links to Tool #28 & Related Lessons */}
          <div className="pt-3 border-t border-[#647783]/15 dark:border-[#243B4E] space-y-2.5">
            <button
              type="button"
              onClick={() => onOpenCalculatorMode(activeOption.primaryCalcMode)}
              className="w-full min-h-11 rounded-xl bg-[#0065CF] hover:bg-[#0053AD] text-white px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isEn
                  ? 'Verify Numbers in Special Structures Lab (Tool #28)'
                  : 'کنترل عددی این گزینه در آزمایشگاه سازه‌های خاص (ابزار ۲۸)'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              {activeOption.relatedLessonIds.map((lessonId) => {
                const info = LESSON_LABELS[lessonId];
                if (!info) return null;
                return (
                  <button
                    key={lessonId}
                    type="button"
                    onClick={() => onOpenLesson(lessonId)}
                    className="min-h-9 px-2.5 rounded-lg border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122436] hover:border-[#0065CF]/50 text-[11px] font-semibold text-[#173B59] dark:text-[#D9E7F2] inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span dir="ltr" className="font-mono-tabular font-bold text-[#0065CF] dark:text-[#8DCAFF]">
                      {info.code}
                    </span>
                    <span>{isEn ? info.en : info.fa}</span>
                    <ArrowIcon className="w-3 h-3 shrink-0 opacity-75" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Risks, Environment, Lifecycle O&M + Explicit Missing Site Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-1">
        {/* Column 1: Engineering Trade-Offs for Selected Option */}
        <div className="space-y-3.5 text-xs sm:text-sm">
          <div>
            <h4 className="font-extrabold text-[#102B42] dark:text-white mb-1.5">
              {isEn ? 'Governing Design Checks' : 'کنترل‌های حاکم طراحی'}
            </h4>
            <ul className="space-y-1 text-[#334E68] dark:text-[#C5D8E8] list-disc ps-4">
              {(isEn ? activeOption.governingChecksEn : activeOption.governingChecksFa).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-[#647783]/15 dark:border-[#243B4E]">
            <h4 className="font-extrabold text-[#102B42] dark:text-white mb-1.5">
              {isEn ? 'Construction Risks' : 'ریسک‌های ساخت و اجرا'}
            </h4>
            <ul className="space-y-1 text-[#334E68] dark:text-[#C5D8E8] list-disc ps-4">
              {(isEn ? activeOption.constructionRisksEn : activeOption.constructionRisksFa).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-[#647783]/15 dark:border-[#243B4E] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <h4 className="font-extrabold text-[#102B42] dark:text-white mb-1.5">
                {isEn ? 'Environmental & Coastal Impact' : 'اثرات زیست‌محیطی و ساحلی'}
              </h4>
              <ul className="space-y-1 text-xs text-[#334E68] dark:text-[#C5D8E8] list-disc ps-4">
                {(isEn ? activeOption.environmentalImpactsEn : activeOption.environmentalImpactsFa).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-extrabold text-[#102B42] dark:text-white mb-1.5">
                {isEn ? 'Long-Term Maintenance (O&M)' : 'نگهداری و بهره‌برداری بلندمدت'}
              </h4>
              <ul className="space-y-1 text-xs text-[#334E68] dark:text-[#C5D8E8] list-disc ps-4">
                {(isEn ? activeOption.maintenanceNotesEn : activeOption.maintenanceNotesFa).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Column 2: Explicit Incomplete / Missing Site Data Register */}
        <div className="rounded-2xl border border-[#647783]/20 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0A1520] p-4 space-y-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <h4 className="text-xs sm:text-sm font-extrabold text-[#102B42] dark:text-white">
                {isEn
                  ? 'Explicit Missing Site Data (Must Address in Brief)'
                  : 'اطلاعات ناقص سایت (باید در استدلال مهندسی لحاظ شوند)'}
              </h4>
              <p className="text-[11px] text-[#476177] dark:text-[#9CB2C2]">
                {isEn
                  ? `${saved.checkedMissingIds.length} of ${CAPSTONE_MISSING_DATA.length} site gaps logged in your engineering plan`
                  : `${saved.checkedMissingIds.length} از ${CAPSTONE_MISSING_DATA.length} خلأ داده‌ای در طرح بررسی شما ثبت شده است`}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {CAPSTONE_MISSING_DATA.map((item) => {
              const isChecked = saved.checkedMissingIds.includes(item.id);
              const inputId = `capstone-missing-${item.id}`;
              return (
                <label
                  key={item.id}
                  htmlFor={inputId}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl border border-[#647783]/18 dark:border-[#243B4E] bg-white dark:bg-[#102030] cursor-pointer"
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleMissing(item.id)}
                    className="mt-0.5 w-4 h-4 accent-[#0065CF] shrink-0 cursor-pointer"
                  />
                  <div className="space-y-0.5 text-xs">
                    <div className="font-bold text-[#102B42] dark:text-white">
                      {isEn ? item.titleEn : item.titleFa}
                    </div>
                    <p className="text-[11px] text-[#476177] dark:text-[#B4CCDF] leading-relaxed">
                      {isEn ? item.whyItMattersEn : item.whyItMattersFa}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Deliverable: Decision Justification + 4-Criterion 100-Point Grading Rubric */}
      <div className="pt-4 border-t border-[#647783]/20 dark:border-[#243B4E] grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Student Decision Justification Worksheet */}
        <div className="lg:col-span-5 space-y-2.5 flex flex-col justify-between">
          <div className="space-y-2">
            <label
              htmlFor="capstone-rationale-textarea"
              className="block text-xs sm:text-sm font-extrabold text-[#102B42] dark:text-white"
            >
              {isEn
                ? 'Your Decision Justification & Override Condition'
                : 'استدلال انتخاب مهندسی و شرط تغییر تصمیم'}
            </label>
            <textarea
              id="capstone-rationale-textarea"
              rows={6}
              value={saved.rationale}
              onChange={(e) => setSaved((prev) => ({ ...prev, rationale: e.target.value }))}
              placeholder={
                isEn
                  ? 'State your selected option, defend your SI ramp/head/wave numbers, explain how you handle the 3 missing datasets, and state what field finding would overturn your choice...'
                  : 'بنویس چرا این گزینه را برگزیدی، اعداد SI رمپ/فشار آب/موج را چگونه کنترل کردی، برای ۳ دادهٔ ناقص چه استعلامی می‌گذاری و چه یافتهٔ جدیدی تصمیم تو را عوض می‌کند...'
              }
              className="w-full rounded-xl border border-[#647783]/28 dark:border-[#2B465E] bg-white dark:bg-[#0B1722] px-3 py-2.5 text-xs sm:text-sm text-[#102B42] dark:text-white placeholder:text-[#647783] dark:placeholder:text-[#7592AA] focus:outline-none focus:ring-2 focus:ring-[#0065CF]/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopyBrief}
              className="min-h-11 px-4 py-2 rounded-xl bg-[#102B42] hover:bg-[#1A3D5C] dark:bg-[#1E4E79] dark:hover:bg-[#256095] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copiedState === 'copied' ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {copiedState === 'copied'
                  ? isEn ? 'Brief Copied' : 'گزارش کپی شد'
                  : copiedState === 'unavailable'
                  ? isEn ? 'Clipboard Unavailable' : 'کلیپ‌بورد در دسترس نیست'
                  : isEn ? 'Copy Engineering Brief' : 'کپی گزارش مهندسی'}
              </span>
            </button>

            <button
              type="button"
              onClick={resetWorksheet}
              className="min-h-11 px-3.5 py-2 rounded-xl border border-[#647783]/25 dark:border-[#2B465E] text-xs font-bold text-[#476177] dark:text-[#B4CCDF] hover:text-[#102B42] dark:hover:text-white transition-colors cursor-pointer"
            >
              {isEn ? 'Reset Worksheet' : 'پاک‌سازی فرم'}
            </button>
          </div>
        </div>

        {/* 4-Criterion 100-Point Transparent Self-Check Rubric */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="text-xs sm:text-sm font-extrabold text-[#102B42] dark:text-white">
              {isEn
                ? 'Grading Rubric & Self-Check (4 Criteria · 100 pts)'
                : 'معیار نمره‌دهی و خودارزیابی پروژه (۴ محور · ۱۰۰ امتیاز)'}
            </h4>
            <span
              dir="ltr"
              data-testid="capstone-rubric-total"
              className="text-xs font-mono-tabular font-extrabold text-[#0065CF] dark:text-[#8DCAFF]"
            >
              {rubricCheckedTotal} / 100
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CAPSTONE_RUBRIC.map((criterion) => {
              const checked = saved.checkedRubricIds.includes(criterion.id);
              const inputId = `capstone-rubric-${criterion.id}`;
              return (
                <label
                  key={criterion.id}
                  htmlFor={inputId}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? 'border-emerald-500/45 bg-emerald-50/60 dark:bg-emerald-950/25'
                      : 'border-[#647783]/18 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0A1520]'
                  }`}
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRubric(criterion.id)}
                    className="mt-0.5 w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
                  />
                  <div className="space-y-1 text-xs">
                    <div className="font-extrabold text-[#102B42] dark:text-white flex items-center justify-between gap-2">
                      <span>{isEn ? criterion.titleEn : criterion.titleFa}</span>
                      <span dir="ltr" className="font-mono-tabular text-[11px] text-[#476177] dark:text-[#9CB2C2] shrink-0">
                        {criterion.weightPct}%
                      </span>
                    </div>
                    <p className="text-[11px] text-[#476177] dark:text-[#B4CCDF] leading-snug">
                      {isEn ? criterion.checkQuestionEn : criterion.checkQuestionFa}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
