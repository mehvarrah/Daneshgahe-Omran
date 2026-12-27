import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Compass,
  Flame,
  Layers,
  RotateCcw,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  STEEL_BOLT_GRADES,
  computeBasePlateDesign,
  computeBeamColumnJointPanelZone,
  computeBoltedConnectionDesign,
  computeWeldedConnectionDesign,
  type BoltGradeSpec,
  type ConnectionDesignFormat,
  type JointConfigurationType,
} from '../../lib/steel/steel_connections_engine';
import { getRecommended3DConnectionForTab } from '../../lib/steel_connections_3d/catalog';

const SteelConnections3DLab = lazy(() => import('./SteelConnections3DLab'));

export type SteelConnectionsLabTab =
  | 'bolt_group_shear'
  | 'weld_throat_eccentric'
  | 'beam_col_panel_zone'
  | 'base_plate_details'
  | 'explorer_3d';

interface SteelConnectionsDesignLabProps {
  lang?: 'fa' | 'en';
  defaultTab?: SteelConnectionsLabTab;
}

const DEFAULT_BOLT = {
  gradeId: 'A325_N' as BoltGradeSpec['id'],
  connectionType: 'bearing' as 'bearing' | 'slip_critical',
  fayingClass: 'A' as 'A' | 'B',
  dBolt_mm: 20,
  shearPlanes_m: 1,
  nRows: 3,
  nCols: 2,
  pitch_s_mm: 75,
  gauge_g_mm: 75,
  plateThickness_t_mm: 12,
  plateFu_MPa: 370,
  clearEdge_Lc_mm: 28,
  appliedShear_P_kN: 180,
  eccentricity_ex_mm: 180,
  appliedTensionTotal_T_kN: 0,
};

const DEFAULT_WELD = {
  electrodeFexx_MPa: 480,
  weldLeg_w_mm: 8,
  weldLength_Lw_mm: 220,
  nWeldLines: 2 as 1 | 2,
  lineSpacing_b_mm: 140,
  loadAngle_theta_deg: 0,
  plateThickness_t_mm: 12,
  thickerPlate_tMax_mm: 16,
  baseFy_MPa: 240,
  baseFu_MPa: 370,
  appliedLoad_P_kN: 360,
  eccentricity_ex_mm: 0,
};

const DEFAULT_JOINT = {
  jointType: 'flange_plate_moment' as JointConfigurationType,
  beamMoment_Mr_kNm: 260,
  beamShear_Vr_kN: 180,
  beamDepth_db_mm: 400,
  beamFlangeThick_tfb_mm: 13.5,
  colDepth_dc_mm: 300,
  colFlangeWidth_bfc_mm: 300,
  colFlangeThick_tfc_mm: 19,
  colWebThick_twc_mm: 11,
  colFillet_kc_mm: 46,
  colFy_MPa: 240,
  colAxialRatio_PrPy: 0.35,
  colStoryShear_Vcol_kN: 120,
  nFramingSides: 2 as 1 | 2,
};

const DEFAULT_BASE = {
  axialLoad_Pr_kN: 1600,
  colDepth_d_mm: 250,
  colFlangeWidth_bf_mm: 250,
  plateLength_N_mm: 400,
  plateWidth_B_mm: 400,
  plateThickness_tp_mm: 32,
  plateFy_MPa: 240,
  concreteFc_MPa: 25,
  sqrtA2OverA1: 1.5,
};

