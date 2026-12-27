import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Layers,
  ShieldAlert,
  Waypoints,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  analyzeRcCorbelPrecastLab18,
  analyzeRcPrestressBridgeLab19,
  analyzeRcSeismicSmfJointLab18,
  analyzeRcShearWallTallLab18,
  type JointConfinementClass,
  type PrestressMethod,
} from '../../lib/concrete/concrete_rc_advanced_labs';

export type ConcreteRcAdvancedTabId =
  | 'rc_smf_joint_lab18'
  | 'rc_wall_boundary_lab18'
  | 'rc_corbel_precast_lab18'
  | 'rc_prestress_bridge_lab19';

interface ConcreteRcAdvancedLabProps {
  langMode: LangMode;
  defaultTab?: ConcreteRcAdvancedTabId;
}

interface PrestressPreset {
  id: string;
  labelFa: string;
  labelEn: string;
  method: PrestressMethod;
  spanL_m: number;
  Ac_mm2: number;
  Ig_1e9mm4: number;
  yt_mm: number;
  yb_mm: number;
  bTopFlange_mm: number;
  Pi_kN: number;
  Aps_mm2: number;
  epMid_mm: number;
  epEnd_mm: number;
  fci_MPa: number;
  fc_MPa: number;
  MD_self_kNm: number;
  M_SDL_kNm: number;
}

const PRESTRESS_PRESETS: PrestressPreset[] = [
  {
    id: 'rect_building',
    labelFa: 'تیر مستطیلی ساختمانی (۱۴m)',
    labelEn: 'Building Rect Beam (14 m)',
    method: 'pretensioned',
    spanL_m: 14,
    Ac_mm2: 320_000,
    Ig_1e9mm4: 17.07,
    yt_mm: 400,
    yb_mm: 400,
    bTopFlange_mm: 400,
    Pi_kN: 1450,
    Aps_mm2: 1120,
    epMid_mm: 240,
    epEnd_mm: 40,
    fci_MPa: 32,
    fc_MPa: 45,
    MD_self_kNm: 195,
    M_SDL_kNm: 420,
  },
  {
    id: 'aashto_bridge',
    labelFa: 'تیر پل AASHTO Type IV (۲۸m)',
    labelEn: 'AASHTO Type IV Bridge (28 m)',
    method: 'pretensioned',
    spanL_m: 28,
    Ac_mm2: 509_000,
    Ig_1e9mm4: 108.5,
    yt_mm: 745,
    yb_mm: 625,
    bTopFlange_mm: 510,
    Pi_kN: 4200,
    Aps_mm2: 3200,
    epMid_mm: 470,
    epEnd_mm: 140,
    fci_MPa: 40,
    fc_MPa: 55,
    MD_self_kNm: 1220,
    M_SDL_kNm: 2650,
  },
  {
    id: 'pt_box_bridge',
    labelFa: 'عرشه جعبه‌ای پس‌کشیده (۴۸m)',
    labelEn: 'PT Box Girder Bridge (48 m)',
    method: 'post_tensioned',
    spanL_m: 48,
    Ac_mm2: 1_450_000,
    Ig_1e9mm4: 680.0,
    yt_mm: 950,
    yb_mm: 1050,
    bTopFlange_mm: 2200,
    Pi_kN: 12800,
    Aps_mm2: 9600,
    epMid_mm: 820,
    epEnd_mm: 120,
    fci_MPa: 38,
    fc_MPa: 50,
    MD_self_kNm: 9800,
    M_SDL_kNm: 12400,
  },
];

