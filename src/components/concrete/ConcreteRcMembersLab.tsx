import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  Box,
  CheckCircle2,
  Columns,
  Grid2x2,
  Layers,
  Ruler,
  Scissors,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  analyzeRcAnchorageDetailingLab15,
  analyzeRcBeamFlexureLab11,
  analyzeRcColumnPmLab13,
  analyzeRcFootingLab17,
  analyzeRcServiceabilityLab16,
  analyzeRcShearTorsionLab12,
  analyzeRcSlabPunchingLab14,
  type BeamSupportCondition,
  type ExposureDetailingType,
  type PunchingColumnPosition,
  type RcBeamSectionType,
  type TorsionBehaviorType,
} from '../../lib/concrete/concrete_rc_labs';

export type ConcreteRcMembersTab =
  | 'rc_flexure_lab11'
  | 'rc_shear_torsion_lab12'
  | 'rc_column_pm_lab13'
  | 'rc_slab_punching_lab14'
  | 'rc_anchorage_lab15'
  | 'rc_serviceability_lab16'
  | 'rc_footing_lab17';

interface Props {
  langMode: LangMode;
  defaultTab?: ConcreteRcMembersTab;
}

export const ConcreteRcMembersLab: React.FC<Props> = ({
  langMode,
  defaultTab = 'rc_flexure_lab11',
}) => {
  const isFa = langMode !== 'en';
  const [activeTab, setActiveTab] = useState<ConcreteRcMembersTab>(defaultTab);

  // --- Lab 11: Beam Flexure (Rect / T-Beam / Doubly Reinforced) ---
  const [secType, setSecType] = useState<RcBeamSectionType>('t_beam');
  const [bw11, setBw11] = useState<number>(300);
  const [bf11, setBf11] = useState<number>(1100);
  const [hf11, setHf11] = useState<number>(130);
  const [h11, setH11] = useState<number>(600);
  const [d11, setD11] = useState<number>(530);
  const [dPrime11, setDPrime11] = useState<number>(60);
  const [as11, setAs11] = useState<number>(2454);
  const [asPrime11, setAsPrime11] = useState<number>(942);
  const [fc11, setFc11] = useState<number>(30);
  const [fy11, setFy11] = useState<number>(400);
  const [mu11, setMu11] = useState<number>(360);

  const res11 = useMemo(
    () =>
      analyzeRcBeamFlexureLab11({
        sectionType: secType,
        bw_mm: bw11,
        bf_mm: bf11,
        hf_mm: hf11,
        h_mm: h11,
        d_mm: d11,
        dPrime_mm: dPrime11,
        As_mm2: as11,
        AsPrime_mm2: asPrime11,
        fc_MPa: fc11,
        fy_MPa: fy11,
        Mu_kNm: mu11,
      }),
    [secType, bw11, bf11, hf11, h11, d11, dPrime11, as11, asPrime11, fc11, fy11, mu11]
  );

  // --- Lab 12: Shear & Torsion ---
  const [bw12, setBw12] = useState<number>(350);
  const [h12, setH12] = useState<number>(600);
  const [d12, setD12] = useState<number>(535);
  const [fc12, setFc12] = useState<number>(30);
  const [fyt12, setFyt12] = useState<number>(400);
  const [vu12, setVu12] = useState<number>(240);
  const [tu12, setTu12] = useState<number>(38);
  const [torsType12, setTorsType12] = useState<TorsionBehaviorType>('equilibrium');
  const [stirrupDia12, setStirrupDia12] = useState<number>(10);

  const res12 = useMemo(
    () =>
      analyzeRcShearTorsionLab12({
        bw_mm: bw12,
        h_mm: h12,
        d_mm: d12,
        clearCoverToStirrupCenter_mm: 45,
        fc_MPa: fc12,
        fyt_MPa: fyt12,
        fyl_MPa: 400,
        Vu_kN: vu12,
        Tu_kNm: tu12,
        torsionType: torsType12,
        stirrupBarDia_mm: stirrupDia12,
        stirrupLegs: 2,
      }),
    [bw12, h12, d12, fc12, fyt12, vu12, tu12, torsType12, stirrupDia12]
  );

  // --- Lab 13: Column P-M Envelope, Slenderness & Bresler ---
  const [b13, setB13] = useState<number>(450);
  const [h13, setH13] = useState<number>(500);
  const [ast13, setAst13] = useState<number>(4021); // 8#25
  const [fc13, setFc13] = useState<number>(35);
  const [fy13, setFy13] = useState<number>(400);
  const [trans13, setTrans13] = useState<'tied' | 'spiral'>('tied');
  const [pu13, setPu13] = useState<number>(1850);
  const [mux13, setMux13] = useState<number>(210);
  const [muy13, setMuy13] = useState<number>(85);
  const [lu13, setLu13] = useState<number>(3.6);
  const [k13, setK13] = useState<number>(0.85);

  const res13 = useMemo(
    () =>
      analyzeRcColumnPmLab13({
        b_mm: b13,
        h_mm: h13,
        dPrime_mm: 60,
        Ast_mm2: ast13,
        fc_MPa: fc13,
        fy_MPa: fy13,
        transverseType: trans13,
        Pu_kN: pu13,
        Mux_kNm: mux13,
        Muy_kNm: muy13,
        lu_m: lu13,
        kFactor: k13,
      }),
    [b13, h13, ast13, fc13, fy13, trans13, pu13, mux13, muy13, lu13, k13]
  );

  // --- Lab 14: Slab DDM & Flat-Plate Punching ---
  const [l1_14, setL1_14] = useState<number>(6.5);
  const [l2_14, setL2_14] = useState<number>(6.0);
  const [h14, setH14] = useState<number>(230);
  const [d14, setD14] = useState<number>(195);
  const [qu14, setQu14] = useState<number>(14.5);
  const [c1_14, setC1_14] = useState<number>(450);
  const [c2_14, setC2_14] = useState<number>(450);
  const [colPos14, setColPos14] = useState<PunchingColumnPosition>('interior');
  const [vu14, setVu14] = useState<number>(560);
  const [mub14, setMub14] = useState<number>(65);
  const [fc14, setFc14] = useState<number>(32);

  const res14 = useMemo(
    () =>
      analyzeRcSlabPunchingLab14({
        L1_m: l1_14,
        L2_m: l2_14,
        h_mm: h14,
        d_mm: d14,
        qu_kPa: qu14,
        c1_mm: c1_14,
        c2_mm: c2_14,
        columnPosition: colPos14,
        Vu_kN: vu14,
        Mub_kNm: mub14,
        fc_MPa: fc14,
        fy_MPa: 400,
      }),
    [l1_14, l2_14, h14, d14, qu14, c1_14, c2_14, colPos14, vu14, mub14, fc14]
  );

  // --- Lab 15: Anchorage, Hooks, Splices & RC-13 Detailing ---
  const [db15, setDb15] = useState<number>(20);
  const [fc15, setFc15] = useState<number>(30);
  const [fy15, setFy15] = useState<number>(400);
  const [isTop15, setIsTop15] = useState<boolean>(false);
  const [isEpoxy15, setIsEpoxy15] = useState<boolean>(false);
  const [conf15, setConf15] = useState<number>(2.0);
  const [bw15, setBw15] = useState<number>(300);
  const [nBars15, setNBars15] = useState<number>(4);
  const [cover15, setCover15] = useState<number>(40);
  const [exp15, setExp15] = useState<ExposureDetailingType>('interior_dry');

  const res15 = useMemo(
    () =>
      analyzeRcAnchorageDetailingLab15({
        db_mm: db15,
        fc_MPa: fc15,
        fy_MPa: fy15,
        isTopBar: isTop15,
        isEpoxyCoated: isEpoxy15,
        confinementRatio: conf15,
        beamWidth_mm: bw15,
        numBarsInLayer: nBars15,
        clearCover_mm: cover15,
        stirrupDia_mm: 10,
        maxAggSize_mm: 19,
        exposure: exp15,
      }),
    [db15, fc15, fy15, isTop15, isEpoxy15, conf15, bw15, nBars15, cover15, exp15]
  );

  // --- Lab 16: Serviceability (Branson vs Bischoff, Creep & Crack Control) ---
  const [b16, setB16] = useState<number>(300);
  const [h16, setH16] = useState<number>(550);
  const [d16, setD16] = useState<number>(490);
  const [as16, setAs16] = useState<number>(1570);
  const [asPrime16, setAsPrime16] = useState<number>(628);
  const [fc16, setFc16] = useState<number>(30);
  const [span16, setSpan16] = useState<number>(6.5);
  const [supp16, setSupp16] = useState<BeamSupportCondition>('simply_supported');
  const [md16, setMd16] = useState<number>(85);
  const [ml16, setMl16] = useState<number>(50);
  const [dur16, setDur16] = useState<3 | 6 | 12 | 60>(60);
  const [barSp16, setBarSp16] = useState<number>(120);

  const res16 = useMemo(
    () =>
      analyzeRcServiceabilityLab16({
        b_mm: b16,
        h_mm: h16,
        d_mm: d16,
        As_mm2: as16,
        AsPrime_mm2: asPrime16,
        fc_MPa: fc16,
        fy_MPa: 400,
        spanL_m: span16,
        supportCondition: supp16,
        MD_kNm: md16,
        ML_kNm: ml16,
        sustainedLiveFraction: 0.25,
        durationMonths: dur16,
        clearCover_mm: 40,
        actualBarSpacing_mm: barSp16,
      }),
    [b16, h16, d16, as16, asPrime16, fc16, span16, supp16, md16, ml16, dur16, barSp16]
  );

  // --- Lab 17: Isolated RC Footing ---
  const [b17, setB17] = useState<number>(2.6);
  const [l17, setL17] = useState<number>(2.8);
  const [h17, setH17] = useState<number>(600);
  const [c1_17, setC1_17] = useState<number>(450);
  const [c2_17, setC2_17] = useState<number>(450);
  const [pd17, setPd17] = useState<number>(900);
  const [pl17, setPl17] = useState<number>(450);
  const [ms17, setMs17] = useState<number>(110);
  const [qAll17, setQAll17] = useState<number>(240);
  const [fc17, setFc17] = useState<number>(28);

  const res17 = useMemo(
    () =>
      analyzeRcFootingLab17({
        B_m: b17,
        L_m: l17,
        h_mm: h17,
        clearCover_mm: 75,
        c1_mm: c1_17,
        c2_mm: c2_17,
        PD_kN: pd17,
        PL_kN: pl17,
        Ms_kNm: ms17,
        qAll_kPa: qAll17,
        fc_MPa: fc17,
        fcCol_MPa: 35,
        fy_MPa: 400,
      }),
    [b17, l17, h17, c1_17, c2_17, pd17, pl17, ms17, qAll17, fc17]
  );

  const tabs: { id: ConcreteRcMembersTab; fa: string; en: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'rc_flexure_lab11', fa: '۱۱: خمش تیر (T/دوبل)', en: '11: Beam Flexure', icon: Box },
    { id: 'rc_shear_torsion_lab12', fa: '۱۲: برش و پیچش', en: '12: Shear & Torsion', icon: Scissors },
    { id: 'rc_column_pm_lab13', fa: '۱۳: ستون P–M و برسلر', en: '13: Column P–M', icon: Columns },
    { id: 'rc_slab_punching_lab14', fa: '۱۴: دال و پانچ', en: '14: Slab & Punching', icon: Grid2x2 },
    { id: 'rc_anchorage_lab15', fa: '۱۵: مهاری و جزئیات', en: '15: Anchorage & Detail', icon: Anchor },
    { id: 'rc_serviceability_lab16', fa: '۱۶: خیز و ترک (Ie)', en: '16: Deflection & Crack', icon: Ruler },
    { id: 'rc_footing_lab17', fa: '۱۷: پی بتن‌آرمه', en: '17: RC Footing', icon: Layers },
  ];

  // SVG Coordinate mapper for Lab 13 P-M envelope
  const pmSvg = useMemo(() => {
    const maxM = Math.max(
      ...res13.envelope.map((p) => p.Mn_kNm),
      res13.Mcx_kNm * 1.15,
      100
    );
    const maxP = Math.max(res13.P0_kN * 1.06, pu13 * 1.1, 500);
    const minP = Math.min(res13.Pnt_kN * 1.15, -200);
    const x0 = 44;
    const xW = 292;
    const yTop = 24;
    const yH = 186;
    const mapX = (m: number) => x0 + (Math.max(0, m) / maxM) * xW;
    const mapY = (p: number) => yTop + ((maxP - p) / (maxP - minP)) * yH;
    const nomPts = res13.envelope.map((p) => `${mapX(p.Mn_kNm).toFixed(1)},${mapY(p.Pn_kN).toFixed(1)}`).join(' ');
    const facPts = res13.envelope.map((p) => `${mapX(p.phiMn_kNm).toFixed(1)},${mapY(p.phiPn_kN).toFixed(1)}`).join(' ');
    return {
      nomPts,
      facPts,
      zeroY: mapY(0),
      capY: mapY(res13.phiPmax_kN),
      balX: mapX(res13.phiMb_kNm),
      balY: mapY(res13.phiPb_kN),
      demX: mapX(res13.Mcx_kNm),
      demY: mapY(pu13),
      maxM,
      maxP,
    };
  }, [res13, pu13]);

  const statusPill = (ok: boolean, faOk: string, faFail: string, enOk: string, enFail: string) => (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
        ok
          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
      }`}
    >
      {ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
      {isFa ? (ok ? faOk : faFail) : ok ? enOk : enFail}
    </span>
  );

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className="rounded-2xl border border-teal-200 dark:border-teal-900/60 bg-white dark:bg-[#0F1E2C] shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-l from-slate-900 via-teal-950 to-emerald-950 text-white px-5 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              {isFa
                ? 'آزمایشگاه مجازی فاز ۸ · شاخه B: تحلیل و طراحی اعضای بتن‌آرمه (ACI 318-19 / مبحث نهم)'
                : 'Phase 8 Virtual Lab Suite · Track B: Reinforced Concrete Member Design (ACI 318-19 / INBR-9)'}
            </div>
            <h3 className="text-base sm:text-lg font-extrabold mt-0.5">
              {isFa
                ? 'آزمایشگاه‌های ۱۱ تا ۱۷: تیر، برش–پیچش، ستون P–M، دال و پانچ، مهاری، خیز/ترک و پی'
                : 'Labs 11–17: Flexure, Shear–Torsion, Column P–M, Slab/Punching, Anchorage, Serviceability & Footing'}
            </h3>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tb) => {
            const Icon = tb.icon;
            const active = activeTab === tb.id;
            return (
              <button
 key={tb.id}
 type="button"
 onClick={() => setActiveTab(tb.id)}
 className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
 active
 ? 'bg-teal-400 text-slate-950 shadow-sm'
 : 'bg-white/10 text-teal-100 hover:bg-white/20'
 }`}
 >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{isFa ? tb.fa : tb.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        {/* ================= LAB 11: BEAM FLEXURE ================= */}
        {activeTab === 'rc_flexure_lab11' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'rectangular', fa: 'مقطع مستطیلی', en: 'Rectangular' },
                    { id: 't_beam', fa: 'تیر T (بال‌دار)', en: 'Flanged T-Beam' },
                    { id: 'doubly_reinforced', fa: 'دوبل‌آرماتوره', en: 'Doubly Reinforced' },
                  ] as const
                ).map((m) => (
                  <button
 key={m.id}
 type="button"
 onClick={() => setSecType(m.id)}
 className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
 secType === m.id
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
 }`}
 >
                    {isFa ? m.fa : m.en}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">bw (mm)</span>
                  <input type="number" value={bw11} onChange={(e) => setBw11(Number(e.target.value) || 300)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">h / d (mm)</span>
                  <div className="flex gap-1">
                    <input type="number" value={h11} onChange={(e) => setH11(Number(e.target.value) || 600)} className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono" />
                    <input type="number" value={d11} onChange={(e) => setD11(Number(e.target.value) || 530)} className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono" />
                  </div>
                </label>
                {secType === 't_beam' && (
                  <>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">bf (mm)</span>
                      <input type="number" value={bf11} onChange={(e) => setBf11(Number(e.target.value) || 1100)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">hf (mm)</span>
                      <input type="number" value={hf11} onChange={(e) => setHf11(Number(e.target.value) || 130)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" />
                    </label>
                  </>
                )}
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">As (mm²)</span>
                  <input type="number" value={as11} onChange={(e) => setAs11(Number(e.target.value) || 1570)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" />
                </label>
                {secType === 'doubly_reinforced' && (
                  <label className="space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">A&apos;s (mm²) / d&apos;</span>
                    <div className="flex gap-1">
                      <input type="number" value={asPrime11} onChange={(e) => setAsPrime11(Number(e.target.value) || 0)} className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono" />
                      <input type="number" value={dPrime11} onChange={(e) => setDPrime11(Number(e.target.value) || 60)} className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono" />
                    </div>
                  </label>
                )}
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">f&apos;c / fy (MPa)</span>
                  <div className="flex gap-1">
                    <input type="number" value={fc11} onChange={(e) => setFc11(Number(e.target.value) || 30)} className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono" />
                    <input type="number" value={fy11} onChange={(e) => setFy11(Number(e.target.value) || 400)} className="w-1/2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 font-mono" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Mu (kN·m)</span>
                  <input type="number" value={mu11} onChange={(e) => setMu11(Number(e.target.value) || 0)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" />
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {isFa ? 'خروجی تعادل بلوک ویتنی، مقطع ترک‌خورده و شکل‌پذیری' : 'Whitney Equilibrium, Cracked Section & Ductility'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {statusPill(res11.passesStrength, 'مقاومت ایمن (φMn ≥ Mu)', 'کمبود مقاومت خمشی', 'Strength OK', 'Under-Strength')}
                  {statusPill(res11.passesDuctility, 'کشش‌کنترل (φ=0.90)', `گذر/فشاری (φ=${res11.phi.toFixed(2)})`, 'Tension-Ctrl', `φ=${res11.phi.toFixed(2)}`)}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2.5">
                  <div className="text-[10px] text-slate-500">φMn (kN·m)</div>
                  <div className="text-lg font-extrabold text-teal-800 dark:text-teal-300 font-mono">{res11.phiMn_kNm.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">DCR = {res11.dcr.toFixed(2)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">c / a (mm)</div>
                  <div className="text-base font-extrabold text-slate-800 dark:text-slate-100 font-mono">{res11.c_mm.toFixed(1)} / {res11.a_mm.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">β1 = {res11.beta1.toFixed(3)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">εt · φ</div>
                  <div className="text-base font-extrabold text-slate-800 dark:text-slate-100 font-mono">{res11.eps_t.toFixed(4)}</div>
                  <div className="text-[10px] text-slate-500">φ = {res11.phi.toFixed(3)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">Mcr (kN·m) · n</div>
                  <div className="text-base font-extrabold text-slate-800 dark:text-slate-100 font-mono">{res11.Mcr_kNm.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">n = {res11.modularRatio_n.toFixed(2)} · kd = {res11.kd_cracked_mm.toFixed(0)} mm</div>
                </div>
              </div>

              {/* Cross-section & Whitney Block Live SVG */}
              <svg viewBox="0 0 380 140" className="w-full h-auto rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800" role="img" aria-label="RC Beam Section and Whitney Block">
                {/* Section outline */}
                {secType === 't_beam' ? (
                  <path d="M 35 20 H 155 V 46 H 115 V 120 H 75 V 46 H 35 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="1.5" />
                ) : (
                  <rect x="65" y="20" width="60" height="100" fill="#e2e8f0" stroke="#334155" strokeWidth="1.5" />
                )}
                {/* Compression block shading */}
                <rect
                  x={secType === 't_beam' ? 35 : 65}
                  y="20"
                  width={secType === 't_beam' ? 120 : 60}
                  height={Math.min(26, (res11.a_mm / h11) * 100)}
                  fill="#0d9488"
                  fillOpacity="0.45"
                />
                {secType === 't_beam' && res11.tBeamNeutralAxisInWeb && (
                  <rect
                    x="75"
                    y="46"
                    width="40"
                    height={Math.max(4, (res11.a_mm / h11) * 100 - 26)}
                    fill="#0d9488"
                    fillOpacity="0.5"
                  />
                )}
                {/* Rebars */}
                <circle cx="84" cy="108" r="3.5" fill="#dc2626" />
                <circle cx="95" cy="108" r="3.5" fill="#dc2626" />
                <circle cx="106" cy="108" r="3.5" fill="#dc2626" />
                {secType === 'doubly_reinforced' && (
                  <>
                    <circle cx="84" cy="30" r="3" fill="#2563eb" />
                    <circle cx="106" cy="30" r="3" fill="#2563eb" />
                  </>
                )}
                {/* Strain Diagram */}
                <line x1="220" y1="20" x2="220" y2="120" stroke="#64748b" strokeWidth="1.2" />
                <line x1="196" y1="20" x2="220" y2="20" stroke="#0d9488" strokeWidth="2" />
                <line x1="196" y1="20" x2={220 + Math.min(48, res11.eps_t * 3200)} y2="108" stroke="#0f172a" strokeWidth="1.8" />
                <line x1="220" y1="108" x2={220 + Math.min(48, res11.eps_t * 3200)} y2="108" stroke="#dc2626" strokeWidth="2" />
                <text x="184" y="15" className="fill-teal-700 text-[8.5px] font-bold">εcu=0.003</text>
                <text x="268" y="112" className="fill-rose-700 text-[8.5px] font-bold">εt={res11.eps_t.toFixed(4)}</text>
                {/* Stress Block */}
                <rect x="305" y="20" width="42" height={Math.max(10, Math.min(60, (res11.a_mm / h11) * 100))} fill="#0284c7" fillOpacity="0.35" stroke="#0369a1" strokeWidth="1.3" />
                <text x="326" y="15" textAnchor="middle" className="fill-sky-800 text-[8.5px] font-bold">0.85f&apos;c</text>
                <text x="326" y="108" textAnchor="middle" className="fill-rose-700 text-[8.5px] font-bold">Ts = As·fs</text>
                <text x="95" y="134" textAnchor="middle" className="fill-slate-500 text-[8px]">
                  {secType === 't_beam'
                    ? res11.tBeamNeutralAxisInWeb
                      ? 'True T-Beam (a > hf)'
                      : 'Rect. in Flange (a ≤ hf)'
                    : secType === 'doubly_reinforced'
                      ? res11.compressionSteelYields
                        ? "Compression Steel Yields (f's = fy)"
                        : `f's = ${res11.fsPrime_MPa.toFixed(0)} MPa`
                      : `ρ = ${(res11.rho * 100).toFixed(2)}%`}
                </text>
              </svg>

              {(isFa ? res11.warningsFa : res11.warningsEn).map((w, i) => (
                <div key={i} className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  {w}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= LAB 12: SHEAR & TORSION ================= */}
        {activeTab === 'rc_shear_torsion_lab12' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-3 text-xs">
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'equilibrium', fa: 'پیچش تعادلی (کاهش‌ناپذیر)', en: 'Equilibrium Torsion' },
                    { id: 'compatibility', fa: 'پیچش سازگاری (کاهش به φTcr)', en: 'Compatibility Torsion' },
                  ] as const
                ).map((t) => (
                  <button
 key={t.id}
 type="button"
 onClick={() => setTorsType12(t.id)}
 className={`flex-1 px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer ${
 torsType12 === t.id
 ? 'bg-teal-700 text-white border-teal-700'
 : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {isFa ? t.fa : t.en}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="font-semibold">bw / h / d (mm)</span>
                  <div className="flex gap-1">
                    <input type="number" value={bw12} onChange={(e) => setBw12(Number(e.target.value) || 350)} className="w-1/3 rounded-lg border px-1.5 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={h12} onChange={(e) => setH12(Number(e.target.value) || 600)} className="w-1/3 rounded-lg border px-1.5 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={d12} onChange={(e) => setD12(Number(e.target.value) || 535)} className="w-1/3 rounded-lg border px-1.5 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">f&apos;c / fyt (MPa)</span>
                  <div className="flex gap-1">
                    <input type="number" value={fc12} onChange={(e) => setFc12(Number(e.target.value) || 30)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={fyt12} onChange={(e) => setFyt12(Number(e.target.value) || 400)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Vu (kN)</span>
                  <input type="number" value={vu12} onChange={(e) => setVu12(Number(e.target.value) || 0)} className="w-full rounded-lg border px-2.5 py-1.5 font-mono dark:bg-slate-900" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Tu (kN·m)</span>
                  <input type="number" value={tu12} onChange={(e) => setTu12(Number(e.target.value) || 0)} className="w-full rounded-lg border px-2.5 py-1.5 font-mono dark:bg-slate-900" />
                </label>
                <label className="space-y-1 col-span-2">
                  <span className="font-semibold">{isFa ? 'قطر خاموت بسته دو‌شاخه (mm)' : 'Closed Stirrup Bar Dia (mm)'}</span>
                  <select value={stirrupDia12} onChange={(e) => setStirrupDia12(Number(e.target.value))} className="w-full rounded-lg border px-2.5 py-1.5 font-mono dark:bg-slate-900">
                    <option value={8}>∅8 (Av = 100.5 mm²)</option>
                    <option value={10}>∅10 (Av = 157.1 mm²)</option>
                    <option value={12}>∅12 (Av = 226.2 mm²)</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">{isFa ? 'اندرکنش برش–پیچش و طراحی خاموت بسته' : 'Shear–Torsion Interaction & Closed Stirrup Design'}</span>
                {statusPill(res12.passesCrossSectionCrushing, 'ابعاد جان ایمن (بدون خردشدگی)', 'خردشدگی جان! مقطع را بزرگ کنید', 'Web Crushing OK', 'Web Crushing Fail')}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2.5">
                  <div className="text-[10px] text-slate-500">{isFa ? 'گام خاموت بسته s' : 'Stirrup Spacing s'}</div>
                  <div className="text-lg font-extrabold text-teal-800 dark:text-teal-300 font-mono">∅{stirrupDia12} @ {res12.s_design_mm}</div>
                  <div className="text-[10px] text-slate-500">s_max = {res12.s_max_mm.toFixed(0)} mm</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">Vc / Vs (kN)</div>
                  <div className="text-base font-extrabold font-mono">{res12.Vc_kN.toFixed(0)} / {res12.Vs_req_kN.toFixed(0)}</div>
                  <div className="text-[10px] text-slate-500">Vs,max = {res12.Vs_max_kN.toFixed(0)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">φTth / φTcr (kN·m)</div>
                  <div className="text-base font-extrabold font-mono">{res12.phiTth_kNm.toFixed(1)} / {res12.phiTcr_kNm.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">Tu,des = {res12.designTu_kNm.toFixed(1)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">Al (mm²)</div>
                  <div className="text-base font-extrabold font-mono">{res12.Al_design_mm2.toFixed(0)}</div>
                  <div className="text-[10px] text-slate-500">LHS/RHS: {res12.combinedStressLHS_MPa.toFixed(2)}/{res12.combinedStressRHS_MPa.toFixed(2)} MPa</div>
                </div>
              </div>
              {(isFa ? res12.warningsFa : res12.warningsEn).map((w, i) => (
                <div key={i} className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  {w}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= LAB 13: COLUMN P-M ENVELOPE & BRESLER ================= */}
        {activeTab === 'rc_column_pm_lab13' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-2.5 text-xs">
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'tied', fa: 'خاموت‌دار (0.80φP0)', en: 'Tied (0.80φP0)' },
                    { id: 'spiral', fa: 'مارپیچ (0.85φP0)', en: 'Spiral (0.85φP0)' },
                  ] as const
                ).map((tr) => (
                  <button
 key={tr.id}
 type="button"
 onClick={() => setTrans13(tr.id)}
 className={`flex-1 px-2.5 py-1.5 rounded-lg font-bold border cursor-pointer ${
 trans13 === tr.id ? 'bg-teal-700 text-white border-teal-700' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {isFa ? tr.fa : tr.en}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold">b / h (mm)</span>
                  <div className="flex gap-1">
                    <input type="number" value={b13} onChange={(e) => setB13(Number(e.target.value) || 450)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={h13} onChange={(e) => setH13(Number(e.target.value) || 500)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Ast (mm²)</span>
                  <input type="number" value={ast13} onChange={(e) => setAst13(Number(e.target.value) || 3000)} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">f&apos;c / fy (MPa)</span>
                  <div className="flex gap-1">
                    <input type="number" value={fc13} onChange={(e) => setFc13(Number(e.target.value) || 35)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={fy13} onChange={(e) => setFy13(Number(e.target.value) || 400)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Pu (kN)</span>
                  <input type="number" value={pu13} onChange={(e) => setPu13(Number(e.target.value) || 0)} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Mux / Muy (kN·m)</span>
                  <div className="flex gap-1">
                    <input type="number" value={mux13} onChange={(e) => setMux13(Number(e.target.value) || 0)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={muy13} onChange={(e) => setMuy13(Number(e.target.value) || 0)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">lu (m) / k</span>
                  <div className="flex gap-1">
                    <input type="number" step="0.2" value={lu13} onChange={(e) => setLu13(Number(e.target.value) || 3.6)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" step="0.05" value={k13} onChange={(e) => setK13(Number(e.target.value) || 0.85)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-center">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">ρg · φPmax (kN)</div>
                  <div className="font-bold font-mono">{res13.rhoG_pct.toFixed(2)}% · {res13.phiPmax_kN.toFixed(0)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2">
                  <div className="text-[10px] text-slate-500">klu/r · δns</div>
                  <div className="font-bold font-mono">{res13.klu_over_r.toFixed(1)} · {res13.deltaNs.toFixed(2)}</div>
                </div>
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2">
                  <div className="text-[10px] text-slate-500">φMnx @ Pu (kN·m)</div>
                  <div className="font-bold font-mono text-teal-800 dark:text-teal-300">{res13.phiMnx_at_Pu_kNm.toFixed(1)}</div>
                </div>
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2">
                  <div className="text-[10px] text-slate-500">{isFa ? 'نسبت برسلر (≤ 1.0)' : 'Bresler Ratio (≤ 1.0)'}</div>
                  <div className="font-bold font-mono text-teal-800 dark:text-teal-300">{res13.breslerRatio.toFixed(2)}</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">{isFa ? 'پوش زنده اندرکنش P–M (اسمی و طراحی)' : 'Live 2D Column P–M Interaction Envelope'}</span>
                {statusPill(res13.passesPmEnvelope, 'درون پوش ایمن P–M و برسلر', 'خارج از پوش ایمن!', 'Inside Safe Envelope', 'Outside Envelope')}
              </div>
              <svg viewBox="0 0 360 230" className="w-full h-auto rounded-xl bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800" role="img" aria-label="Column P-M Interaction Curve">
                <line x1="44" y1="20" x2="44" y2="212" stroke="#64748b" strokeWidth="1.3" />
                <line x1="44" y1={pmSvg.zeroY} x2="345" y2={pmSvg.zeroY} stroke="#64748b" strokeWidth="1.2" />
                {/* Axial cap dashed guide */}
                <line x1="44" y1={pmSvg.capY} x2="260" y2={pmSvg.capY} stroke="#0ea5e9" strokeDasharray="4 3" strokeWidth="1" />
                {/* Nominal Envelope */}
                <polyline points={pmSvg.nomPts} fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 2" />
                {/* Factored Design Envelope */}
                <polyline points={pmSvg.facPts} fill="rgba(13,148,136,0.12)" stroke="#0d9488" strokeWidth="2.5" />
                {/* Balanced Point */}
                <circle cx={pmSvg.balX} cy={pmSvg.balY} r="4" fill="#007AFF" />
                <text x={pmSvg.balX + 6} y={pmSvg.balY + 3} fill="#0066D6" className="text-[8px] font-bold">
                  Balanced ({res13.phiMb_kNm.toFixed(0)}, {res13.phiPb_kN.toFixed(0)})
                </text>
                {/* Demand Point (Mcx, Pu) */}
                <circle cx={pmSvg.demX} cy={pmSvg.demY} r="5.5" fill={res13.passesPmEnvelope ? '#059669' : '#dc2626'} stroke="#fff" strokeWidth="1.5" />
                <text x={Math.min(265, pmSvg.demX + 8)} y={Math.max(32, pmSvg.demY - 6)} fill={res13.passesPmEnvelope ? '#047857' : '#dc2626'} className="text-[8.5px] font-bold">
                  Demand ({res13.Mcx_kNm.toFixed(0)}, {pu13.toFixed(0)})
                </text>
                <text x="50" y="16" className="fill-slate-600 text-[8px] font-bold">P (kN) — Max P0={res13.P0_kN.toFixed(0)}</text>
                <text x="342" y={pmSvg.zeroY - 5} textAnchor="end" className="fill-slate-600 text-[8px] font-bold">M (kN·m)</text>
              </svg>
              {(isFa ? res13.warningsFa : res13.warningsEn).map((w, i) => (
                <div key={i} className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  {w}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= LAB 14: SLAB DDM & PUNCHING ================= */}
        {activeTab === 'rc_slab_punching_lab14' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-2.5 text-xs">
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'interior', fa: 'ستون میانی (۴ وجه)', en: 'Interior (4-side)' },
                    { id: 'edge', fa: 'ستون کناری (۳ وجه)', en: 'Edge (3-side)' },
                    { id: 'corner', fa: 'ستون گوشه‌ای (۲ وجه)', en: 'Corner (2-side)' },
                  ] as const
                ).map((pos) => (
                  <button
 key={pos.id}
 type="button"
 onClick={() => setColPos14(pos.id)}
 className={`flex-1 px-2 py-1.5 rounded-lg font-bold border cursor-pointer ${
 colPos14 === pos.id ? 'bg-teal-700 text-white border-teal-700' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
 }`}
 >
                    {isFa ? pos.fa : pos.en}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold">L1 / L2 (m)</span>
                  <div className="flex gap-1">
                    <input type="number" step="0.5" value={l1_14} onChange={(e) => setL1_14(Number(e.target.value) || 6)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" step="0.5" value={l2_14} onChange={(e) => setL2_14(Number(e.target.value) || 6)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">h / d (mm)</span>
                  <div className="flex gap-1">
                    <input type="number" value={h14} onChange={(e) => setH14(Number(e.target.value) || 220)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={d14} onChange={(e) => setD14(Number(e.target.value) || 185)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">c1 / c2 (mm)</span>
                  <div className="flex gap-1">
                    <input type="number" value={c1_14} onChange={(e) => setC1_14(Number(e.target.value) || 450)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={c2_14} onChange={(e) => setC2_14(Number(e.target.value) || 450)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">qu (kN/m²) · f&apos;c</span>
                  <div className="flex gap-1">
                    <input type="number" step="0.5" value={qu14} onChange={(e) => setQu14(Number(e.target.value) || 14)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={fc14} onChange={(e) => setFc14(Number(e.target.value) || 30)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Vu (kN)</span>
                  <input type="number" value={vu14} onChange={(e) => setVu14(Number(e.target.value) || 400)} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Mub (kN·m)</span>
                  <input type="number" value={mub14} onChange={(e) => setMub14(Number(e.target.value) || 0)} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                </label>
              </div>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">
                  {isFa
                    ? `رفتار دال: ${res14.slabBehavior === 'two_way' ? 'دوطرفه (DDM)' : 'یک‌طرفه'} · برش پانچ دوطرفه`
                    : `Action: ${res14.slabBehavior === 'two_way' ? 'Two-Way (DDM)' : 'One-Way'} · Flat-Plate Punching`}
                </span>
                {statusPill(res14.passesPunching, `پانچ ایمن (DCR=${res14.punchingDcr.toFixed(2)})`, `خطر شکست پانچ (DCR=${res14.punchingDcr.toFixed(2)})`, `Punching OK (${res14.punchingDcr.toFixed(2)})`, `Punching FAIL (${res14.punchingDcr.toFixed(2)})`)}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2.5">
                  <div className="text-[10px] text-slate-500">vu,max / φvc (MPa)</div>
                  <div className="text-base font-extrabold text-teal-800 dark:text-teal-300 font-mono">{res14.vuMax_MPa.toFixed(2)} / {res14.phiVc_MPa.toFixed(2)}</div>
                  <div className="text-[10px] text-slate-500">γv = {res14.gammaV.toFixed(2)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">b0 (mm) · αs</div>
                  <div className="text-base font-extrabold font-mono">{res14.b0_mm.toFixed(0)} · {res14.alphaS}</div>
                  <div className="text-[10px] text-slate-500">λs = {res14.lambdaS.toFixed(2)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">DDM M0 (kN·m)</div>
                  <div className="text-base font-extrabold font-mono">{res14.M0_kNm.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">Col(-): {res14.M_neg_colStrip_kNm.toFixed(0)} | Mid(+): {res14.M_pos_midStrip_kNm.toFixed(0)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">h_min · As,temp</div>
                  <div className="text-base font-extrabold font-mono">{res14.hMinFlatPlate_mm.toFixed(0)} mm</div>
                  <div className="text-[10px] text-slate-500">{res14.As_temp_mm2_per_m.toFixed(0)} mm²/m</div>
                </div>
              </div>
              {(isFa ? res14.warningsFa : res14.warningsEn).map((w, i) => (
                <div key={i} className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  {w}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= LAB 15: ANCHORAGE, HOOKS & DETAILING ================= */}
        {activeTab === 'rc_anchorage_lab15' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold">db (mm)</span>
                  <select value={db15} onChange={(e) => setDb15(Number(e.target.value))} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900">
                    {[12, 14, 16, 18, 20, 22, 25, 28, 32, 36].map((dVal) => (
                      <option key={dVal} value={dVal}>∅{dVal}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">f&apos;c / fy (MPa)</span>
                  <div className="flex gap-1">
                    <input type="number" value={fc15} onChange={(e) => setFc15(Number(e.target.value) || 30)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={fy15} onChange={(e) => setFy15(Number(e.target.value) || 400)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">(cb + Ktr)/db (≤2.5)</span>
                  <input type="number" step="0.1" value={conf15} onChange={(e) => setConf15(Number(e.target.value) || 2.0)} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isFa ? 'عرض تیر / تعداد میلگرد' : 'bw (mm) / # Bars'}</span>
                  <div className="flex gap-1">
                    <input type="number" value={bw15} onChange={(e) => setBw15(Number(e.target.value) || 300)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={nBars15} onChange={(e) => setNBars15(Number(e.target.value) || 4)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isFa ? 'پوشش خالص (mm)' : 'Clear Cover (mm)'}</span>
                  <input type="number" value={cover15} onChange={(e) => setCover15(Number(e.target.value) || 40)} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isFa ? 'شرایط محیطی (RC-13)' : 'Exposure (RC-13)'}</span>
                  <select value={exp15} onChange={(e) => setExp15(e.target.value as ExposureDetailingType)} className="w-full rounded-lg border px-2 py-1.5 dark:bg-slate-900">
                    <option value="interior_dry">{isFa ? 'داخلی خشک (40 mm)' : 'Interior (40 mm)'}</option>
                    <option value="exterior_weather">{isFa ? 'بیرونی جوی (50 mm)' : 'Exterior (50 mm)'}</option>
                    <option value="cast_against_earth">{isFa ? 'تماس با خاک (75 mm)' : 'Earth-Cast (75 mm)'}</option>
                  </select>
                </label>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={isTop15} onChange={(e) => setIsTop15(e.target.checked)} />
                  <span>{isFa ? 'میلگرد فوقانی (ψt = 1.3)' : 'Top Bar (ψt = 1.3)'}</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={isEpoxy15} onChange={(e) => setIsEpoxy15(e.target.checked)} />
                  <span>{isFa ? 'روکش اپوکسی (ψe = 1.2)' : 'Epoxy Coated (ψe = 1.2)'}</span>
                </label>
              </div>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">{isFa ? 'طول مهاری کششی/فشاری، قلاب ۹۰°، وصله و جزئیات اجرایی' : 'Development Length, Standard Hook, Lap Splice & Clear Spacing'}</span>
                <div className="flex gap-1.5">
                  {statusPill(res15.passesBarSpacing, 'فاصله آزاد ایمن', 'تراکم بیش‌ازحد میلگرد', 'Spacing OK', 'Congested')}
                  {statusPill(res15.passesCover, 'پوشش ایمن', 'کمبود پوشش بتنی', 'Cover OK', 'Low Cover')}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2.5">
                  <div className="text-[10px] text-slate-500">ld Tension (mm)</div>
                  <div className="text-lg font-extrabold text-teal-800 dark:text-teal-300 font-mono">{res15.ld_tension_mm.toFixed(0)}</div>
                  <div className="text-[10px] text-slate-500">{res15.ld_over_db.toFixed(1)} db</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">Class B Lap (1.3ld)</div>
                  <div className="text-base font-extrabold font-mono">{res15.lapClassB_mm.toFixed(0)} mm</div>
                  <div className="text-[10px] text-slate-500">Class A: {res15.lapClassA_mm.toFixed(0)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">90° Hook ldh / 12db</div>
                  <div className="text-base font-extrabold font-mono">{res15.ldh_hook_mm.toFixed(0)} / {res15.hook90Extension_mm.toFixed(0)}</div>
                  <div className="text-[10px] text-slate-500">ldc = {res15.ldc_compression_mm.toFixed(0)} mm</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">{isFa ? 'فاصله آزاد / حداقل' : 'Clear Space / Min'}</div>
                  <div className="text-base font-extrabold font-mono">{res15.actualClearSpacing_mm.toFixed(1)} / {res15.minClearSpacing_mm.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">Cover ≥ {res15.requiredMinCover_mm} mm</div>
                </div>
              </div>
              {(isFa ? res15.warningsFa : res15.warningsEn).map((w, i) => (
                <div key={i} className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  {w}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= LAB 16: SERVICEABILITY (DEFLECTION & CRACKS) ================= */}
        {activeTab === 'rc_serviceability_lab16' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold">b / h / d (mm)</span>
                  <div className="flex gap-1">
                    <input type="number" value={b16} onChange={(e) => setB16(Number(e.target.value) || 300)} className="w-1/3 rounded-lg border px-1.5 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={h16} onChange={(e) => setH16(Number(e.target.value) || 550)} className="w-1/3 rounded-lg border px-1.5 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={d16} onChange={(e) => setD16(Number(e.target.value) || 490)} className="w-1/3 rounded-lg border px-1.5 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">As / A&apos;s (mm²)</span>
                  <div className="flex gap-1">
                    <input type="number" value={as16} onChange={(e) => setAs16(Number(e.target.value) || 1570)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={asPrime16} onChange={(e) => setAsPrime16(Number(e.target.value) || 0)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">L (m) · f&apos;c (MPa)</span>
                  <div className="flex gap-1">
                    <input type="number" step="0.5" value={span16} onChange={(e) => setSpan16(Number(e.target.value) || 6.5)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={fc16} onChange={(e) => setFc16(Number(e.target.value) || 30)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">MD / ML (kN·m)</span>
                  <div className="flex gap-1">
                    <input type="number" value={md16} onChange={(e) => setMd16(Number(e.target.value) || 85)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={ml16} onChange={(e) => setMl16(Number(e.target.value) || 50)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isFa ? 'شرایط تکیه‌گاهی' : 'Support Condition'}</span>
                  <select value={supp16} onChange={(e) => setSupp16(e.target.value as BeamSupportCondition)} className="w-full rounded-lg border px-2 py-1.5 dark:bg-slate-900">
                    <option value="simply_supported">{isFa ? 'دوسر ساده (5/48)' : 'Simply Supported'}</option>
                    <option value="one_end_continuous">{isFa ? 'یک‌سر پیوسته' : 'One End Cont.'}</option>
                    <option value="both_ends_continuous">{isFa ? 'دوسر پیوسته' : 'Both Ends Cont.'}</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">{isFa ? 'مدت خزش / فاصله میلگرد' : 'Duration / Bar Space'}</span>
                  <div className="flex gap-1">
                    <select value={dur16} onChange={(e) => setDur16(Number(e.target.value) as 3 | 6 | 12 | 60)} className="w-1/2 rounded-lg border px-1.5 py-1.5 dark:bg-slate-900">
                      <option value={3}>3m (ξ=1.0)</option>
                      <option value={6}>6m (ξ=1.2)</option>
                      <option value={12}>12m (ξ=1.4)</option>
                      <option value={60}>5yr+ (ξ=2.0)</option>
                    </select>
                    <input type="number" value={barSp16} onChange={(e) => setBarSp16(Number(e.target.value) || 120)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
              </div>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">{isFa ? 'مقایسه Ie برانسون و بیشاف (ACI 318-19)، خیز ۵ساله و کنترل ترک' : 'Branson vs. Bischoff Ie, 5-Yr Creep Deflection & Crack Spacing'}</span>
                <div className="flex gap-1.5">
                  {statusPill(res16.passesLiveL360 && res16.passesIncL240, 'خیز مجاز (L/360 & L/240)', 'خیز بیش‌ازحد مجاز', 'Deflection OK', 'Excess Deflection')}
                  {statusPill(res16.passesCrackControl, 'کنترل ترک ایمن', 'فاصله میلگرد زیاد', 'Crack OK', 'Crack Spacing Fail')}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2.5">
                  <div className="text-[10px] text-slate-500">Ie Bischoff / Branson</div>
                  <div className="text-sm font-extrabold text-teal-800 dark:text-teal-300 font-mono">
                    {(res16.Ie_Bischoff_mm4 / 1e9).toFixed(2)} / {(res16.Ie_Branson_mm4 / 1e9).toFixed(2)}
                  </div>
                  <div className="text-[10px] text-slate-500">×10⁹ mm⁴ (Ig={(res16.Ig_mm4 / 1e9).toFixed(2)})</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">ΔL vs L/360 (mm)</div>
                  <div className="text-base font-extrabold font-mono">{res16.deltaL_mm.toFixed(1)} / {res16.limitL360_mm.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">ΔD = {res16.deltaD_mm.toFixed(1)} mm</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">Δinc vs L/240 (mm)</div>
                  <div className="text-base font-extrabold font-mono">{res16.deltaIncremental_mm.toFixed(1)} / {res16.limitL240_mm.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">λΔ = {res16.lambdaDelta.toFixed(2)} · Δtot = {res16.deltaTotal_mm.toFixed(1)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">s vs s_max (mm)</div>
                  <div className="text-base font-extrabold font-mono">{barSp16} / {res16.sMaxCrack_mm.toFixed(0)}</div>
                  <div className="text-[10px] text-slate-500">fs = {res16.fsService_MPa.toFixed(0)} MPa</div>
                </div>
              </div>
              {(isFa ? res16.warningsFa : res16.warningsEn).map((w, i) => (
                <div key={i} className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  {w}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= LAB 17: ISOLATED RC FOOTING ================= */}
        {activeTab === 'rc_footing_lab17' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-semibold">B / L (m)</span>
                  <div className="flex gap-1">
                    <input type="number" step="0.2" value={b17} onChange={(e) => setB17(Number(e.target.value) || 2.6)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" step="0.2" value={l17} onChange={(e) => setL17(Number(e.target.value) || 2.8)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">h (mm) · f&apos;c (MPa)</span>
                  <div className="flex gap-1">
                    <input type="number" step="25" value={h17} onChange={(e) => setH17(Number(e.target.value) || 600)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={fc17} onChange={(e) => setFc17(Number(e.target.value) || 28)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">c1 / c2 (mm)</span>
                  <div className="flex gap-1">
                    <input type="number" value={c1_17} onChange={(e) => setC1_17(Number(e.target.value) || 450)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={c2_17} onChange={(e) => setC2_17(Number(e.target.value) || 450)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">PD / PL (kN)</span>
                  <div className="flex gap-1">
                    <input type="number" value={pd17} onChange={(e) => setPd17(Number(e.target.value) || 900)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                    <input type="number" value={pl17} onChange={(e) => setPl17(Number(e.target.value) || 450)} className="w-1/2 rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                  </div>
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">Ms (kN·m)</span>
                  <input type="number" value={ms17} onChange={(e) => setMs17(Number(e.target.value) || 0)} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                </label>
                <label className="space-y-1">
                  <span className="font-semibold">q_all (kPa)</span>
                  <input type="number" value={qAll17} onChange={(e) => setQAll17(Number(e.target.value) || 240)} className="w-full rounded-lg border px-2 py-1.5 font-mono dark:bg-slate-900" />
                </label>
              </div>
            </div>
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold">{isFa ? 'کنترل باربری خاک (سرویس) و برش یک‌طرفه، پانچ، خمش و ریشه‌ستون (ضریب‌دار)' : 'Geotech Service Bearing + Factored Shear, Punching, Flexure & Dowels'}</span>
                <div className="flex flex-wrap gap-1.5">
                  {statusPill(res17.passesBearing, 'باربری خاک ایمن', 'تنش خاک بیش‌ازحد', 'Soil OK', 'Soil Overstress')}
                  {statusPill(res17.passesPunching && res17.passesOneWayShear, 'پانچ و برش ایمن', 'کمبود ضخامت پی', 'Shear/Punch OK', 'Increase h')}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-2.5">
                  <div className="text-[10px] text-slate-500">qmax / qall (kPa)</div>
                  <div className="text-base font-extrabold text-teal-800 dark:text-teal-300 font-mono">{res17.qMax_service_kPa.toFixed(0)} / {qAll17}</div>
                  <div className="text-[10px] text-slate-500">e = {res17.eccentricity_m.toFixed(2)} m</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">Punching Vup / φVcp</div>
                  <div className="text-base font-extrabold font-mono">{res17.Vup_kN.toFixed(0)} / {res17.phiVcp_kN.toFixed(0)}</div>
                  <div className="text-[10px] text-slate-500">DCR = {res17.punchingDcr.toFixed(2)} · d={res17.d_mm} mm</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">1-Way Vu1 / φVc1</div>
                  <div className="text-base font-extrabold font-mono">{res17.Vu1_kN.toFixed(0)} / {res17.phiVc1_kN.toFixed(0)}</div>
                  <div className="text-[10px] text-slate-500">DCR = {res17.oneWayShearDcr.toFixed(2)}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-500">As,L (mm²) · Dowel</div>
                  <div className="text-base font-extrabold font-mono">{res17.As_long_design_mm2.toFixed(0)}</div>
                  <div className="text-[10px] text-slate-500">Dowel ≥ {res17.As_dowel_min_mm2.toFixed(0)} mm²</div>
                </div>
              </div>
              {(isFa ? res17.warningsFa : res17.warningsEn).map((w, i) => (
                <div key={i} className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                  {w}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Educational & Code Disclaimer */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#0B1722] px-3.5 py-2.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
          {isFa
            ? 'مبنای آموزشی و آیین‌نامه‌ای: محاسبات بر پایه روابط متریک ACI 318-19 و انطباق آموزشی با مبحث نهم مقررات ملی ساختمان ایران (تفکیک حالات حدی نهایی LRFD از بهره‌برداری) انجام شده و جایگزین محاسبات مهندس محاسب دارای صلاحیت و کنترل نقشه‌های اجرایی پروژه نیست.'
            : 'Educational & Code Basis: Deterministic SI calculations follow ACI 318-19 with educational alignment to INBR Part 9 (separating ultimate LRFD and serviceability limit states); outputs are for academic learning and do not replace licensed structural engineering design sign-off.'}
        </div>
      </div>
    </div>
  );
};