export const SteelConnectionsDesignLab: React.FC<SteelConnectionsDesignLabProps> = ({
  lang = 'fa',
  defaultTab = 'bolt_group_shear',
}) => {
  const isFa = lang === 'fa';
  const t = (fa: string, en: string) => (isFa ? fa : en);

  const [tab, setTab] = useState<SteelConnectionsLabTab>(defaultTab);
  const [lastAnalyticalTab, setLastAnalyticalTab] = useState<SteelConnectionsLabTab>(
    defaultTab === 'explorer_3d' ? 'bolt_group_shear' : defaultTab
  );
  const [format, setFormat] = useState<ConnectionDesignFormat>('LRFD');

  const handleSelectTab = (nextTab: SteelConnectionsLabTab) => {
    if (nextTab !== 'explorer_3d') {
      setLastAnalyticalTab(nextTab);
    }
    setTab(nextTab);
  };

  const [bolt, setBolt] = useState(DEFAULT_BOLT);
  const [weld, setWeld] = useState(DEFAULT_WELD);
  const [joint, setJoint] = useState(DEFAULT_JOINT);
  const [base, setBase] = useState(DEFAULT_BASE);

  const boltRes = useMemo(
    () => computeBoltedConnectionDesign({ format, ...bolt }),
    [format, bolt]
  );

  const weldRes = useMemo(
    () => computeWeldedConnectionDesign({ format, ...weld }),
    [format, weld]
  );

  const jointRes = useMemo(
    () => computeBeamColumnJointPanelZone({ format, ...joint }),
    [format, joint]
  );

  const baseRes = useMemo(
    () => computeBasePlateDesign({ format, ...base }),
    [format, base]
  );

  const handleReset = () => {
    setFormat('LRFD');
    if (tab === 'bolt_group_shear') setBolt(DEFAULT_BOLT);
    if (tab === 'weld_throat_eccentric') setWeld(DEFAULT_WELD);
    if (tab === 'beam_col_panel_zone') setJoint(DEFAULT_JOINT);
    if (tab === 'base_plate_details') setBase(DEFAULT_BASE);
  };

  const tabs: { id: SteelConnectionsLabTab; labelFa: string; labelEn: string; icon: React.ReactNode }[] = [
    {
      id: 'bolt_group_shear',
      labelFa: '۱. گروه پیچ برون‌مرکز و برش–کشش',
      labelEn: '1. Eccentric Bolts & Shear–Tension',
      icon: <Wrench className="w-4 h-4" />,
    },
    {
      id: 'weld_throat_eccentric',
      labelFa: '۲. جوش گوشه، زاویه بار و برون‌مرکزی',
      labelEn: '2. Fillet Weld, Angle & Eccentricity',
      icon: <Flame className="w-4 h-4" />,
    },
    {
      id: 'beam_col_panel_zone',
      labelFa: '۳. تیر به ستون و چشمه اتصال',
      labelEn: '3. Beam–Column Joint & Panel Zone',
      icon: <Compass className="w-4 h-4" />,
    },
    {
      id: 'base_plate_details',
      labelFa: '۴. صفحه‌ستون و اتکای بتن',
      labelEn: '4. Column Base Plate & Bearing',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'explorer_3d',
      labelFa: '۵. آزمایشگاه سه‌بعدی (۱۹ مدل)',
      labelEn: '5. 3D Connections Lab (19)',
      icon: <Box className="w-4 h-4" />,
    },
  ];

  // Computed SVG layout helpers for Tab 1 (Bolt Group)
  const boltSvgGeometry = useMemo(() => {
    if (!boltRes.ok || boltRes.bolts.length === 0) return null;
    const maxAbsX = Math.max(60, ...boltRes.bolts.map((b) => Math.abs(b.x_mm)));
    const maxAbsY = Math.max(60, ...boltRes.bolts.map((b) => Math.abs(b.y_mm)));
    const scale = Math.min(82 / maxAbsX, 74 / maxAbsY);
    const cx = 148;
    const cy = 122;
    const maxRv = Math.max(1, boltRes.maxBoltShear_kN);
    return { scale, cx, cy, maxRv };
  }, [boltRes]);

  // Computed SVG layout helpers for Tab 2 (Angle factor curve 0..90 deg)
  const angleCurvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let deg = 0; deg <= 90; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const k = 1.0 + 0.5 * Math.pow(Math.sin(rad), 1.5);
      const x = 235 + (deg / 90) * 185;
      const y = 182 - ((k - 1.0) / 0.6) * 120;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const activeThetaX = 235 + (weld.loadAngle_theta_deg / 90) * 185;
  const activeThetaY = 182 - ((weldRes.angleFactor_kTheta - 1.0) / 0.6) * 120;

  return (
    <section
      dir={isFa ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm"
    >
      {/* Header Bar */}
      <div className="bg-[#173B59] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-[#64B5FF]">
            {t(
              'آزمایشگاه مجازی طراحی اتصالات فولادی · ANSI/AISC 360-22 (فصل J و Design Guide 1)',
              'Virtual Steel Connections Design Lab · ANSI/AISC 360-22 (Chapter J & Design Guide 1)'
            )}
          </p>
          <h3 className="text-base sm:text-lg font-bold mt-0.5">
            {t(
              'شبیه‌ساز تعاملی اتصالات پیچی، جوشی، تیر به ستون (چشمه اتصال) و صفحه‌ستون',
              'Interactive Bolted, Welded, Beam-to-Column Panel Zone & Base Plate Simulator'
            )}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-[#0F2A40] p-0.5 border border-white/15">
            {(['LRFD', 'ASD'] as ConnectionDesignFormat[]).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${
                  format === fmt
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
          <button
 type="button"
 onClick={handleReset}
 className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
 >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('بازنشانی', 'Reset')}
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 border-b border-slate-200 dark:border-slate-800 bg-[#F4F6F8] dark:bg-[#0D1B28]">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`flex items-center justify-center gap-2 px-3 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${
                active
                  ? 'border-[#007AFF] bg-white dark:bg-[#122333] text-[#173B59] dark:text-[#64B5FF]'
                  : 'border-transparent text-[#647783] dark:text-slate-400 hover:text-[#173B59] dark:hover:text-slate-200'
              }`}
            >
              {item.icon}
              <span className="truncate">{isFa ? item.labelFa : item.labelEn}</span>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: BOLTED CONNECTIONS & ECCENTRIC BOLT GROUPS                 */}
      {/* ================================================================= */}
      {tab === 'bolt_group_shear' && (
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-4">
            {/* Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#647783] dark:text-slate-400">
                {t('سناریوی آماده:', 'Presets:')}
              </span>
              <button
 type="button"
 onClick={() => setBolt(DEFAULT_BOLT)}
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('براکت ۶ پیچ برون‌مرکز', '6-Bolt Eccentric')}
              </button>
              <button
 type="button"
 onClick={() =>
 setBolt({
 ...DEFAULT_BOLT,
 gradeId: 'A325_N',
 connectionType: 'slip_critical',
 fayingClass: 'B',
 nRows: 2,
 nCols: 2,
 eccentricity_ex_mm: 0,
 appliedShear_P_kN: 260,
 appliedTensionTotal_T_kN: 140,
 })
 }
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('اصطکاکی + کشش', 'Slip-Critical + Tension')}
              </button>
              <button
 type="button"
 onClick={() =>
 setBolt({
 ...DEFAULT_BOLT,
 gradeId: 'A490_X',
 connectionType: 'bearing',
 shearPlanes_m: 2,
 nRows: 2,
 nCols: 2,
 eccentricity_ex_mm: 0,
 plateThickness_t_mm: 10,
 clearEdge_Lc_mm: 24,
 appliedShear_P_kN: 340,
 appliedTensionTotal_T_kN: 0,
 })
 }
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('وصله دوبرشی (پارگی)', 'Double-Shear Tearout')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {t('رده پیچ', 'Bolt Grade')}
                </span>
                <select
                  value={bolt.gradeId}
                  onChange={(e) => setBolt({ ...bolt, gradeId: e.target.value as BoltGradeSpec['id'] })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  {STEEL_BOLT_GRADES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {isFa ? g.labelFa : g.labelEn}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {t('عملکرد اتصال', 'Connection Type')}
                </span>
                <select
                  value={bolt.connectionType}
                  onChange={(e) =>
                    setBolt({ ...bolt, connectionType: e.target.value as 'bearing' | 'slip_critical' })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="bearing">{t('اتکایی (Bearing)', 'Bearing-Type')}</option>
                  <option value="slip_critical">{t('اصطکاکی لغزش‌بحرانی (SC)', 'Slip-Critical (SC)')}</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {t('قطر پیچ d (mm)', 'Bolt Dia. d (mm)')}
                </span>
                <select
                  value={bolt.dBolt_mm}
                  onChange={(e) => setBolt({ ...bolt, dBolt_mm: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white"
                >
                  {[16, 20, 22, 24, 27, 30].map((d) => (
                    <option key={d} value={d}>
                      M{d} ({d} mm)
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {t('سطوح برش (m) / کلاس سطح', 'Shear Planes (m) / Class')}
                </span>
                <div className="flex gap-2">
                  <select
                    value={bolt.shearPlanes_m}
                    onChange={(e) => setBolt({ ...bolt, shearPlanes_m: Number(e.target.value) })}
                    className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white"
                  >
                    <option value={1}>m = 1</option>
                    <option value={2}>m = 2</option>
                  </select>
                  <select
                    value={bolt.fayingClass}
                    onChange={(e) => setBolt({ ...bolt, fayingClass: e.target.value as 'A' | 'B' })}
                    className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="A">Class A (μ=0.30)</option>
                    <option value="B">Class B (μ=0.50)</option>
                  </select>
                </div>
              </label>
            </div>

            {/* Sliders */}
            <div className="space-y-3 bg-[#F4F6F8] dark:bg-[#0D1B28] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('ردیف‌ها', 'Rows')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.nRows}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={bolt.nRows}
                    onChange={(e) => setBolt({ ...bolt, nRows: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('ستون‌ها', 'Columns')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.nCols}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={4}
                    step={1}
                    value={bolt.nCols}
                    onChange={(e) => setBolt({ ...bolt, nCols: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('گام s (mm)', 'Pitch s (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.pitch_s_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={45}
                    max={150}
                    step={5}
                    value={bolt.pitch_s_mm}
                    onChange={(e) => setBolt({ ...bolt, pitch_s_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('گیج g (mm)', 'Gauge g (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.gauge_g_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={45}
                    max={150}
                    step={5}
                    value={bolt.gauge_g_mm}
                    onChange={(e) => setBolt({ ...bolt, gauge_g_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <label className="block">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t(`نیروی برشی P (${format === 'LRFD' ? 'Vu' : 'Va'})`, `Shear Force P (${format === 'LRFD' ? 'Vu' : 'Va'})`)}</span>
                  <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.appliedShear_P_kN} kN</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={600}
                  step={10}
                  value={bolt.appliedShear_P_kN}
                  onChange={(e) => setBolt({ ...bolt, appliedShear_P_kN: Number(e.target.value) })}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t('برون‌مرکزی درون‌صفحه ex (mm)', 'In-Plane Eccentricity ex (mm)')}</span>
                  <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.eccentricity_ex_mm} mm</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={350}
                  step={10}
                  value={bolt.eccentricity_ex_mm}
                  onChange={(e) => setBolt({ ...bolt, eccentricity_ex_mm: Number(e.target.value) })}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              <label className="block">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t(`کشش مستقیم کل T (${format === 'LRFD' ? 'Tu' : 'Ta'})`, `Total Direct Tension T (${format === 'LRFD' ? 'Tu' : 'Ta'})`)}</span>
                  <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.appliedTensionTotal_T_kN} kN</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={500}
                  step={10}
                  value={bolt.appliedTensionTotal_T_kN}
                  onChange={(e) => setBolt({ ...bolt, appliedTensionTotal_T_kN: Number(e.target.value) })}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('ضخامت ورق t (mm)', 'Plate t (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.plateThickness_t_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={30}
                    step={2}
                    value={bolt.plateThickness_t_mm}
                    onChange={(e) => setBolt({ ...bolt, plateThickness_t_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('فاصله پارگی Lc (mm)', 'Clear Edge Lc (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{bolt.clearEdge_Lc_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={60}
                    step={1}
                    value={bolt.clearEdge_Lc_mm}
                    onChange={(e) => setBolt({ ...bolt, clearEdge_Lc_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Visualization + Readouts */}
          <div className="lg:col-span-7 space-y-4">
            {!boltRes.ok ? (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                <XCircle className="w-5 h-5 shrink-0" />
                <span>{isFa ? boltRes.errorFa : boltRes.errorEn}</span>
              </div>
            ) : (
              <>
                {/* Scaled 2D Eccentric Bolt Group Vector SVG */}
                <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <svg viewBox="0 0 440 245" className="w-full h-auto" role="img" aria-label="Eccentric Bolt Group Force Vectors">
                    {/* Gusset/Bracket plate background */}
                    <rect x="44" y="26" width="212" height="192" rx="8" fill="#647783" fillOpacity="0.16" stroke="#173B59" strokeWidth="1.4" />
                    {/* Bracket arm extension */}
                    {bolt.eccentricity_ex_mm > 0 && (
                      <path d="M 256 64 L 368 96 L 368 148 L 256 180 Z" fill="#647783" fillOpacity="0.14" stroke="#173B59" strokeWidth="1.2" />
                    )}

                    {/* CG crosshair */}
                    {boltSvgGeometry && (
                      <>
                        <line x1={boltSvgGeometry.cx - 12} y1={boltSvgGeometry.cy} x2={boltSvgGeometry.cx + 12} y2={boltSvgGeometry.cy} stroke="#647783" strokeWidth="1" strokeDasharray="3 2" />
                        <line x1={boltSvgGeometry.cx} y1={boltSvgGeometry.cy - 12} x2={boltSvgGeometry.cx} y2={boltSvgGeometry.cy + 12} stroke="#647783" strokeWidth="1" strokeDasharray="3 2" />
                        <text x={boltSvgGeometry.cx + 6} y={boltSvgGeometry.cy - 6} className="fill-[#647783] dark:fill-slate-400 text-[8.5px] font-bold">CG</text>

                        {/* Eccentricity dimension & Load arrow P */}
                        {bolt.eccentricity_ex_mm > 0 ? (
                          <>
                            <line x1={boltSvgGeometry.cx} y1="122" x2="348" y2="122" stroke="#007AFF" strokeWidth="1.5" strokeDasharray="4 2" />
                            <text x="295" y="116" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">
                              ex = {bolt.eccentricity_ex_mm} mm
                            </text>
                            <line x1="348" y1="62" x2="348" y2="148" stroke="#173B59" strokeWidth="3" />
                            <polygon points="348,156 342,144 354,144" fill="#173B59" />
                            <text x="358" y="84" className="fill-[#173B59] dark:fill-slate-100 text-[10px] font-bold">
                              P = {bolt.appliedShear_P_kN} kN
                            </text>
                            <text x="358" y="99" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">
                              M = {boltRes.eccentricMoment_kNm.toFixed(1)} kN·m
                            </text>
                          </>
                        ) : (
                          <>
                            <line x1="322" y1="74" x2="322" y2="152" stroke="#173B59" strokeWidth="3" />
                            <polygon points="322,160 316,148 328,148" fill="#173B59" />
                            <text x="332" y="114" className="fill-[#173B59] dark:fill-slate-100 text-[10px] font-bold">
                              P = {bolt.appliedShear_P_kN} kN
                            </text>
                            <text x="332" y="128" className="fill-[#647783] dark:fill-slate-400 text-[8.5px]">
                              {t('هم‌مرکز (ex = 0)', 'Concentric (ex = 0)')}
                            </text>
                          </>
                        )}

                        {/* Bolts and scaled resultant force vectors */}
                        {boltRes.bolts.map((b) => {
                          const bx = boltSvgGeometry.cx + b.x_mm * boltSvgGeometry.scale;
                          const by = boltSvgGeometry.cy - b.y_mm * boltSvgGeometry.scale;
                          const vScale = 36 / boltSvgGeometry.maxRv;
                          const vx = b.rx_kN * vScale;
                          const vy = b.ry_kN * vScale; // downward positive in SVG
                          return (
                            <g key={b.index}>
                              <circle
                                cx={bx}
                                cy={by}
                                r={b.isCritical ? 8.5 : 6.5}
                                fill={b.isCritical ? '#007AFF' : '#FFFFFF'}
                                stroke={b.isCritical ? '#173B59' : '#173B59'}
                                strokeWidth={b.isCritical ? 2.2 : 1.5}
                              />
                              <line
                                x1={bx}
                                y1={by}
                                x2={bx + vx}
                                y2={by + vy}
                                stroke={b.isCritical ? '#B91C1C' : '#173B59'}
                                strokeWidth={b.isCritical ? 2.4 : 1.6}
                              />
                              <circle cx={bx + vx} cy={by + vy} r="2.2" fill={b.isCritical ? '#B91C1C' : '#173B59'} />
                            </g>
                          );
                        })}
                      </>
                    )}

                    <text x="220" y="236" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[9.5px]">
                      {t(
                        `نقاط طلایی: بحرانی‌ترین پیچ (R_max = ${boltRes.maxBoltShear_kN.toFixed(1)} kN) · روش الاستیک برداری Σr² = ${(boltRes.sumRSq_mm2 / 1000).toFixed(1)}×10³ mm²`,
                        `Gold highlight: Critical bolt (R_max = ${boltRes.maxBoltShear_kN.toFixed(1)} kN) · Elastic Σr² = ${(boltRes.sumRSq_mm2 / 1000).toFixed(1)}×10³ mm²`
                      )}
                    </text>
                  </svg>
                </div>

                {/* Status Banner */}
                <div
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border ${
                    boltRes.isAdequate
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {boltRes.isAdequate ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
                    <span>
                      {boltRes.isAdequate
                        ? t('کافی — اتصال پیچی ایمن است (PASS)', 'ADEQUATE — Bolted Connection Passes (PASS)')
                        : t('ناکافی — نیاز به اصلاح گروه پیچ یا ورق (FAIL)', 'INADEQUATE — Revise Bolts or Plate (FAIL)')}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-extrabold">
                    DCR = {boltRes.governingDcr.toFixed(2)}
                  </span>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('تقاضای بحرانی‌ترین پیچ', 'Critical Bolt Shear')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {boltRes.maxBoltShear_kN.toFixed(1)} <span className="text-xs font-normal">kN</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('ظرفیت برش پیچ', 'Bolt Shear Cap.')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {boltRes.capShear_kN.toFixed(1)} <span className="text-xs font-normal">kN</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">
                      {boltRes.bearingControlledBy === 'tearout'
                        ? t('ظرفیت پارگی ورق (Lc)', 'Plate Tearout (Lc)')
                        : t('ظرفیت لهیدگی ورق', 'Plate Bearing')}
                    </div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {boltRes.capBearing_kN.toFixed(1)} <span className="text-xs font-normal">kN</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">
                      {bolt.connectionType === 'slip_critical'
                        ? t('ظرفیت لغزش (SC)', 'Slip-Critical Cap.')
                        : t('تنش کششی تعدیلی F′nt', 'Modified F′nt')}
                    </div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {bolt.connectionType === 'slip_critical'
                        ? `${boltRes.capSlip_kN.toFixed(1)} kN`
                        : `${boltRes.FntPrime_MPa.toFixed(0)} MPa`}
                    </div>
                  </div>
                </div>

                {/* Combined shear-tension summary line */}
                <div className="text-xs text-[#647783] dark:text-slate-300 bg-[#F4F6F8] dark:bg-[#0D1B28] px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
                  <span>n = {boltRes.nBolts} · Ab = {boltRes.Ab_mm2.toFixed(0)} mm² · Tb = {boltRes.Tb_kN.toFixed(0)} kN</span>
                  <span>
                    {t('برش/کشش:', 'Shear/Tension:')} DCR_v = {boltRes.shearDcr.toFixed(2)} · DCR_t = {boltRes.tensionDcr.toFixed(2)}
                  </span>
                </div>

                {boltRes.warningsFa.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                    {(isFa ? boltRes.warningsFa : boltRes.warningsEn).map((w, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#007AFF]" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: WELDED CONNECTIONS, THROAT, ANGLE & ECCENTRIC WELDS        */}
      {/* ================================================================= */}
      {tab === 'weld_throat_eccentric' && (
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#647783] dark:text-slate-400">
                {t('سناریوی آماده:', 'Presets:')}
              </span>
              <button
 type="button"
 onClick={() => setWeld(DEFAULT_WELD)}
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('جوش طولی ۸ میلی‌متری', '8 mm Longitudinal')}
              </button>
              <button
 type="button"
 onClick={() =>
 setWeld({
 ...DEFAULT_WELD,
 loadAngle_theta_deg: 90,
 eccentricity_ex_mm: 0,
 plateThickness_t_mm: 10,
 appliedLoad_P_kN: 480,
 })
 }
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('جوش عرضی ۹۰° (اثر زاویه)', '90° Transverse Uplift')}
              </button>
              <button
 type="button"
 onClick={() =>
 setWeld({
 ...DEFAULT_WELD,
 weldLeg_w_mm: 8,
 weldLength_Lw_mm: 240,
 nWeldLines: 2,
 lineSpacing_b_mm: 140,
 eccentricity_ex_mm: 200,
 loadAngle_theta_deg: 0,
 appliedLoad_P_kN: 220,
 })
 }
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('گروه جوش برون‌مرکز', 'Eccentric Bracket Weld')}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {t('الکترود جوش (FEXX)', 'Electrode (FEXX)')}
                </span>
                <select
                  value={weld.electrodeFexx_MPa}
                  onChange={(e) => setWeld({ ...weld, electrodeFexx_MPa: Number(e.target.value) })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white"
                >
                  <option value={415}>E60XX (415 MPa)</option>
                  <option value={480}>E70XX (480 MPa)</option>
                  <option value={550}>E80XX (550 MPa)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {t('تعداد خطوط جوش', 'Weld Lines')}
                </span>
                <select
                  value={weld.nWeldLines}
                  onChange={(e) => setWeld({ ...weld, nWeldLines: Number(e.target.value) as 1 | 2 })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value={1}>{t('۱ خط جوش', '1 Weld Line')}</option>
                  <option value={2}>{t('۲ خط جوش موازی', '2 Parallel Weld Lines')}</option>
                </select>
              </label>
            </div>

            <div className="space-y-3 bg-[#F4F6F8] dark:bg-[#0D1B28] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('ساق جوش w (mm)', 'Weld Leg w (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{weld.weldLeg_w_mm} mm</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={16}
                    step={1}
                    value={weld.weldLeg_w_mm}
                    onChange={(e) => setWeld({ ...weld, weldLeg_w_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('طول هر خط Lw (mm)', 'Line Length Lw (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{weld.weldLength_Lw_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={900}
                    step={10}
                    value={weld.weldLength_Lw_mm}
                    onChange={(e) => setWeld({ ...weld, weldLength_Lw_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <label className="block">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t('زاویه بار نسبت به محور جوش θ (درجه)', 'Load Angle θ (deg)')}</span>
                  <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{weld.loadAngle_theta_deg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={90}
                  step={5}
                  value={weld.loadAngle_theta_deg}
                  onChange={(e) => setWeld({ ...weld, loadAngle_theta_deg: Number(e.target.value) })}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('نیروی اعمالی P (kN)', 'Applied Load P (kN)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{weld.appliedLoad_P_kN}</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={900}
                    step={10}
                    value={weld.appliedLoad_P_kN}
                    onChange={(e) => setWeld({ ...weld, appliedLoad_P_kN: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('برون‌مرکزی ex (mm)', 'Eccentricity ex (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{weld.eccentricity_ex_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={300}
                    step={10}
                    value={weld.eccentricity_ex_mm}
                    onChange={(e) => setWeld({ ...weld, eccentricity_ex_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('ورق نازک‌تر t (mm)', 'Thinner Plate t (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{weld.plateThickness_t_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={25}
                    step={1}
                    value={weld.plateThickness_t_mm}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setWeld({
                        ...weld,
                        plateThickness_t_mm: val,
                        thickerPlate_tMax_mm: Math.max(val, weld.thickerPlate_tMax_mm),
                      });
                    }}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('ورق ضخیم‌تر tmax (mm)', 'Thicker Plate tmax (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{weld.thickerPlate_tMax_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={weld.plateThickness_t_mm}
                    max={40}
                    step={1}
                    value={weld.thickerPlate_tMax_mm}
                    onChange={(e) => setWeld({ ...weld, thickerPlate_tMax_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Visualization + Readouts */}
          <div className="lg:col-span-7 space-y-4">
            {!weldRes.ok ? (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                <XCircle className="w-5 h-5 shrink-0" />
                <span>{isFa ? weldRes.errorFa : weldRes.errorEn}</span>
              </div>
            ) : (
              <>
                <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <svg viewBox="0 0 440 225" className="w-full h-auto" role="img" aria-label="Fillet Weld Throat and Directional Strength Factor">
                    {/* Left: 45-degree fillet cross section */}
                    <text x="108" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
                      {t('مقطع جوش گوشه و گلویی مؤثر', 'Fillet Cross-Section & Throat')}
                    </text>
                    {/* Base plates */}
                    <rect x="28" y="42" width="22" height="148" fill="#173B59" />
                    <rect x="50" y="162" width="142" height="28" fill="#173B59" />
                    {/* Weld triangle scaled mildly by leg */}
                    <polygon points="50,162 50,86 126,162" fill="#007AFF" fillOpacity="0.45" stroke="#173B59" strokeWidth="1.8" />
                    {/* Effective throat 45-deg dashed line */}
                    <line x1="50" y1="162" x2="88" y2="124" stroke="#B91C1C" strokeWidth="2.4" strokeDasharray="4 2" />
                    <text x="95" y="116" className="fill-[#B91C1C] dark:fill-red-400 text-[9.5px] font-bold">
                      te = {weldRes.effectiveThroat_te_mm.toFixed(2)} mm
                    </text>
                    <text x="88" y="177" textAnchor="middle" className="fill-white text-[9px] font-bold">
                      w = {weld.weldLeg_w_mm} mm
                    </text>
                    <text x="118" y="206" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[8.5px]">
                      {t(`مجاز: ${weldRes.wMin_mm} ≤ w ≤ ${weldRes.wMax_mm.toFixed(0)} mm`, `Allowed: ${weldRes.wMin_mm} ≤ w ≤ ${weldRes.wMax_mm.toFixed(0)} mm`)}
                    </text>

                    {/* Divider */}
                    <line x1="210" y1="24" x2="210" y2="206" stroke="#647783" strokeOpacity="0.35" strokeDasharray="3 3" />

                    {/* Right: Directional Strength Curve k_theta */}
                    <text x="328" y="22" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
                      {t('ضریب جهت‌داری بار kθ = 1 + 0.5 sin^1.5(θ)', 'Directional Factor kθ = 1 + 0.5 sin^1.5(θ)')}
                    </text>
                    <line x1="235" y1="182" x2="424" y2="182" stroke="#647783" strokeWidth="1.4" />
                    <line x1="235" y1="182" x2="235" y2="48" stroke="#647783" strokeWidth="1.4" />
                    <polyline points={angleCurvePoints} fill="none" stroke="#173B59" strokeWidth="2.6" />
                    <circle cx={activeThetaX} cy={activeThetaY} r="5.5" fill="#007AFF" stroke="#173B59" strokeWidth="1.8" />
                    <text x="235" y="196" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[8.5px]">0°</text>
                    <text x="328" y="196" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[8.5px]">45°</text>
                    <text x="420" y="196" textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[8.5px]">90°</text>
                    <text x="228" y="185" textAnchor="end" className="fill-[#647783] dark:fill-slate-400 text-[8.5px]">1.0</text>
                    <text x="228" y="85" textAnchor="end" className="fill-[#647783] dark:fill-slate-400 text-[8.5px]">1.5</text>
                    <text x="330" y="212" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">
                      {weld.eccentricity_ex_mm > 0
                        ? t('در برون‌مرکزی، محافظه‌کارانه kθ = 1.00', 'Eccentric torsion: conservative kθ = 1.00')
                        : `kθ(${weld.loadAngle_theta_deg}°) = ${weldRes.angleFactor_kTheta.toFixed(3)}`}
                    </text>
                  </svg>
                </div>

                {/* Status Banner */}
                <div
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border ${
                    weldRes.isAdequate
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {weldRes.isAdequate ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
                    <span>
                      {weldRes.isAdequate
                        ? t('کافی — اتصال جوشی و حدود ساق ایمن است (PASS)', 'ADEQUATE — Weld & Leg Limits Pass (PASS)')
                        : t('ناکافی — افزایش ساق/طول یا اصلاح فلز پایه لازم است (FAIL)', 'INADEQUATE — Revise Weld Leg/Length or Plate (FAIL)')}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-extrabold">
                    DCR = {weldRes.dcr.toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('تقاضای خطی اوج q_max', 'Peak Demand q_max')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {weldRes.peakUnitDemand_qMax_kNmm.toFixed(3)} <span className="text-[10px] font-normal">kN/mm</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('ظرفیت خطی فلز جوش', 'Weld Metal Cap.')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {weldRes.unitWeldCap_kNmm.toFixed(3)} <span className="text-[10px] font-normal">kN/mm</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('ظرفیت خطی فلز پایه', 'Base Metal Cap.')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {Math.min(weldRes.unitBaseYieldCap_kNmm, weldRes.unitBaseRuptureCap_kNmm).toFixed(3)}{' '}
                      <span className="text-[10px] font-normal">kN/mm</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('ظرفیت کل هم‌مرکز', 'Concentric Total')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {weldRes.totalGoverningCap_kN.toFixed(1)} <span className="text-xs font-normal">kN</span>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-[#647783] dark:text-slate-300 bg-[#F4F6F8] dark:bg-[#0D1B28] px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
                  <span>
                    {t('حاکم:', 'Governing:')}{' '}
                    {weldRes.governingElement === 'weld_metal'
                      ? t('فلز جوش', 'Weld Metal')
                      : weldRes.governingElement === 'base_metal_yield'
                      ? t('تسلیم فلز پایه', 'Base Metal Yield')
                      : t('گسیختگی فلز پایه', 'Base Metal Rupture')}
                  </span>
                  <span>
                    β = {weldRes.betaLengthFactor.toFixed(3)} · L_tot = {weldRes.totalWeldLength_mm} mm
                  </span>
                </div>

                {weldRes.warningsFa.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                    {(isFa ? weldRes.warningsFa : weldRes.warningsEn).map((w, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#007AFF]" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: BEAM-TO-COLUMN FORCE PATH & PANEL ZONE (AISC J10)          */}
      {/* ================================================================= */}
      {tab === 'beam_col_panel_zone' && (
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#647783] dark:text-slate-400">
                {t('سناریوی آماده:', 'Presets:')}
              </span>
              <button
 type="button"
 onClick={() => setJoint(DEFAULT_JOINT)}
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('اتصال خمشی داخلی', 'Interior Moment Joint')}
              </button>
              <button
 type="button"
 onClick={() =>
 setJoint({
 ...DEFAULT_JOINT,
 jointType: 'wuf_w_rbs',
 beamMoment_Mr_kNm: 380,
 colFlangeThick_tfc_mm: 15,
 colWebThick_twc_mm: 9.5,
 colAxialRatio_PrPy: 0.55,
 nFramingSides: 2,
 })
 }
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('لرزه‌ای با نیاز مضاعف', 'Seismic Doubler Required')}
              </button>
              <button
 type="button"
 onClick={() =>
 setJoint({
 ...DEFAULT_JOINT,
 jointType: 'simple_shear',
 beamMoment_Mr_kNm: 0,
 beamShear_Vr_kN: 220,
 })
 }
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('اتصال ساده برشی', 'Simple Shear Tab')}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {t('پیکربندی اتصال', 'Joint Type')}
                </span>
                <select
                  value={joint.jointType}
                  onChange={(e) => setJoint({ ...joint, jointType: e.target.value as JointConfigurationType })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value="simple_shear">{t('ساده برشی (Shear Tab)', 'Simple Shear')}</option>
                  <option value="flange_plate_moment">{t('خمشی ورق روسری/زیرسری', 'Flange-Plate Moment')}</option>
                  <option value="extended_end_plate">{t('خمشی ورق انتهایی ممتد', 'Extended End-Plate')}</option>
                  <option value="wuf_w_rbs">{t('خمشی لرزه‌ای WUF-W / RBS', 'Seismic WUF-W / RBS')}</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">
                  {t('موقعیت گره', 'Joint Location')}
                </span>
                <select
                  value={joint.nFramingSides}
                  onChange={(e) => setJoint({ ...joint, nFramingSides: Number(e.target.value) as 1 | 2 })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
                >
                  <option value={1}>{t('ستون کناری (۱ تیر)', 'Exterior (1-Sided)')}</option>
                  <option value={2}>{t('ستون داخلی (۲ تیر لرزه‌ای)', 'Interior (2-Sided Seismic)')}</option>
                </select>
              </label>
            </div>

            <div className="space-y-3 bg-[#F4F6F8] dark:bg-[#0D1B28] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <label className="block">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t(`لنگر انتهای تیر Mr (${format === 'LRFD' ? 'Mu' : 'Ma'})`, `Beam End Moment Mr`)}</span>
                  <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{joint.beamMoment_Mr_kNm} kN·m</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={600}
                  step={10}
                  disabled={joint.jointType === 'simple_shear'}
                  value={joint.beamMoment_Mr_kNm}
                  onChange={(e) => setJoint({ ...joint, beamMoment_Mr_kNm: Number(e.target.value) })}
                  className="w-full accent-[#007AFF] disabled:opacity-40"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('عمق تیر db (mm)', 'Beam db (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{joint.beamDepth_db_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={240}
                    max={600}
                    step={20}
                    value={joint.beamDepth_db_mm}
                    onChange={(e) => setJoint({ ...joint, beamDepth_db_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('عمق ستون dc (mm)', 'Col. dc (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{joint.colDepth_dc_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={500}
                    step={20}
                    value={joint.colDepth_dc_mm}
                    onChange={(e) => setJoint({ ...joint, colDepth_dc_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('بال ستون tfc (mm)', 'Col. Flange tfc')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{joint.colFlangeThick_tfc_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={36}
                    step={1}
                    value={joint.colFlangeThick_tfc_mm}
                    onChange={(e) => {
                      const tfc = Number(e.target.value);
                      setJoint({ ...joint, colFlangeThick_tfc_mm: tfc, colFillet_kc_mm: Math.max(tfc + 15, joint.colFillet_kc_mm) });
                    }}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('جان ستون twc (mm)', 'Col. Web twc')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{joint.colWebThick_twc_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={7}
                    max={24}
                    step={0.5}
                    value={joint.colWebThick_twc_mm}
                    onChange={(e) => setJoint({ ...joint, colWebThick_twc_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('نسبت محوری ستون Pr/Py', 'Column Pr/Py')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{joint.colAxialRatio_PrPy.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.85}
                    step={0.05}
                    value={joint.colAxialRatio_PrPy}
                    onChange={(e) => setJoint({ ...joint, colAxialRatio_PrPy: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('برش ستون Vcol (kN)', 'Col. Shear Vcol')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{joint.colStoryShear_Vcol_kN}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={400}
                    step={10}
                    value={joint.colStoryShear_Vcol_kN}
                    onChange={(e) => setJoint({ ...joint, colStoryShear_Vcol_kN: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Visualization + Readouts */}
          <div className="lg:col-span-7 space-y-4">
            {!jointRes.ok ? (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                <XCircle className="w-5 h-5 shrink-0" />
                <span>{isFa ? jointRes.errorFa : jointRes.errorEn}</span>
              </div>
            ) : (
              <>
                <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <svg viewBox="0 0 440 230" className="w-full h-auto" role="img" aria-label="Interactive Beam Column Panel Zone Force Path">
                    {/* Column */}
                    <rect x="176" y="18" width="12" height="190" fill="#173B59" />
                    <rect x="252" y="18" width="12" height="190" fill="#173B59" />
                    <rect x="188" y="18" width="64" height="190" fill="#647783" fillOpacity="0.20" />

                    {/* Panel Zone fill (turns gold/red when doubler plate is triggered) */}
                    <rect
                      x="188"
                      y="74"
                      width="64"
                      height="80"
                      fill={jointRes.needsDoublerPlate ? '#B91C1C' : '#007AFF'}
                      fillOpacity={jointRes.needsDoublerPlate ? 0.28 : 0.16}
                      stroke={jointRes.needsDoublerPlate ? '#B91C1C' : '#007AFF'}
                      strokeWidth={jointRes.needsDoublerPlate ? 2.2 : 1.4}
                      strokeDasharray="4 2"
                    />
                    <text x="220" y="112" textAnchor="middle" className="fill-[#173B59] dark:fill-white text-[9.5px] font-bold">
                      Vpz = {jointRes.panelZoneDemand_Vpz_kN.toFixed(0)} kN
                    </text>
                    <text x="220" y="126" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[8.5px] font-bold">
                      DCR = {jointRes.panelZoneDcr.toFixed(2)}
                    </text>

                    {/* Continuity plates automatically highlighted if triggered */}
                    <rect
                      x="188"
                      y="74"
                      width="64"
                      height="7"
                      fill={jointRes.needsContinuityPlates ? '#007AFF' : 'transparent'}
                      stroke={jointRes.needsContinuityPlates ? '#173B59' : '#647783'}
                      strokeWidth={jointRes.needsContinuityPlates ? 1.3 : 0.8}
                      strokeDasharray={jointRes.needsContinuityPlates ? undefined : '3 2'}
                    />
                    <rect
                      x="188"
                      y="147"
                      width="64"
                      height="7"
                      fill={jointRes.needsContinuityPlates ? '#007AFF' : 'transparent'}
                      stroke={jointRes.needsContinuityPlates ? '#173B59' : '#647783'}
                      strokeWidth={jointRes.needsContinuityPlates ? 1.3 : 0.8}
                      strokeDasharray={jointRes.needsContinuityPlates ? undefined : '3 2'}
                    />

                    {/* Right Beam */}
                    <rect x="264" y="74" width="144" height="10" fill="#173B59" />
                    <rect x="264" y="144" width="144" height="10" fill="#173B59" />
                    <rect x="264" y="84" width="144" height="60" fill="#647783" fillOpacity="0.25" />

                    {/* Left Beam if 2-sided interior joint */}
                    {joint.nFramingSides === 2 && (
                      <>
                        <rect x="32" y="74" width="144" height="10" fill="#173B59" />
                        <rect x="32" y="144" width="144" height="10" fill="#173B59" />
                        <rect x="32" y="84" width="144" height="60" fill="#647783" fillOpacity="0.25" />
                      </>
                    )}

                    {/* Force couple arrows if moment joint */}
                    {joint.jointType !== 'simple_shear' && jointRes.flangeForce_Ff_kN > 0 && (
                      <>
                        <line x1="286" y1="64" x2="354" y2="64" stroke="#173B59" strokeWidth="2.4" />
                        <polygon points="358,64 349,60 349,68" fill="#173B59" />
                        <text x="322" y="57" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-100 text-[9px] font-bold">
                          T = {jointRes.flangeForce_Ff_kN.toFixed(0)} kN
                        </text>

                        <line x1="354" y1="166" x2="286" y2="166" stroke="#007AFF" strokeWidth="2.4" />
                        <polygon points="282,166 291,162 291,170" fill="#007AFF" />
                        <text x="322" y="179" textAnchor="middle" className="fill-[#0066D6] dark:fill-[#64B5FF] text-[9px] font-bold">
                          C = {jointRes.flangeForce_Ff_kN.toFixed(0)} kN
                        </text>

                        {joint.nFramingSides === 2 && (
                          <>
                            <line x1="86" y1="64" x2="154" y2="64" stroke="#007AFF" strokeWidth="2.4" />
                            <polygon points="158,64 149,60 149,68" fill="#007AFF" />
                            <line x1="154" y1="166" x2="86" y2="166" stroke="#173B59" strokeWidth="2.4" />
                            <polygon points="82,166 91,162 91,170" fill="#173B59" />
                          </>
                        )}
                      </>
                    )}

                    {/* Caption status */}
                    <text x="220" y="220" textAnchor="middle" className="fill-[#647783] dark:fill-slate-300 text-[9.5px] font-semibold">
                      {jointRes.needsContinuityPlates
                        ? t('ورق پیوستگی: الزامی (طلایی) · ', 'Continuity Plates: REQUIRED · ')
                        : t('ورق پیوستگی: غیرلازم · ', 'Continuity Plates: Not Required · ')}
                      {jointRes.needsDoublerPlate
                        ? t(`ورق مضاعف: الزامی (حداقل ${Math.ceil(jointRes.doublerThicknessReq_mm)} mm)`, `Doubler Plate: REQUIRED (≥ ${Math.ceil(jointRes.doublerThicknessReq_mm)} mm)`)
                        : t('ورق مضاعف: غیرلازم', 'Doubler Plate: Not Required')}
                    </text>
                  </svg>
                </div>

                {/* 4 Local & Panel Zone Limit State Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      label: t('خمش موضعی بال (J10.1)', 'Flange Bend (J10.1)'),
                      cap: jointRes.capFlangeLocalBending_kN,
                      dcr: jointRes.flbDcr,
                    },
                    {
                      label: t('تسلیم جان ستون (J10.2)', 'Web Yield (J10.2)'),
                      cap: jointRes.capWebLocalYielding_kN,
                      dcr: jointRes.wlyDcr,
                    },
                    {
                      label: t('لهیدگی جان ستون (J10.3)', 'Web Crippling (J10.3)'),
                      cap: jointRes.capWebCrippling_kN,
                      dcr: jointRes.wlcDcr,
                    },
                    {
                      label: t('برش چشمه اتصال (J10.6)', 'Panel Zone (J10.6)'),
                      cap: jointRes.panelZoneCap_kN,
                      dcr: jointRes.panelZoneDcr,
                    },
                  ].map((item, idx) => {
                    const failState = item.dcr > 1.0;
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border ${
                          failState
                            ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                            : 'bg-[#F4F6F8] dark:bg-[#0D1B28] border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="text-[11px] font-semibold text-[#647783] dark:text-slate-400">{item.label}</div>
                        <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                          {item.cap.toFixed(0)} <span className="text-xs font-normal">kN</span>
                        </div>
                        <div
                          className={`text-xs font-bold font-mono tabular-nums mt-0.5 ${
                            failState ? 'text-red-700 dark:text-red-300' : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          DCR = {item.dcr.toFixed(2)} {failState ? '· FAIL' : '· OK'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {jointRes.warningsFa.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                    {(isFa ? jointRes.warningsFa : jointRes.warningsEn).map((w, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#007AFF]" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: COLUMN BASE PLATE DESIGN (AISC J8 & DESIGN GUIDE 1)        */}
      {/* ================================================================= */}
      {tab === 'base_plate_details' && (
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#647783] dark:text-slate-400">
                {t('سناریوی آماده:', 'Presets:')}
              </span>
              <button
 type="button"
 onClick={() => setBase(DEFAULT_BASE)}
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('مثال درس (400×400)', 'Lesson Example (400×400)')}
              </button>
              <button
 type="button"
 onClick={() =>
 setBase({
 ...DEFAULT_BASE,
 axialLoad_Pr_kN: 2600,
 colDepth_d_mm: 300,
 colFlangeWidth_bf_mm: 300,
 plateLength_N_mm: 500,
 plateWidth_B_mm: 500,
 plateThickness_tp_mm: 40,
 plateFy_MPa: 345,
 concreteFc_MPa: 30,
 sqrtA2OverA1: 2.0,
 })
 }
 className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-[#007AFF]/65 text-[#173B59] dark:text-slate-200"
 >
                {t('ستون سنگین (A992)', 'Heavy Column (A992)')}
              </button>
            </div>

            <div className="space-y-3 bg-[#F4F6F8] dark:bg-[#0D1B28] p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <label className="block">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{t(`بار فشاری ستون Pr (${format === 'LRFD' ? 'Pu' : 'Pa'})`, `Column Axial Load Pr`)}</span>
                  <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{base.axialLoad_Pr_kN} kN</span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={4500}
                  step={50}
                  value={base.axialLoad_Pr_kN}
                  onChange={(e) => setBase({ ...base, axialLoad_Pr_kN: Number(e.target.value) })}
                  className="w-full accent-[#007AFF]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('عمق ستون d (mm)', 'Col. d (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{base.colDepth_d_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={160}
                    max={450}
                    step={10}
                    value={base.colDepth_d_mm}
                    onChange={(e) => {
                      const d = Number(e.target.value);
                      setBase({ ...base, colDepth_d_mm: d, plateLength_N_mm: Math.max(d + 40, base.plateLength_N_mm) });
                    }}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('عرض بال bf (mm)', 'Col. bf (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{base.colFlangeWidth_bf_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={160}
                    max={400}
                    step={10}
                    value={base.colFlangeWidth_bf_mm}
                    onChange={(e) => {
                      const bf = Number(e.target.value);
                      setBase({ ...base, colFlangeWidth_bf_mm: bf, plateWidth_B_mm: Math.max(bf + 40, base.plateWidth_B_mm) });
                    }}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('طول صفحه N (mm)', 'Plate N (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{base.plateLength_N_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={base.colDepth_d_mm}
                    max={800}
                    step={20}
                    value={base.plateLength_N_mm}
                    onChange={(e) => setBase({ ...base, plateLength_N_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('عرض صفحه B (mm)', 'Plate B (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{base.plateWidth_B_mm}</span>
                  </div>
                  <input
                    type="range"
                    min={base.colFlangeWidth_bf_mm}
                    max={800}
                    step={20}
                    value={base.plateWidth_B_mm}
                    onChange={(e) => setBase({ ...base, plateWidth_B_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('ضخامت انتخابی tp (mm)', 'Chosen tp (mm)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{base.plateThickness_tp_mm} mm</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={70}
                    step={2}
                    value={base.plateThickness_tp_mm}
                    onChange={(e) => setBase({ ...base, plateThickness_tp_mm: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>

                <label className="block">
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{t('ضریب محصورشدگی √(A2/A1)', 'Confinement √(A2/A1)')}</span>
                    <span className="font-mono tabular-nums text-[#173B59] dark:text-[#64B5FF]">{base.sqrtA2OverA1.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={2.0}
                    step={0.1}
                    value={base.sqrtA2OverA1}
                    onChange={(e) => setBase({ ...base, sqrtA2OverA1: Number(e.target.value) })}
                    className="w-full accent-[#007AFF]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">{t('فولاد صفحه Fy', 'Plate Fy')}</span>
                  <select
                    value={base.plateFy_MPa}
                    onChange={(e) => setBase({ ...base, plateFy_MPa: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white"
                  >
                    <option value={240}>ST37 (240 MPa)</option>
                    <option value={250}>A36 (250 MPa)</option>
                    <option value={345}>A572-50 (345 MPa)</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-[#173B59] dark:text-slate-200">{t('بتن پی f′c', 'Footing f′c')}</span>
                  <select
                    value={base.concreteFc_MPa}
                    onChange={(e) => setBase({ ...base, concreteFc_MPa: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B28] px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-900 dark:text-white"
                  >
                    <option value={21}>C20 (21 MPa)</option>
                    <option value={25}>C25 (25 MPa)</option>
                    <option value={30}>C30 (30 MPa)</option>
                    <option value={35}>C35 (35 MPa)</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          {/* Visualization + Readouts */}
          <div className="lg:col-span-7 space-y-4">
            {!baseRes.ok ? (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                <XCircle className="w-5 h-5 shrink-0" />
                <span>{isFa ? baseRes.errorFa : baseRes.errorEn}</span>
              </div>
            ) : (
              <>
                <div className="bg-[#F4F6F8] dark:bg-[#0B1722] rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                  <svg viewBox="0 0 440 220" className="w-full h-auto" role="img" aria-label="Column Base Plate Plan and Bearing Elevation">
                    {/* Left: Plan View scaled to fit */}
                    <text x="115" y="20" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
                      {t('پلان صفحه‌ستون و طره‌های m و n', 'Base Plate Plan & Cantilevers (m, n)')}
                    </text>
                    {(() => {
                      const scale = Math.min(148 / base.plateLength_N_mm, 136 / base.plateWidth_B_mm);
                      const pw = base.plateLength_N_mm * scale;
                      const ph = base.plateWidth_B_mm * scale;
                      const px = 115 - pw / 2;
                      const py = 112 - ph / 2;
                      const cw = base.colDepth_d_mm * scale;
                      const ch = base.colFlangeWidth_bf_mm * scale;
                      const cx = 115 - cw / 2;
                      const cy = 112 - ch / 2;
                      const coreW = 0.95 * cw;
                      const coreH = 0.80 * ch;
                      return (
                        <g>
                          <rect x={px} y={py} width={pw} height={ph} rx="4" fill="#647783" fillOpacity="0.20" stroke="#173B59" strokeWidth="1.8" />
                          {/* 4 anchor bolts */}
                          <circle cx={px + 12} cy={py + 12} r="3.2" fill="#007AFF" stroke="#173B59" strokeWidth="1" />
                          <circle cx={px + pw - 12} cy={py + 12} r="3.2" fill="#007AFF" stroke="#173B59" strokeWidth="1" />
                          <circle cx={px + 12} cy={py + ph - 12} r="3.2" fill="#007AFF" stroke="#173B59" strokeWidth="1" />
                          <circle cx={px + pw - 12} cy={py + ph - 12} r="3.2" fill="#007AFF" stroke="#173B59" strokeWidth="1" />
                          {/* Effective bearing core 0.95d x 0.80bf */}
                          <rect
                            x={115 - coreW / 2}
                            y={112 - coreH / 2}
                            width={coreW}
                            height={coreH}
                            fill="#007AFF"
                            fillOpacity="0.18"
                            stroke="#007AFF"
                            strokeWidth="1.2"
                            strokeDasharray="3 2"
                          />
                          {/* Column H-section */}
                          <rect x={cx} y={cy} width="7" height={ch} fill="#173B59" />
                          <rect x={cx + cw - 7} y={cy} width="7" height={ch} fill="#173B59" />
                          <rect x={cx + 7} y={112 - 3.5} width={Math.max(4, cw - 14)} height="7" fill="#173B59" />
                          {/* Dimensions */}
                          <text x="115" y={py + ph + 14} textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[8.5px] font-bold">
                            N = {base.plateLength_N_mm} · m = {baseRes.cantilever_m_mm.toFixed(1)} mm
                          </text>
                          <text x="115" y={py - 6} textAnchor="middle" className="fill-[#647783] dark:fill-slate-400 text-[8.5px] font-bold">
                            B = {base.plateWidth_B_mm} · n = {baseRes.cantilever_n_mm.toFixed(1)} mm
                          </text>
                        </g>
                      );
                    })()}

                    <line x1="226" y1="22" x2="226" y2="200" stroke="#647783" strokeOpacity="0.35" strokeDasharray="3 3" />

                    {/* Right: Elevation showing bearing pressure & thickness */}
                    <text x="334" y="20" textAnchor="middle" className="fill-[#173B59] dark:fill-[#93C0E0] text-[10px] font-bold">
                      {t('برش قائم: فشار اتکایی و خمش طره', 'Elevation: Bearing & Plate Bending')}
                    </text>
                    {/* Column shaft */}
                    <rect x="304" y="42" width="60" height="72" fill="#173B59" fillOpacity="0.85" />
                    {/* Downward Pr */}
                    <line x1="334" y1="26" x2="334" y2="48" stroke="#007AFF" strokeWidth="2.8" />
                    <polygon points="334,54 329,44 339,44" fill="#007AFF" />
                    {/* Base plate */}
                    <rect x="262" y="114" width="144" height="16" fill="#007AFF" stroke="#173B59" strokeWidth="1.5" />
                    <text x="334" y="125" textAnchor="middle" className="fill-[#0F2537] text-[8.5px] font-extrabold">
                      tp = {base.plateThickness_tp_mm} mm (req {baseRes.requiredThickness_tmin_mm.toFixed(1)})
                    </text>
                    {/* Non-shrink grout */}
                    <rect x="256" y="130" width="156" height="8" fill="#647783" fillOpacity="0.55" />
                    {/* Concrete pedestal */}
                    <rect x="244" y="138" width="180" height="36" fill="#647783" fillOpacity="0.20" stroke="#647783" strokeWidth="1.2" />
                    {/* Upward uniform bearing pressure arrows */}
                    {[272, 297, 322, 347, 372, 396].map((x) => (
                      <g key={x}>
                        <line x1={x} y1="168" x2={x} y2="146" stroke="#173B59" strokeWidth="1.5" />
                        <polygon points={`${x},142 ${x - 3},149 ${x + 3},149`} fill="#173B59" />
                      </g>
                    ))}
                    <text x="334" y="192" textAnchor="middle" className="fill-[#173B59] dark:fill-slate-200 text-[9px] font-bold">
                      fp = {baseRes.bearingPressure_fp_MPa.toFixed(2)} MPa · l_gov = {baseRes.governingCantilever_l_mm.toFixed(1)} mm
                    </text>
                  </svg>
                </div>

                {/* Status Banner */}
                <div
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border ${
                    baseRes.isAdequate
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-900 dark:text-red-200'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {baseRes.isAdequate ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
                    <span>
                      {baseRes.isAdequate
                        ? t('کافی — اتکای بتن و ضخامت صفحه‌ستون ایمن است (PASS)', 'ADEQUATE — Bearing & Base Plate Thickness Pass (PASS)')
                        : t('ناکافی — افزایش ابعاد B×N یا ضخامت tp لازم است (FAIL)', 'INADEQUATE — Increase B×N or Plate Thickness tp (FAIL)')}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-extrabold">
                    t_min = {baseRes.requiredThickness_tmin_mm.toFixed(1)} mm
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('ظرفیت اتکایی بتن', 'Concrete Bearing Cap.')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {baseRes.concreteBearingCap_kN.toFixed(0)} <span className="text-xs font-normal">kN</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('نسبت اتکای بتن', 'Bearing DCR')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {baseRes.bearingDcr.toFixed(2)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('بازوی طره حاکم l', 'Governing l')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {baseRes.governingCantilever_l_mm.toFixed(1)} <span className="text-xs font-normal">mm</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F4F6F8] dark:bg-[#0D1B28] border border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#647783] dark:text-slate-400">{t('ضخامت لازم t_min', 'Required t_min')}</div>
                    <div className="text-base font-extrabold font-mono tabular-nums text-[#173B59] dark:text-white mt-0.5">
                      {baseRes.requiredThickness_tmin_mm.toFixed(1)} <span className="text-xs font-normal">mm</span>
                    </div>
                  </div>
                </div>

                {baseRes.warningsFa.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-3">
                    {(isFa ? baseRes.warningsFa : baseRes.warningsEn).map((w, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#007AFF]" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 5: INTERACTIVE 3D STEEL CONNECTIONS EXPLORER (19 AISC MODELS) */}
      {/* ================================================================= */}
      {tab === 'explorer_3d' && (
        <div className="p-3 sm:p-4">
          <Suspense
            fallback={
              <div className="h-[740px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] flex flex-col items-center justify-center gap-2 text-slate-600 dark:text-slate-300">
                <Box className="w-7 h-7 text-[#0284C7] animate-pulse" />
                <span className="text-xs font-bold">
                  {t('در حال آماده‌سازی نمایشگر سه‌بعدی اتصالات...', 'Loading 3D Steel Connections Viewer...')}
                </span>
              </div>
            }
          >
            <SteelConnections3DLab
              langMode={isFa ? 'fa' : 'en'}
              initialConnectionId={getRecommended3DConnectionForTab(lastAnalyticalTab)}
              embedded
            />
          </Suspense>
        </div>
      )}

      {/* Footer Educational Disclaimer */}
      <div className="px-5 py-2.5 bg-[#F4F6F8] dark:bg-[#0D1B28] border-t border-slate-200 dark:border-slate-800 text-[11px] text-[#647783] dark:text-slate-400">
        {t(
          'تحلیل آموزشی بر پایه ANSI/AISC 360-22 (فصل J) و Design Guide 1 با واحدهای SI؛ برای طراحی اجرایی پروژه، کنترل کامل تمام حالات حدی، اثر اهرمی و جزئیات لرزه‌ای AISC 358 توسط مهندس محاسب الزامی است.',
          'Educational analysis per ANSI/AISC 360-22 (Chapter J) & Design Guide 1 in SI units; production connections require full limit-state, prying-action, and AISC 358 verification.'
        )}
      </div>
    </section>
  );
};