export const ConcreteRcAdvancedLab: React.FC<ConcreteRcAdvancedLabProps> = ({
  langMode,
  defaultTab = 'rc_smf_joint_lab18',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [activeTab, setActiveTab] = useState<ConcreteRcAdvancedTabId>(defaultTab);

  // ---------------- Tab 18A: SMF Capacity Design, SCWB & Joint Shear ----------------
  const [bw18, setBw18] = useState(400);
  const [hb18, setHb18] = useState(550);
  const [ln18, setLn18] = useState(6.0);
  const [asTop18, setAsTop18] = useState(1963); // 4Ø25
  const [asBot18, setAsBot18] = useState(1257); // 4Ø20
  const [dbBeam18, setDbBeam18] = useState(25);
  const [wGrav18, setWGrav18] = useState(32);
  const [bc18, setBc18] = useState(550);
  const [hc18, setHc18] = useState(550);
  const [mncTop18, setMncTop18] = useState(360);
  const [mncBot18, setMncBot18] = useState(380);
  const [puCol18, setPuCol18] = useState(1800);
  const [fc18, setFc18] = useState(30);
  const [fy18, setFy18] = useState(420);
  const [jointClass18, setJointClass18] = useState<JointConfinementClass>('interior_4faces');
  const [rhoS18, setRhoS18] = useState(0.016);

  const res18A = useMemo(
    () =>
      analyzeRcSeismicSmfJointLab18({
        bw_mm: bw18,
        hb_mm: hb18,
        db_eff_mm: hb18 - 60,
        ln_m: ln18,
        AsTop_mm2: asTop18,
        AsBot_mm2: asBot18,
        beamLongBarDia_mm: dbBeam18,
        wuGravity_kNm: wGrav18,
        bc_mm: bc18,
        hc_mm: hc18,
        luCol_m: 3.2,
        PuCol_kN: puCol18,
        MncTop_kNm: mncTop18,
        MncBot_kNm: mncBot18,
        colLongBarDia_mm: 22,
        fc_MPa: fc18,
        fy_MPa: fy18,
        fyt_MPa: 400,
        jointClass: jointClass18,
        hoopVolRatio_rhoS: rhoS18,
      }),
    [bw18, hb18, ln18, asTop18, asBot18, dbBeam18, wGrav18, bc18, hc18, puCol18, mncTop18, mncBot18, fc18, fy18, jointClass18, rhoS18]
  );

  // ---------------- Tab 18B: Special Structural Wall, SBE, Coupling Beam & Tall RC ----------------
  const [lw18, setLw18] = useState(5500);
  const [tw18, setTw18] = useState(350);
  const [hw18, setHw18] = useState(36); // 12 stories
  const [fcWall18, setFcWall18] = useState(35);
  const [rhoT18, setRhoT18] = useState(0.0045);
  const [rhoL18, setRhoL18] = useState(0.0045);
  const [puWall18, setPuWall18] = useState(8500);
  const [vuWall18, setVuWall18] = useState(3200);
  const [muWall18, setMuWall18] = useState(28000);
  const [cNeutral18, setCNeutral18] = useState(1150);
  const [drift18, setDrift18] = useState(0.009);
  const [cbSpan18, setCbSpan18] = useState(1400);
  const [cbDepth18, setCbDepth18] = useState(850);
  const [cbVu18, setCbVu18] = useState(920);
  const [colStress18, setColStress18] = useState(11.5);
  const [wallStress18, setWallStress18] = useState(5.2);
  const [creepPhi18, setCreepPhi18] = useState(1.8);

  const res18B = useMemo(
    () =>
      analyzeRcShearWallTallLab18({
        lw_mm: lw18,
        tw_mm: tw18,
        hw_m: hw18,
        fc_MPa: fcWall18,
        fy_MPa: 420,
        rhoT: rhoT18,
        rhoL: rhoL18,
        Pu_kN: puWall18,
        Vu_kN: vuWall18,
        Mu_kNm: muWall18,
        c_neutral_mm: cNeutral18,
        roofDriftRatio: drift18,
        cbClearSpan_mm: cbSpan18,
        cbDepth_mm: cbDepth18,
        cbWidth_mm: tw18,
        cbVu_kN: cbVu18,
        colServiceStress_MPa: colStress18,
        wallServiceStress_MPa: wallStress18,
        creepCoeffPhi: creepPhi18,
      }),
    [lw18, tw18, hw18, fcWall18, rhoT18, rhoL18, puWall18, vuWall18, muWall18, cNeutral18, drift18, cbSpan18, cbDepth18, cbVu18, colStress18, wallStress18, creepPhi18]
  );

  // ---------------- Tab 18C: Corbel STM & Precast Stripping/Handling ----------------
  const [bCorb, setBCorb] = useState(400);
  const [hCorb, setHCorb] = useState(500);
  const [avCorb, setAvCorb] = useState(220);
  const [vuCorb, setVuCorb] = useState(420);
  const [nucCorb, setNucCorb] = useState(95);
  const [fcCorb, setFcCorb] = useState(35);
  const [muCorb, setMuCorb] = useState(1.4);
  const [preSpan, setPreSpan] = useState(10.5);
  const [preWeight, setPreWeight] = useState(8.5);
  const [preSb, setPreSb] = useState(18.0);
  const [fciStrip, setFciStrip] = useState(22);
  const [dafStrip, setDafStrip] = useState(1.4);
  const [pickMode, setPickMode] = useState<'optimal_0207L' | 'end_pick'>('optimal_0207L');

  const res18C = useMemo(
    () =>
      analyzeRcCorbelPrecastLab18({
        b_mm: bCorb,
        h_mm: hCorb,
        d_mm: hCorb - 50,
        av_mm: avCorb,
        Vu_kN: vuCorb,
        Nuc_kN: nucCorb,
        fc_MPa: fcCorb,
        fy_MPa: 420,
        muFriction: muCorb,
        precastSpan_m: preSpan,
        precastWeight_kNm: preWeight,
        precastSb_1e6mm3: preSb,
        fci_stripping_MPa: fciStrip,
        liftingDaf: dafStrip,
        pickMode,
      }),
    [bCorb, hCorb, avCorb, vuCorb, nucCorb, fcCorb, muCorb, preSpan, preWeight, preSb, fciStrip, dafStrip, pickMode]
  );

  // ---------------- Tab 19: Prestressed / Post-Tensioned Concrete & Bridges ----------------
  const [activePresetId, setActivePresetId] = useState<string>('aashto_bridge');
  const [psMethod, setPsMethod] = useState<PrestressMethod>('pretensioned');
  const [psSpan, setPsSpan] = useState(28);
  const [psAc, setPsAc] = useState(509_000);
  const [psIg, setPsIg] = useState(108.5);
  const [psYt, setPsYt] = useState(745);
  const [psYb, setPsYb] = useState(625);
  const [psBTop, setPsBTop] = useState(510);
  const [psPi, setPsPi] = useState(4200);
  const [psAps, setPsAps] = useState(3200);
  const [psEpMid, setPsEpMid] = useState(470);
  const [psEpEnd, setPsEpEnd] = useState(140);
  const [psFci, setPsFci] = useState(40);
  const [psFc, setPsFc] = useState(55);
  const [psMD, setPsMD] = useState(1220);
  const [psMSDL, setPsMSDL] = useState(2650);

  const applyPrestressPreset = (preset: PrestressPreset) => {
    setActivePresetId(preset.id);
    setPsMethod(preset.method);
    setPsSpan(preset.spanL_m);
    setPsAc(preset.Ac_mm2);
    setPsIg(preset.Ig_1e9mm4);
    setPsYt(preset.yt_mm);
    setPsYb(preset.yb_mm);
    setPsBTop(preset.bTopFlange_mm);
    setPsPi(preset.Pi_kN);
    setPsAps(preset.Aps_mm2);
    setPsEpMid(preset.epMid_mm);
    setPsEpEnd(preset.epEnd_mm);
    setPsFci(preset.fci_MPa);
    setPsFc(preset.fc_MPa);
    setPsMD(preset.MD_self_kNm);
    setPsMSDL(preset.M_SDL_kNm);
  };

  const res19 = useMemo(
    () =>
      analyzeRcPrestressBridgeLab19({
        method: psMethod,
        spanL_m: psSpan,
        Ac_mm2: psAc,
        Ig_1e9mm4: psIg,
        yt_mm: psYt,
        yb_mm: psYb,
        bTopFlange_mm: psBTop,
        Pi_kN: psPi,
        Aps_mm2: psAps,
        fpu_MPa: 1860,
        epMid_mm: psEpMid,
        epEnd_mm: psEpEnd,
        fci_MPa: psFci,
        fc_MPa: psFc,
        MD_self_kNm: psMD,
        M_SDL_kNm: psMSDL,
      }),
    [psMethod, psSpan, psAc, psIg, psYt, psYb, psBTop, psPi, psAps, psEpMid, psEpEnd, psFci, psFc, psMD, psMSDL]
  );

  const tabs: { id: ConcreteRcAdvancedTabId; icon: React.ReactNode; labelFa: string; labelEn: string }[] = [
    {
      id: 'rc_smf_joint_lab18',
      icon: <ShieldAlert className="w-4 h-4" />,
      labelFa: 'آزمایشگاه ۱۸الف: قاب خمشی ویژه و چشمه اتصال',
      labelEn: 'Lab 18A: SMF Capacity & Joint Shear',
    },
    {
      id: 'rc_wall_boundary_lab18',
      icon: <Building2 className="w-4 h-4" />,
      labelFa: 'آزمایشگاه ۱۸ب: دیوار برشی ویژه، SBE و برج‌ها',
      labelEn: 'Lab 18B: Special Wall, SBE & Tall RC',
    },
    {
      id: 'rc_corbel_precast_lab18',
      icon: <Layers className="w-4 h-4" />,
      labelFa: 'آزمایشگاه ۱۸ج: کنسول کوتاه STM و پیش‌ساخته',
      labelEn: 'Lab 18C: Corbel STM & Precast Lift',
    },
    {
      id: 'rc_prestress_bridge_lab19',
      icon: <Waypoints className="w-4 h-4" />,
      labelFa: 'آزمایشگاه ۱۹: بتن پیش‌تنیده، افت‌ها و پل',
      labelEn: 'Lab 19: Prestress, Losses & Bridges',
    },
  ];

  // Helper for SVG fiber stress mapping in Lab 19
  const stressToX = (sigma: number, centerX: number, maxAbs: number): number => {
    const safeMax = Math.max(5, maxAbs);
    const ratio = Math.max(-1, Math.min(1, sigma / safeMax));
    // Left of center = compression (-), Right of center = tension (+)
    return centerX + ratio * 46;
  };
  const maxStressScale19 = Math.max(
    18,
    Math.abs(res19.allowCompService_MPa),
    Math.abs(res19.sigmaTopService_MPa),
    Math.abs(res19.sigmaBotTransfer_MPa)
  );

  return (
    <section
      aria-label={uiLang === 'fa' ? 'آزمایشگاه مجازی سازه‌های لرزه‌ای، پیش‌ساخته و پیش‌تنیده' : 'Seismic, Precast & Prestressed RC Virtual Lab'}
      className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm"
    >
      {/* Header Bar */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {uiLang === 'fa'
                  ? 'آزمایشگاه‌های مجازی ۱۸ و ۱۹ — طراحی لرزه‌ای، دیوار برشی، کنسول/پیش‌ساخته و بتن پیش‌تنیده'
                  : 'Virtual Labs 18 & 19 — Seismic Capacity Design, Structural Walls, Corbels/Precast & Prestressing'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {uiLang === 'fa'
                  ? 'مبتنی بر ACI 318-19 (فصول ۱۶، ۱۸، ۲۰، ۲۳، ۲۴)، ACI 352R، PCI و مبحث نهم / استاندارد ۲۸۰۰ (واحدهای SI)'
                  : 'Based on ACI 318-19 (Ch. 16, 18, 20, 23, 24), ACI 352R, PCI & Iran INBR-9 / Standard 2800 (SI Units)'}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Tab Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2" role="tablist">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
 key={tab.id}
 type="button"
 role="tab"
 aria-selected={active}
 onClick={() => setActiveTab(tab.id)}
 className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-colors cursor-pointer text-start ${
 active
 ? 'bg-teal-700 text-white border-teal-700 dark:bg-teal-600 dark:border-teal-500'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-500'
 }`}
 >
                <span className="shrink-0">{tab.icon}</span>
                <span className="leading-snug">{uiLang === 'fa' ? tab.labelFa : tab.labelEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 18A: SMF CAPACITY DESIGN, SCWB & BEAM-COLUMN JOINT SHEAR          */}
      {/* ===================================================================== */}
      {activeTab === 'rc_smf_joint_lab18' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200 dark:divide-slate-800">
          {/* Controls Rail */}
          <div className="lg:col-span-5 p-5 space-y-4 bg-slate-50/40 dark:bg-[#0B1722]/60">
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'نوع محصورشدگی چشمه اتصال (γ — ACI 318 §18.8.4)' : 'Joint Confinement Class (γ — ACI 318 §18.8.4)'}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['interior_4faces', 'داخلی ۴ وجه (1.7)', 'Interior (1.7)'],
                    ['exterior_3faces', 'خارجی ۳ وجه (1.25)', 'Exterior (1.25)'],
                    ['corner_2faces', 'گوشه ۲ وجه (1.0)', 'Corner (1.0)'],
                  ] as const
                ).map(([val, faLbl, enLbl]) => (
                  <button
 key={val}
 type="button"
 onClick={() => setJointClass18(val)}
 className={`px-2 py-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
 jointClass18 === val
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {uiLang === 'fa' ? faLbl : enLbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'عرض تیر bw (mm)' : 'Beam bw (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{bw18}</span>
                </div>
                <input type="range" min={300} max={600} step={50} value={bw18} onChange={(e) => setBw18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ارتفاع تیر hb (mm)' : 'Beam hb (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{hb18}</span>
                </div>
                <input type="range" min={400} max={800} step={50} value={hb18} onChange={(e) => setHb18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'دهانه آزاد تیر ln (m)' : 'Clear Span ln (m)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{ln18.toFixed(1)}</span>
                </div>
                <input type="range" min={3.5} max={9.0} step={0.5} value={ln18} onChange={(e) => setLn18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بار ثقلی تیر wu (kN/m)' : 'Beam wu (kN/m)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{wGrav18}</span>
                </div>
                <input type="range" min={10} max={75} step={5} value={wGrav18} onChange={(e) => setWGrav18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'آرماتور منفی بالا As,top (mm²)' : 'Top Steel As,top (mm²)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{asTop18}</span>
                </div>
                <input type="range" min={800} max={4200} step={100} value={asTop18} onChange={(e) => setAsTop18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'آرماتور مثبت پایین As,bot (mm²)' : 'Bot Steel As,bot (mm²)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{asBot18}</span>
                </div>
                <input type="range" min={500} max={3200} step={100} value={asBot18} onChange={(e) => setAsBot18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'قطر میلگرد تیر db (mm)' : 'Beam Bar db (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">Ø{dbBeam18}</span>
                </div>
                <input type="range" min={16} max={32} step={2} value={dbBeam18} onChange={(e) => setDbBeam18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'عمق و عرض ستون hc=bc (mm)' : 'Column Size hc=bc (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{hc18}</span>
                </div>
                <input
                  type="range"
                  min={400}
                  max={850}
                  step={50}
                  value={hc18}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setHc18(v);
                    setBc18(v);
                  }}
                  className="w-full accent-teal-600"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ظرفیت خمشی ستون بالا Mnc,top' : 'Col Mnc,top (kN·m)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{mncTop18}</span>
                </div>
                <input type="range" min={150} max={900} step={20} value={mncTop18} onChange={(e) => setMncTop18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ظرفیت خمشی ستون پایین Mnc,bot' : 'Col Mnc,bot (kN·m)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{mncBot18}</span>
                </div>
                <input type="range" min={150} max={900} step={20} value={mncBot18} onChange={(e) => setMncBot18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'مقاومت بتن f\'c (MPa)' : 'Concrete f\'c (MPa)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{fc18}</span>
                </div>
                <input type="range" min={25} max={55} step={5} value={fc18} onChange={(e) => setFc18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'نسبت حجمی خاموت محصور ρs' : 'Confinement ρs (Mander)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{(rhoS18 * 100).toFixed(2)}%</span>
                </div>
                <input type="range" min={0.006} max={0.03} step={0.002} value={rhoS18} onChange={(e) => setRhoS18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>
            {/* Secondary compact inputs for Pu & fy */}
            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بار محوری ستون Pu (kN)' : 'Col Axial Pu (kN)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{puCol18}</span>
                </div>
                <input type="range" min={400} max={5000} step={200} value={puCol18} onChange={(e) => setPuCol18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'تسلیم فولاد fy (MPa)' : 'Steel fy (MPa)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{fy18}</span>
                </div>
                <input type="range" min={350} max={500} step={10} value={fy18} onChange={(e) => setFy18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>
          </div>

          {/* Live Stage & Results */}
          <div className="lg:col-span-7 p-5 space-y-4">
            {/* Live Parametric Joint SVG */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
              <svg viewBox="0 0 460 190" className="w-full h-auto" role="img" aria-label="Live SMF Beam-Column Joint Diagram">
                <rect x="0" y="0" width="460" height="190" rx="10" className="fill-slate-50 dark:fill-[#0B1722]" />
                {/* Column */}
                <rect x="195" y="14" width="70" height="162" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
                {/* Left Beam */}
                <rect x="28" y="68" width="167" height="54" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" />
                {/* Right Beam (only visible full opacity if interior) */}
                <rect
                  x="265"
                  y="68"
                  width="167"
                  height="54"
                  fill="#e2e8f0"
                  fillOpacity={jointClass18 === 'interior_4faces' ? 1 : 0.18}
                  stroke="#475569"
                  strokeDasharray={jointClass18 === 'interior_4faces' ? undefined : '4 3'}
                  strokeWidth="1.5"
                />
                {/* Plastic Hinge Zones 2h */}
                <rect x="130" y="70" width="63" height="50" fill="#14b8a6" fillOpacity="0.25" stroke="#0d9488" strokeWidth="1.2" />
                {jointClass18 === 'interior_4faces' && (
                  <rect x="267" y="70" width="63" height="50" fill="#14b8a6" fillOpacity="0.25" stroke="#0d9488" strokeWidth="1.2" />
                )}
                {/* Joint Core Panel */}
                <rect
                  x="195"
                  y="68"
                  width="70"
                  height="54"
                  fill={res18A.passesJointShear ? '#dcfce7' : '#fee2e2'}
                  stroke={res18A.passesJointShear ? '#059669' : '#dc2626'}
                  strokeWidth="2"
                />
                {/* Diagonal Compression Strut */}
                <line
                  x1="200"
                  y1="73"
                  x2="260"
                  y2="117"
                  stroke={res18A.passesJointShear ? '#047857' : '#dc2626'}
                  strokeWidth="3"
                  strokeDasharray="5 3"
                />
                {/* Force Vectors */}
                <line x1="150" y1="78" x2="192" y2="78" stroke="#2563eb" strokeWidth="2.2" />
                <text x="122" y="81" textAnchor="end" fill="#1d4ed8" className="text-[9px] font-bold">
                  T1={res18A.T1_top_kN.toFixed(0)}kN
                </text>
                {jointClass18 === 'interior_4faces' && (
                  <>
                    <line x1="268" y1="112" x2="310" y2="112" stroke="#2563eb" strokeWidth="2.2" />
                    <text x="315" y="115" fill="#1d4ed8" className="text-[9px] font-bold">
                      T2={res18A.T2_bot_kN.toFixed(0)}kN
                    </text>
                  </>
                )}
                {/* Column shear */}
                <line x1="230" y1="30" x2="262" y2="30" stroke="#7c3aed" strokeWidth="2" />
                <text x="270" y="33" fill="#6d28d9" className="text-[9px] font-bold">
                  Vcol={res18A.Vcol_joint_kN.toFixed(0)}kN
                </text>
                {/* Joint DCR Badge inside panel */}
                <text x="230" y="99" textAnchor="middle" fill={res18A.passesJointShear ? '#065f46' : '#991b1b'} className="text-[10px] font-bold">
                  DCR {res18A.jointShearDcr.toFixed(2)}
                </text>
                {/* Labels */}
                <text x="80" y="60" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[9px] font-bold">
                  Mpr⁻={res18A.MprNeg_kNm.toFixed(0)} kN·m · 2h={res18A.beamHingeLen2h_mm}mm
                </text>
                <text x="230" y="185" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[9px] font-semibold">
                  hc={hc18}mm vs 20·db={res18A.minColDepth20db_mm}mm | l_o={res18A.loCol_mm.toFixed(0)}mm · so≤{res18A.soCol_max_mm.toFixed(0)}mm
                </text>
              </svg>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'برش طراحی ظرفیت Ve' : 'Capacity Shear Ve'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {res18A.Ve_total_kN.toFixed(1)} kN
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  Sway {res18A.Ve_sway_kN.toFixed(0)} + Grav {res18A.Vgrav_kN.toFixed(0)}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'نسبت ستون قوی (SCWB)' : 'SCWB Ratio (≥ 1.20)'}
                </div>
                <div className={`text-base font-bold font-mono tabular-nums mt-0.5 flex items-center gap-1 ${res18A.passesScwb ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {res18A.passesScwb ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{res18A.scwbRatio.toFixed(2)}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  {res18A.sumMnc_kNm.toFixed(0)} / {res18A.sumMnb_kNm.toFixed(0)} kN·m
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'برش چشمه اتصال Vuj / φVnj' : 'Joint Shear Vuj / φVnj'}
                </div>
                <div className={`text-base font-bold font-mono tabular-nums mt-0.5 flex items-center gap-1 ${res18A.passesJointShear ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {res18A.passesJointShear ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{res18A.Vuj_kN.toFixed(0)} / {res18A.phiVnj_kN.toFixed(0)}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  γ = {res18A.jointGamma} · DCR = {res18A.jointShearDcr.toFixed(2)}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'محصورشدگی ماندر (fcc/f\'c)' : 'Mander Gain (fcc/f\'c)'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-teal-700 dark:text-teal-300 mt-0.5">
                  {res18A.manderFccRatio.toFixed(2)}×
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  εcu ≈ {(res18A.manderEpsCu * 1000).toFixed(1)}‰ · so≤{res18A.soBeam_max_mm.toFixed(0)}mm
                </div>
              </div>
            </div>

            {/* Detailing & Status Summary */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="flex items-center gap-1.5 font-medium">
                  {res18A.passesScwb ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />}
                  <span className="text-slate-700 dark:text-slate-200">
                    {uiLang === 'fa' ? `SCWB: ${res18A.passesScwb ? 'تأیید' : 'مردود'}` : `SCWB: ${res18A.passesScwb ? 'PASS' : 'FAIL'}`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  {res18A.passesJointShear ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />}
                  <span className="text-slate-700 dark:text-slate-200">
                    {uiLang === 'fa' ? `برش چشمه: ${res18A.passesJointShear ? 'تأیید' : 'مردود'}` : `Joint Shear: ${res18A.passesJointShear ? 'PASS' : 'FAIL'}`}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 font-medium">
                  {res18A.passesJointAnchorage ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />}
                  <span className="text-slate-700 dark:text-slate-200">
                    {uiLang === 'fa' ? `مهاری 20db: ${res18A.passesJointAnchorage ? 'تأیید' : 'لغزش'}` : `20db Anchorage: ${res18A.passesJointAnchorage ? 'PASS' : 'SLIP RISK'}`}
                  </span>
                </div>
              </div>

              {(uiLang === 'fa' ? res18A.warningsFa : res18A.warningsEn).length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1 text-rose-700 dark:text-rose-300">
                  {(uiLang === 'fa' ? res18A.warningsFa : res18A.warningsEn).map((w, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 18B: SPECIAL STRUCTURAL WALL, SBE, COUPLING BEAM & TALL RC        */}
      {/* ===================================================================== */}
      {activeTab === 'rc_wall_boundary_lab18' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200 dark:divide-slate-800">
          {/* Controls Rail */}
          <div className="lg:col-span-5 p-5 space-y-3.5 bg-slate-50/40 dark:bg-[#0B1722]/60 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-200">
              {uiLang === 'fa' ? 'مشخصات دیوار برشی ویژه و المان مرزی (ACI §18.10)' : 'Special Structural Wall & SBE Inputs (ACI §18.10)'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'طول دیوار lw (mm)' : 'Wall Length lw (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{lw18}</span>
                </div>
                <input type="range" min={2500} max={9000} step={250} value={lw18} onChange={(e) => setLw18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ضخامت دیوار tw (mm)' : 'Thickness tw (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{tw18}</span>
                </div>
                <input type="range" min={200} max={600} step={25} value={tw18} onChange={(e) => setTw18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ارتفاع کل دیوار hw (m)' : 'Total Height hw (m)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{hw18} m</span>
                </div>
                <input type="range" min={6} max={90} step={3} value={hw18} onChange={(e) => setHw18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بتن دیوار f\'c (MPa)' : 'Concrete f\'c (MPa)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{fcWall18}</span>
                </div>
                <input type="range" min={25} max={65} step={5} value={fcWall18} onChange={(e) => setFcWall18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'برش تقاضا Vu (kN)' : 'Wall Shear Vu (kN)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{vuWall18}</span>
                </div>
                <input type="range" min={800} max={9000} step={200} value={vuWall18} onChange={(e) => setVuWall18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'آرماتور افقی ρt (%)' : 'Horiz Web ρt (%)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{(rhoT18 * 100).toFixed(2)}%</span>
                </div>
                <input type="range" min={0.0025} max={0.012} step={0.0005} value={rhoT18} onChange={(e) => { const v = Number(e.target.value); setRhoT18(v); setRhoL18(Math.max(v, rhoL18)); }} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'عمق تار خنثی c (mm)' : 'Neutral Depth c (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{cNeutral18}</span>
                </div>
                <input type="range" min={350} max={2800} step={50} value={cNeutral18} onChange={(e) => setCNeutral18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'دریفت بام δu/hw' : 'Roof Drift δu/hw'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{(drift18 * 100).toFixed(2)}%</span>
                </div>
                <input type="range" min={0.004} max={0.02} step={0.001} value={drift18} onChange={(e) => setDrift18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'دهانه تیر پیوند ln,cb (mm)' : 'Coupling ln,cb (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{cbSpan18}</span>
                </div>
                <input type="range" min={900} max={2600} step={100} value={cbSpan18} onChange={(e) => setCbSpan18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'برش تیر پیوند Vu,cb (kN)' : 'Coupling Vu,cb (kN)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{cbVu18}</span>
                </div>
                <input type="range" min={250} max={1800} step={50} value={cbVu18} onChange={(e) => setCbVu18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'تنش سرویس ستون (MPa)' : 'Col Service σ (MPa)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{colStress18.toFixed(1)}</span>
                </div>
                <input type="range" min={4} max={20} step={0.5} value={colStress18} onChange={(e) => setColStress18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ضریب خزش بلندمدت φ' : 'Creep Coeff φ'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{creepPhi18.toFixed(1)}</span>
                </div>
                <input type="range" min={1.0} max={2.8} step={0.2} value={creepPhi18} onChange={(e) => setCreepPhi18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>
            {/* Compact extra sliders for Mu, Pu, cbDepth, wallStress */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'لنگر پایه Mu (MN·m)' : 'Base Mu (MN·m)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{(muWall18 / 1000).toFixed(1)}</span>
                </div>
                <input type="range" min={5000} max={70000} step={2500} value={muWall18} onChange={(e) => setMuWall18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بار محوری Pu (kN)' : 'Wall Pu (kN)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{puWall18}</span>
                </div>
                <input type="range" min={2000} max={25000} step={500} value={puWall18} onChange={(e) => setPuWall18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'عمق تیر پیوند h_cb (mm)' : 'Coupling h_cb (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{cbDepth18}</span>
                </div>
                <input type="range" min={500} max={1200} step={50} value={cbDepth18} onChange={(e) => setCbDepth18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'تنش سرویس هسته (MPa)' : 'Core Service σ (MPa)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{wallStress18.toFixed(1)}</span>
                </div>
                <input type="range" min={2} max={12} step={0.5} value={wallStress18} onChange={(e) => setWallStress18(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>
          </div>

          {/* Live Wall & Tall RC Stage */}
          <div className="lg:col-span-7 p-5 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
              <svg viewBox="0 0 460 190" className="w-full h-auto" role="img" aria-label="Live Structural Wall SBE and Coupling Beam Schematic">
                <rect x="0" y="0" width="460" height="190" rx="10" className="fill-slate-50 dark:fill-[#0B1722]" />
                {/* Wall Cross-Section (Plan) showing c and SBE l_be */}
                <text x="125" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold">
                  {uiLang === 'fa' ? 'مقطع افقی دیوار و طول SBE' : 'Wall Plan: Compression c & SBE l_be'}
                </text>
                <rect x="24" y="42" width="202" height="36" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="1.4" />
                {/* SBE boxes on both ends */}
                {(() => {
                  const sbeW = Math.min(82, Math.max(18, (res18B.sbeLength_mm / lw18) * 202));
                  const cW = Math.min(180, Math.max(14, (cNeutral18 / lw18) * 202));
                  const showSbe = res18B.sbeRequiredByDisp || res18B.sbeRequiredByStress;
                  return (
                    <>
                      <rect
                        x="24"
                        y="42"
                        width={sbeW}
                        height="36"
                        fill={showSbe ? '#007AFF' : '#10b981'}
                        fillOpacity="0.38"
                        stroke={showSbe ? '#007AFF' : '#059669'}
                        strokeWidth="1.6"
                      />
                      <rect
                        x={226 - sbeW}
                        y="42"
                        width={sbeW}
                        height="36"
                        fill={showSbe ? '#007AFF' : '#10b981'}
                        fillOpacity="0.38"
                        stroke={showSbe ? '#007AFF' : '#059669'}
                        strokeWidth="1.6"
                      />
                      <line x1={24 + cW} y1="34" x2={24 + cW} y2="88" stroke="#dc2626" strokeWidth="1.8" strokeDasharray="3 2" />
                      <text x={24 + cW} y="99" textAnchor="middle" fill="#dc2626" className="text-[8.5px] font-bold">
                        c={cNeutral18}mm (lim {res18B.cLimit_mm.toFixed(0)})
                      </text>
                    </>
                  );
                })()}
                <text x="125" y="118" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px]">
                  hw/lw = {res18B.aspectRatio_hw_lw.toFixed(2)} ({res18B.wallClass}) · αc = {res18B.alphaC.toFixed(2)}
                </text>

                {/* Tall Building Differential Shortening Bar Comparison */}
                <text x="125" y="142" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9px] font-bold">
                  {uiLang === 'fa' ? `اختلاف کوتاه‌شدگی محوری در ${hw18}m: ${res18B.diffShortening_mm.toFixed(1)} mm` : `Differential Axial Shortening @ ${hw18}m: ${res18B.diffShortening_mm.toFixed(1)} mm`}
                </text>
                <rect x="28" y="150" width={Math.min(190, res18B.colTotalShortening_mm * 2.2)} height="10" rx="2" fill="#0284c7" />
                <text x="224" y="158" textAnchor="end" className="fill-sky-700 dark:fill-sky-300 text-[8px] font-mono">
                  Col {res18B.colTotalShortening_mm.toFixed(1)}mm
                </text>
                <rect x="28" y="165" width={Math.min(190, res18B.wallTotalShortening_mm * 2.2)} height="10" rx="2" fill="#0d9488" />
                <text x="224" y="173" textAnchor="end" className="fill-teal-700 dark:fill-teal-300 text-[8px] font-mono">
                  Core {res18B.wallTotalShortening_mm.toFixed(1)}mm
                </text>

                {/* Right: Coupling Beam Elevation */}
                <line x1="248" y1="16" x2="248" y2="178" stroke="#cbd5e1" strokeWidth="1" />
                <text x="355" y="20" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold">
                  {uiLang === 'fa' ? 'تیر پیوند (ln/h و آرماتور قطری)' : 'Coupling Beam (ln/h & X-Bars)'}
                </text>
                <rect x="262" y="42" width="38" height="110" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
                <rect x="406" y="42" width="38" height="110" fill="#cbd5e1" stroke="#475569" strokeWidth="1.3" />
                <rect x="300" y="68" width="106" height="52" fill={res18B.cbDiagonalMandatory ? '#F2F8FF' : '#e0f2fe'} stroke="#0284c7" strokeWidth="1.4" />
                {res18B.cbDiagonalMandatory ? (
                  <>
                    <line x1="304" y1="73" x2="402" y2="115" stroke="#dc2626" strokeWidth="2.8" />
                    <line x1="304" y1="115" x2="402" y2="73" stroke="#dc2626" strokeWidth="2.8" />
                    <text x="353" y="61" textAnchor="middle" fill="#dc2626" className="text-[8.5px] font-bold">
                      X-Bars Mandatory (α={res18B.cbDiagAngle_deg.toFixed(1)}°)
                    </text>
                  </>
                ) : (
                  <>
                    <line x1="306" y1="76" x2="400" y2="76" stroke="#0284c7" strokeWidth="2" />
                    <line x1="306" y1="112" x2="400" y2="112" stroke="#0284c7" strokeWidth="2" />
                    <text x="353" y="61" textAnchor="middle" fill="#0369a1" className="text-[8.5px] font-bold">
                      Conventional Hoops OK
                    </text>
                  </>
                )}
                <text x="353" y="138" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[8.5px] font-mono">
                  ln/h={res18B.cbAspectRatio.toFixed(2)} · Avd={res18B.cbAvd_req_mm2.toFixed(0)} mm²
                </text>
                <text x="353" y="168" textAnchor="middle" className="fill-slate-500 text-[8px] font-mono">
                  h_be ≥ {res18B.sbeHeight_mm.toFixed(0)} mm · l_be ≥ {res18B.sbeLength_mm.toFixed(0)} mm
                </text>
              </svg>
            </div>

            {/* Wall & SBE Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'ظرفیت برشی دیوار φVn' : 'Wall Shear φVn'}
                </div>
                <div className={`text-base font-bold font-mono tabular-nums mt-0.5 flex items-center gap-1 ${res18B.passesWallShear ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {res18B.passesWallShear ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{res18B.phiVn_kN.toFixed(0)} kN</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  DCR = {res18B.shearDcr.toFixed(2)} · 2-Curtain: {res18B.twoCurtainsRequired ? 'Yes' : 'No'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'المان مرزی (تغییرمکان)' : 'SBE (Displacement)'}
                </div>
                <div className={`text-sm font-bold mt-0.5 flex items-center gap-1 ${res18B.sbeRequiredByDisp ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {res18B.sbeRequiredByDisp ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{res18B.sbeRequiredByDisp ? (uiLang === 'fa' ? 'SBE الزامی' : 'SBE Required') : (uiLang === 'fa' ? 'معمولی' : 'OBE Only')}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  c_lim = {res18B.cLimit_mm.toFixed(0)} mm
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'المان مرزی (تنش 0.2f\'c)' : 'SBE (Stress 0.2f\'c)'}
                </div>
                <div className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${res18B.sbeRequiredByStress ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                  {res18B.edgeCompStress_MPa.toFixed(1)} MPa
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  Limit {res18B.sbeStressThreshold_MPa.toFixed(1)} MPa
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'آرماتور قطری تیر پیوند' : 'Coupling Diag Avd'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-teal-700 dark:text-teal-300 mt-0.5">
                  {res18B.cbAvd_req_mm2.toFixed(0)} mm²
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  {res18B.passesCouplingBeamCap ? 'Cap OK' : 'Exceeds 0.83√f\'c'}
                </div>
              </div>
            </div>

            {(uiLang === 'fa' ? res18B.warningsFa : res18B.warningsEn).length > 0 && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 p-3.5 text-xs space-y-1 text-amber-900 dark:text-amber-200">
                {(uiLang === 'fa' ? res18B.warningsFa : res18B.warningsEn).map((w, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 18C: CORBEL STM / SHEAR-FRICTION & PRECAST STRIPPING/HANDLING     */}
      {/* ===================================================================== */}
      {activeTab === 'rc_corbel_precast_lab18' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200 dark:divide-slate-800">
          {/* Controls Rail */}
          <div className="lg:col-span-5 p-5 space-y-4 bg-slate-50/40 dark:bg-[#0B1722]/60 text-xs">
            <div className="space-y-2.5">
              <div className="font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'بخش ۱: کنسول کوتاه (Corbel — ACI 318 §16.5 & Ch. 23)' : 'Part 1: Corbel D-Region (ACI 318 §16.5 & Ch. 23)'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'عرض کنسول b (mm)' : 'Width b (mm)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{bCorb}</span>
                  </div>
                  <input type="range" min={250} max={650} step={50} value={bCorb} onChange={(e) => setBCorb(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ارتفاع کل h (mm)' : 'Total Depth h (mm)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{hCorb}</span>
                  </div>
                  <input type="range" min={300} max={750} step={50} value={hCorb} onChange={(e) => setHCorb(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'دهانه برشی av (mm)' : 'Shear Span av (mm)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{avCorb}</span>
                  </div>
                  <input type="range" min={100} max={500} step={20} value={avCorb} onChange={(e) => setAvCorb(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بار قائم Vu (kN)' : 'Vertical Vu (kN)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{vuCorb}</span>
                  </div>
                  <input type="range" min={120} max={1200} step={30} value={vuCorb} onChange={(e) => setVuCorb(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'کشش افقی Nuc (kN)' : 'Horiz Tension Nuc (kN)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{nucCorb}</span>
                  </div>
                  <input type="range" min={0} max={300} step={15} value={nucCorb} onChange={(e) => setNucCorb(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ضریب اصطکاک μ' : 'Friction Coeff μ'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{muCorb.toFixed(1)}</span>
                  </div>
                  <input type="range" min={0.6} max={1.4} step={0.2} value={muCorb} onChange={(e) => setMuCorb(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'مقاومت بتن کنسول f\'c (MPa)' : 'Corbel f\'c (MPa)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{fcCorb}</span>
                </div>
                <input type="range" min={25} max={55} step={5} value={fcCorb} onChange={(e) => setFcCorb(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'بخش ۲: قالب‌برداری و بلندکردن قطعه پیش‌ساخته (PCI)' : 'Part 2: Precast Stripping & Handling Lift (PCI)'}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
 type="button"
 onClick={() => setPickMode('optimal_0207L')}
 className={`px-2 py-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
 pickMode === 'optimal_0207L'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'قلاب بهینه 0.207L (−۸۳٪ لنگر)' : 'Optimal 0.207L Pick (−83% M)'}
                </button>
                <button
 type="button"
 onClick={() => setPickMode('end_pick')}
 className={`px-2 py-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
 pickMode === 'end_pick'
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                  {uiLang === 'fa' ? 'بلندکردن از دو انتها (wL²/8)' : 'Two-End Pick (wL²/8)'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'طول قطعه L (m)' : 'Member L (m)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{preSpan.toFixed(1)}</span>
                  </div>
                  <input type="range" min={5} max={18} step={0.5} value={preSpan} onChange={(e) => setPreSpan(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'وزن واحد w (kN/m)' : 'Self-Weight w (kN/m)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{preWeight.toFixed(1)}</span>
                  </div>
                  <input type="range" min={3} max={18} step={0.5} value={preWeight} onChange={(e) => setPreWeight(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'مدول مقطع Sb (×10⁶mm³)' : 'Section Sb (×10⁶mm³)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{preSb.toFixed(1)}</span>
                  </div>
                  <input type="range" min={6} max={45} step={1} value={preSb} onChange={(e) => setPreSb(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>

                <label className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بتن جوان f\'ci (MPa)' : 'Stripping f\'ci (MPa)'}</span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{fciStrip}</span>
                  </div>
                  <input type="range" min={16} max={38} step={2} value={fciStrip} onChange={(e) => setFciStrip(Number(e.target.value))} className="w-full accent-teal-600" />
                </label>
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'ضریب مکش قالب و ضربه (DAF)' : 'Suction & Impact Factor (DAF)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{dafStrip.toFixed(2)}×</span>
                </div>
                <input type="range" min={1.1} max={1.9} step={0.1} value={dafStrip} onChange={(e) => setDafStrip(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>
          </div>

          {/* Live Corbel & Precast Stage */}
          <div className="lg:col-span-7 p-5 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
              <svg viewBox="0 0 460 185" className="w-full h-auto" role="img" aria-label="Live Corbel STM and Precast Stripping Diagram">
                <rect x="0" y="0" width="460" height="185" rx="10" className="fill-slate-50 dark:fill-[#0B1722]" />
                {/* Left: Live Corbel STM */}
                <text x="115" y="18" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold">
                  {uiLang === 'fa' ? 'مدل دستک–مهار کنسول (STM)' : 'Live Corbel Strut-and-Tie'}
                </text>
                <rect x="28" y="30" width="44" height="132" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
                <polygon points="72,56 186,56 186,104 72,144" fill="#e2e8f0" stroke="#475569" strokeWidth="1.4" />
                {/* Live Tie & Strut */}
                <line x1="50" y1="68" x2="156" y2="68" stroke="#2563eb" strokeWidth="3" />
                <line
                  x1="154"
                  y1="68"
                  x2="66"
                  y2="132"
                  stroke={res18C.passesStmAngle25 && res18C.passesCorbelShearCap ? '#059669' : '#dc2626'}
                  strokeWidth="3.2"
                  strokeDasharray="5 3"
                />
                <circle cx="154" cy="68" r="4" fill="#1e293b" />
                <circle cx="66" cy="132" r="4" fill="#1e293b" />
                <text x="118" y="63" textAnchor="middle" fill="#1d4ed8" className="text-[8.5px] font-bold">
                  Tie T={res18C.stmTieForce_kN.toFixed(0)} kN
                </text>
                <text x="135" y="124" fill="#047857" className="text-[8.5px] font-bold">
                  θ={res18C.stmStrutAngle_deg.toFixed(1)}°
                </text>
                <text x="115" y="176" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono">
                  av/d={res18C.av_over_d.toFixed(2)} · Asc={res18C.AscDesign_mm2.toFixed(0)} · Ah={res18C.AhStirrups_mm2.toFixed(0)} mm²
                </text>

                {/* Right: Live Precast Lift Mode */}
                <line x1="228" y1="16" x2="228" y2="174" stroke="#cbd5e1" strokeWidth="1" />
                <text x="344" y="18" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold">
                  {uiLang === 'fa' ? 'تنش قالب‌برداری پیش‌ساخته' : 'Precast Lifting Flexural Check'}
                </text>
                <rect x="248" y="76" width="192" height="24" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1.4" />
                {pickMode === 'optimal_0207L' ? (
                  <>
                    <line x1="288" y1="42" x2="288" y2="76" stroke="#059669" strokeWidth="2.2" />
                    <line x1="400" y1="42" x2="400" y2="76" stroke="#059669" strokeWidth="2.2" />
                    <circle cx="288" cy="76" r="3.5" fill="#059669" />
                    <circle cx="400" cy="76" r="3.5" fill="#059669" />
                    <path d="M 248 128 Q 268 118 288 114 Q 344 138 400 114 Q 420 118 440 128" fill="none" stroke="#059669" strokeWidth="2.4" />
                  </>
                ) : (
                  <>
                    <line x1="254" y1="42" x2="254" y2="76" stroke="#dc2626" strokeWidth="2.2" />
                    <line x1="434" y1="42" x2="434" y2="76" stroke="#dc2626" strokeWidth="2.2" />
                    <circle cx="254" cy="76" r="3.5" fill="#dc2626" />
                    <circle cx="434" cy="76" r="3.5" fill="#dc2626" />
                    <path d="M 248 128 Q 344 166 440 128" fill="none" stroke="#dc2626" strokeWidth="2.4" />
                  </>
                )}
                <text x="344" y="156" textAnchor="middle" fill={res18C.passesPrecastLiftUncracked ? '#047857' : '#dc2626'} className="text-[9px] font-bold">
                  σt = {res18C.liftTensileStress_MPa.toFixed(2)} MPa vs fr,ci = {res18C.frStripping_MPa.toFixed(2)} MPa
                </text>
                <text x="344" y="174" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-mono">
                  M_lift = {res18C.Mlift_kNm.toFixed(1)} kN·m (DAF={dafStrip.toFixed(2)}×)
                </text>
              </svg>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'آرماتور کششی اصلی Asc' : 'Primary Tie Asc'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-teal-700 dark:text-teal-300 mt-0.5">
                  {res18C.AscDesign_mm2.toFixed(0)} mm²
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  Af={res18C.Af_mm2.toFixed(0)} · Avf={res18C.Avf_mm2.toFixed(0)}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'خاموت بسته افقی Ah' : 'Closed Stirrups Ah'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {res18C.AhStirrups_mm2.toFixed(0)} mm²
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  Nuc,des={res18C.NucDesign_kN.toFixed(0)} kN
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'سقف برش اصطکاکی φVn' : 'Shear-Friction Cap'}
                </div>
                <div className={`text-base font-bold font-mono tabular-nums mt-0.5 flex items-center gap-1 ${res18C.passesCorbelShearCap ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {res18C.passesCorbelShearCap ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{res18C.phiVnCap_kN.toFixed(0)} kN</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  av/d = {res18C.av_over_d.toFixed(2)} {res18C.isValidCorbel ? '≤ 1.0' : '> 1.0'}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'وضعیت قالب‌برداری پیش‌ساخته' : 'Precast Lift Status'}
                </div>
                <div className={`text-sm font-bold mt-0.5 flex items-center gap-1 ${res18C.passesPrecastLiftUncracked ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {res18C.passesPrecastLiftUncracked ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{res18C.passesPrecastLiftUncracked ? (uiLang === 'fa' ? 'بدون ترک' : 'Uncracked') : (uiLang === 'fa' ? 'ترک‌خوردگی!' : 'Cracking!')}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  {res18C.liftTensileStress_MPa.toFixed(2)} / {res18C.frStripping_MPa.toFixed(2)} MPa
                </div>
              </div>
            </div>

            {(uiLang === 'fa' ? res18C.warningsFa : res18C.warningsEn).length > 0 && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-950/20 p-3.5 text-xs space-y-1 text-rose-800 dark:text-rose-200">
                {(uiLang === 'fa' ? res18C.warningsFa : res18C.warningsEn).map((w, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 19: PRESTRESSED / POST-TENSIONED CONCRETE & CONCRETE BRIDGES      */}
      {/* ===================================================================== */}
      {activeTab === 'rc_prestress_bridge_lab19' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-slate-200 dark:divide-slate-800">
          {/* Controls Rail */}
          <div className="lg:col-span-5 p-5 space-y-4 bg-slate-50/40 dark:bg-[#0B1722]/60 text-xs">
            {/* Presets */}
            <div className="space-y-1.5">
              <div className="font-bold text-slate-800 dark:text-slate-200">
                {uiLang === 'fa' ? 'پیش‌تنظیم مقطع و دهانه (ساختمان تا پل)' : 'Section & Span Preset (Building to Bridge)'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                {PRESTRESS_PRESETS.map((p) => (
                  <button
 key={p.id}
 type="button"
 onClick={() => applyPrestressPreset(p)}
 className={`px-2 py-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
 activePresetId === p.id
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {uiLang === 'fa' ? p.labelFa : p.labelEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Method Toggle */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
 type="button"
 onClick={() => setPsMethod('pretensioned')}
 className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
 psMethod === 'pretensioned'
 ? 'bg-sky-700 text-white border-sky-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                {uiLang === 'fa' ? 'پیش‌کشیده (Pre-Tensioned)' : 'Pre-Tensioned (Bonded)'}
              </button>
              <button
 type="button"
 onClick={() => setPsMethod('post_tensioned')}
 className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
 psMethod === 'post_tensioned'
 ? 'bg-sky-700 text-white border-sky-700'
 : 'bg-white dark:bg-[#122333] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
 }`}
 >
                {uiLang === 'fa' ? 'پس‌کشیده (Post-Tensioned)' : 'Post-Tensioned (Duct + Friction)'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'دهانه تیر L (m)' : 'Span L (m)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psSpan} m</span>
                </div>
                <input type="range" min={8} max={85} step={2} value={psSpan} onChange={(e) => setPsSpan(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'نیروی اولیه Pi (kN)' : 'Initial Force Pi (kN)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psPi}</span>
                </div>
                <input type="range" min={600} max={18000} step={200} value={psPi} onChange={(e) => setPsPi(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'مساحت کابل Aps (mm²)' : 'Strand Area Aps (mm²)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psAps}</span>
                </div>
                <input type="range" min={500} max={14000} step={100} value={psAps} onChange={(e) => setPsAps(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'خروج مرکز وسط ep,mid (mm)' : 'Midspan ep,mid (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psEpMid}</span>
                </div>
                <input type="range" min={50} max={Math.max(150, psYb - 55)} step={10} value={Math.min(psEpMid, psYb - 55)} onChange={(e) => setPsEpMid(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'خروج مرکز انتها ep,end (mm)' : 'End ep,end (mm)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psEpEnd}</span>
                </div>
                <input type="range" min={0} max={Math.max(100, psEpMid)} step={10} value={Math.min(psEpEnd, psEpMid)} onChange={(e) => setPsEpEnd(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بتن انتقال f\'ci (MPa)' : 'Transfer f\'ci (MPa)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psFci}</span>
                </div>
                <input type="range" min={25} max={55} step={2} value={psFci} onChange={(e) => { const v = Number(e.target.value); setPsFci(v); if (psFc < v) setPsFc(v); }} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'بتن ۲۸روزه f\'c (MPa)' : '28-day f\'c (MPa)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psFc}</span>
                </div>
                <input type="range" min={30} max={75} step={5} value={psFc} onChange={(e) => setPsFc(Math.max(psFci, Number(e.target.value)))} className="w-full accent-teal-600" />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'لنگر وزن خودی MD (kN·m)' : 'Self-Wt MD (kN·m)'}</span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psMD}</span>
                </div>
                <input type="range" min={100} max={14000} step={100} value={psMD} onChange={(e) => setPsMD(Number(e.target.value))} className="w-full accent-teal-600" />
              </label>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">{uiLang === 'fa' ? 'لنگر مرده اضافی + زنده M_SDL+L (kN·m)' : 'Superimposed + Live M_SDL+L (kN·m)'}</span>
                <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">{psMSDL}</span>
              </div>
              <input type="range" min={150} max={18000} step={150} value={psMSDL} onChange={(e) => setPsMSDL(Number(e.target.value))} className="w-full accent-teal-600" />
            </label>
          </div>

          {/* Live Prestress Fiber Stress & Tendon Drape Stage */}
          <div className="lg:col-span-7 p-5 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1722] p-3">
              <svg viewBox="0 0 460 190" className="w-full h-auto" role="img" aria-label="Live Prestressed Tendon Drape and Fiber Stress Superposition">
                <rect x="0" y="0" width="460" height="190" rx="10" className="fill-slate-50 dark:fill-[#0B1722]" />

                {/* Left: Parabolic Tendon Drape */}
                <text x="112" y="18" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9.5px] font-bold">
                  {uiLang === 'fa' ? 'پروفیل سهموی کابل و بار متعادل‌سازی' : 'Parabolic Tendon Drape & Load Balancing'}
                </text>
                <rect x="20" y="34" width="184" height="62" rx="3" fill="#e2e8f0" stroke="#475569" strokeWidth="1.4" />
                <line x1="20" y1="65" x2="204" y2="65" stroke="#94a3b8" strokeDasharray="3 3" />
                {/* Kern Band */}
                <rect x="20" y="57" width="184" height="16" fill="#0d9488" fillOpacity="0.12" />
                {/* Parabolic Cable */}
                {(() => {
                  const yEnd = 65 + (psEpEnd / Math.max(100, psYb)) * 24;
                  const yMid = 65 + (psEpMid / Math.max(100, psYb)) * 28;
                  return (
                    <>
                      <path
                        d={`M 20 ${yEnd.toFixed(1)} Q 112 ${(2 * yMid - yEnd).toFixed(1)} 204 ${yEnd.toFixed(1)}`}
                        fill="none"
                        stroke="#0f766e"
                        strokeWidth="2.8"
                      />
                      <line x1="112" y1="65" x2="112" y2={yMid.toFixed(1)} stroke="#dc2626" strokeWidth="1.6" />
                    </>
                  );
                })()}
                <text x="112" y="114" textAnchor="middle" className="fill-teal-800 dark:fill-teal-300 text-[8.5px] font-bold">
                  w_bal = {res19.wBalanced_kNm.toFixed(1)} kN/m ({res19.balancedDeadPct.toFixed(0)}% Self-Wt)
                </text>
                <text x="112" y="130" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[8px] font-mono">
                  Pe = {res19.Pe_kN.toFixed(0)} kN · Losses = {res19.totalLoss_pct.toFixed(1)}%
                </text>
                <text x="112" y="145" textAnchor="middle" className="fill-slate-500 text-[8px] font-mono">
                  Kern: kt={res19.kt_mm.toFixed(0)}mm · kb={res19.kb_mm.toFixed(0)}mm
                </text>
                {/* Itemized Losses Stacked Bar */}
                <text x="20" y="162" className="fill-slate-600 dark:fill-slate-300 text-[7.5px] font-bold">
                  {uiLang === 'fa' ? 'تفکیک افت‌ها (MPa):' : 'Losses (MPa):'}
                </text>
                <text x="204" y="162" textAnchor="end" className="fill-slate-500 text-[7.3px] font-mono">
                  ES {res19.lossElastic_MPa.toFixed(0)} · Fr {res19.lossFriction_MPa.toFixed(0)} · Cr {res19.lossCreep_MPa.toFixed(0)} · Sh {res19.lossShrinkage_MPa.toFixed(0)} · Rel {res19.lossRelaxation_MPa.toFixed(0)}
                </text>

                {/* Middle: Transfer Fiber Stress Diagram */}
                <line x1="220" y1="16" x2="220" y2="178" stroke="#cbd5e1" strokeWidth="1" />
                <text x="282" y="18" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9px] font-bold">
                  {uiLang === 'fa' ? 'انتقال (Pi + MD)' : 'Transfer (Pi + MD)'}
                </text>
                <line x1="282" y1="34" x2="282" y2="146" stroke="#64748b" strokeWidth="1.2" />
                {(() => {
                  const xTop = stressToX(res19.sigmaTopTransfer_MPa, 282, maxStressScale19);
                  const xBot = stressToX(res19.sigmaBotTransfer_MPa, 282, maxStressScale19);
                  return (
                    <>
                      <polygon
                        points={`282,40 ${xTop.toFixed(1)},40 ${xBot.toFixed(1)},136 282,136`}
                        fill={res19.passesTransfer ? '#0284c7' : '#dc2626'}
                        fillOpacity="0.28"
                        stroke={res19.passesTransfer ? '#0284c7' : '#dc2626'}
                        strokeWidth="1.8"
                      />
                      <text x="282" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-mono">
                        Top {res19.sigmaTopTransfer_MPa.toFixed(1)}
                      </text>
                      <text x="282" y="152" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-mono">
                        Bot {res19.sigmaBotTransfer_MPa.toFixed(1)} MPa
                      </text>
                    </>
                  );
                })()}
                <text x="282" y="170" textAnchor="middle" fill={res19.passesTransfer ? '#047857' : '#dc2626'} className="text-[8px] font-bold">
                  {res19.passesTransfer ? 'Transfer OK' : 'Transfer FAIL'}
                </text>

                {/* Right: Full Service Fiber Stress Diagram */}
                <line x1="342" y1="16" x2="342" y2="178" stroke="#cbd5e1" strokeWidth="1" />
                <text x="402" y="18" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[9px] font-bold">
                  {uiLang === 'fa' ? 'بهره‌برداری (Pe + Mtot)' : 'Service (Pe + Mtot)'}
                </text>
                <line x1="402" y1="34" x2="402" y2="146" stroke="#64748b" strokeWidth="1.2" />
                {(() => {
                  const xTop = stressToX(res19.sigmaTopService_MPa, 402, maxStressScale19);
                  const xBot = stressToX(res19.sigmaBotService_MPa, 402, maxStressScale19);
                  const ok = res19.passesServiceComp && res19.serviceClass !== 'Class_C_Cracked';
                  return (
                    <>
                      <polygon
                        points={`402,40 ${xTop.toFixed(1)},40 ${xBot.toFixed(1)},136 402,136`}
                        fill={ok ? '#059669' : '#007AFF'}
                        fillOpacity="0.28"
                        stroke={ok ? '#059669' : '#007AFF'}
                        strokeWidth="1.8"
                      />
                      <text x="402" y="34" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-mono">
                        Top {res19.sigmaTopService_MPa.toFixed(1)}
                      </text>
                      <text x="402" y="152" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[8px] font-mono">
                        Bot {res19.sigmaBotService_MPa.toFixed(1)} MPa
                      </text>
                    </>
                  );
                })()}
                <text x="402" y="170" textAnchor="middle" fill={res19.passesServiceClassU ? '#047857' : '#0066D6'} className="text-[8px] font-bold">
                  {res19.serviceClass.replace('_', ' ')}
                </text>
              </svg>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'نیروی مؤثر بلندمدت Pe' : 'Effective Force Pe'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                  {res19.Pe_kN.toFixed(0)} kN
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  Loss {res19.totalLoss_pct.toFixed(1)}% ({res19.totalLoss_MPa.toFixed(0)} MPa)
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'رده بهره‌برداری ACI 318' : 'ACI 318 Service Class'}
                </div>
                <div className={`text-sm font-bold mt-0.5 flex items-center gap-1 ${res19.passesServiceClassU ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                  {res19.passesServiceClassU ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>
                    {res19.serviceClass === 'Class_U_Uncracked'
                      ? uiLang === 'fa' ? 'رده U (بدون ترک)' : 'Class U'
                      : res19.serviceClass === 'Class_T_Transition'
                        ? uiLang === 'fa' ? 'رده T (انتقالی)' : 'Class T'
                        : uiLang === 'fa' ? 'رده C (ترک‌خورده)' : 'Class C'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  U≤+{res19.allowTensClassU_MPa.toFixed(1)} · T≤+{res19.allowTensClassT_MPa.toFixed(1)}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'مقاومت نهایی φMn vs Mu' : 'Ultimate φMn vs Mu'}
                </div>
                <div className={`text-sm font-bold font-mono tabular-nums mt-0.5 flex items-center gap-1 ${res19.passesUltimate ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {res19.passesUltimate ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{res19.phiMn_kNm.toFixed(0)} kN·m</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  Mu={res19.Mu_factored_kNm.toFixed(0)} · DCR={res19.ultimateDcr.toFixed(2)}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1722] p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {uiLang === 'fa' ? 'تنش نهایی کابل fps' : 'Ultimate Tendon fps'}
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-teal-700 dark:text-teal-300 mt-0.5">
                  {res19.fps_MPa.toFixed(0)} MPa
                </div>
                <div className="text-[10px] text-slate-500 font-mono tabular-nums">
                  dp={res19.dp_mm.toFixed(0)} mm · Drape={res19.drapeSag_mm.toFixed(0)} mm
                </div>
              </div>
            </div>

            {/* Bridge Span System Selector Banner */}
            <div className="rounded-xl border border-teal-200 dark:border-teal-800/60 bg-teal-50/60 dark:bg-teal-950/20 p-3 text-xs text-teal-900 dark:text-teal-200">
              <span className="font-bold">
                {uiLang === 'fa' ? 'انتخاب سیستم پل بتنی پیشنهادی (RC-19): ' : 'Recommended Concrete Bridge System (RC-19): '}
              </span>
              <span>{uiLang === 'fa' ? res19.bridgeSystemFa : res19.bridgeSystemEn}</span>
            </div>

            {(uiLang === 'fa' ? res19.warningsFa : res19.warningsEn).length > 0 && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 p-3.5 text-xs space-y-1 text-amber-900 dark:text-amber-200">
                {(uiLang === 'fa' ? res19.warningsFa : res19.warningsEn).map((w, i) => (
                  <div key={i} className="flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Educational Footer Disclaimer */}
      <div className="px-5 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] text-[11px] text-slate-500 dark:text-slate-400">
        {uiLang === 'fa'
          ? 'یادآوری آموزشی: نتایج این شبیه‌ساز جهت درک فیزیک طراحی لرزه‌ای، دیوار برشی، کنسول و پیش‌تنیدگی مطابق ACI 318-19 و مبحث نهم است و جایگزین محاسبات اجرایی مهندس دارای صلاحیت نیست.'
          : 'Educational Notice: Results illustrate ACI 318-19, ACI 352R, PCI & INBR-9 design mechanics for study and do not replace licensed structural engineering calculations.'}
      </div>
    </section>
  );
};
