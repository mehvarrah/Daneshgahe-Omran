import React, { useState, useMemo } from 'react';
import {
  BEAM_DEFLECTION_CASES,
  BeamDeflectionCase,
  CENTROID_SHAPES,
  INERTIA_SHAPES,
  GENERAL_SECTION_LAWS,
  STEEL_SHAPES_TABLE,
  MATERIAL_PROPERTIES_TABLE,
  FUNDAMENTAL_EQUATIONS_SUMMARY,
} from '../../data/chapters/appendices_data';
import type { LangMode } from './ChapterSandbox';
import { TextbookMath, RichMathText, SvgSymText } from '../lesson/TextbookMath';
import { UniversityPageHeader, UniversityTabBar } from '../ui/UniversityUiPrimitives';
import { BookOpen, Calculator, Layers, Ruler, Sigma, Table2 } from 'lucide-react';

export type AppendixTab =
  | 'deflections'
  | 'centroids'
  | 'inertia'
  | 'steel_shapes'
  | 'materials'
  | 'equations'
  | 'composite';

interface AppendicesReferenceProps {
  langMode: LangMode;
  initialTab?: AppendixTab;
  embedded?: boolean;
}

export const AppendicesReference: React.FC<AppendicesReferenceProps> = ({
  langMode,
  initialTab = 'deflections',
  embedded = false,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const [tab, setTab] = useState<AppendixTab>(initialTab);
  const [beamFilter, setBeamFilter] = useState<'all' | 'cantilever' | 'simple' | 'indeterminate'>('all');
  const [steelFilter, setSteelFilter] = useState<'ALL' | 'W' | 'S' | 'C' | 'L'>('ALL');

  // Quick Interactive Beam Deflection Calculator State
  const [selectedBeamId, setSelectedBeamId] = useState<BeamDeflectionCase['id']>('simple_udl');
  const [calcL, setCalcL] = useState<number>(4.0);
  const [calcE, setCalcE] = useState<number>(200);
  const [calcI, setCalcI] = useState<number>(45);
  const [calcLoad, setCalcLoad] = useState<number>(18);
  const [calcARatio, setCalcARatio] = useState<number>(0.65);

  // Interactive Composite Section Builder State
  const [compProfile, setCompProfile] = useState<'tee' | 'ibeam' | 'channel' | 'box'>('tee');
  const [bf, setBf] = useState<number>(140);
  const [tf, setTf] = useState<number>(20);
  const [hw, setHw] = useState<number>(120);
  const [tw, setTw] = useState<number>(18);

  const selectedBeam = useMemo(
    () => BEAM_DEFLECTION_CASES.find((b) => b.id === selectedBeamId) || BEAM_DEFLECTION_CASES[0],
    [selectedBeamId]
  );

  const beamCalcResult = useMemo(
    () => selectedBeam.compute(calcL, calcE, calcI, calcLoad, calcARatio),
    [selectedBeam, calcL, calcE, calcI, calcLoad, calcARatio]
  );

  const filteredBeams = useMemo(
    () => (beamFilter === 'all' ? BEAM_DEFLECTION_CASES : BEAM_DEFLECTION_CASES.filter((b) => b.category === beamFilter)),
    [beamFilter]
  );

  // Composite Section Computations
  const compositeData = useMemo(() => {
    const parts: { nameFa: string; nameEn: string; b: number; h: number; yC: number; sign: 1 | -1 }[] = [];
    let H = hw + tf;

    if (compProfile === 'tee') {
      H = hw + tf;
      parts.push({ nameFa: 'جان عمودی', nameEn: 'Vertical Web', b: tw, h: hw, yC: hw / 2, sign: 1 });
      parts.push({ nameFa: 'بال بالایی', nameEn: 'Top Flange', b: bf, h: tf, yC: hw + tf / 2, sign: 1 });
    } else if (compProfile === 'ibeam') {
      H = hw + 2 * tf;
      parts.push({ nameFa: 'بال پایینی', nameEn: 'Bottom Flange', b: bf, h: tf, yC: tf / 2, sign: 1 });
      parts.push({ nameFa: 'جان میانی', nameEn: 'Center Web', b: tw, h: hw, yC: tf + hw / 2, sign: 1 });
      parts.push({ nameFa: 'بال بالایی', nameEn: 'Top Flange', b: bf, h: tf, yC: tf + hw + tf / 2, sign: 1 });
    } else if (compProfile === 'channel') {
      H = hw + 2 * tf;
      parts.push({ nameFa: 'بال پایینی', nameEn: 'Bottom Flange', b: bf, h: tf, yC: tf / 2, sign: 1 });
      parts.push({ nameFa: 'جان جانبی', nameEn: 'Side Web', b: tw, h: hw, yC: tf + hw / 2, sign: 1 });
      parts.push({ nameFa: 'بال بالایی', nameEn: 'Top Flange', b: bf, h: tf, yC: tf + hw + tf / 2, sign: 1 });
    } else {
      // hollow box
      H = hw + 2 * tf;
      const innerB = Math.max(20, bf - 2 * tw);
      parts.push({ nameFa: 'مستطیل بیرونی کل', nameEn: 'Outer Rectangle', b: bf, h: H, yC: H / 2, sign: 1 });
      parts.push({ nameFa: 'حفره داخلی (منفی)', nameEn: 'Inner Cutout (−)', b: innerB, h: hw, yC: H / 2, sign: -1 });
    }

    const rows = parts.map((p) => {
      const A = p.sign * p.b * p.h;
      const Ay = A * p.yC;
      const IxBar = p.sign * ((p.b * p.h ** 3) / 12);
      const IyBar = p.sign * ((p.h * p.b ** 3) / 12);
      return { ...p, A, Ay, IxBar, IyBar };
    });

    const totalA = rows.reduce((s, r) => s + r.A, 0);
    const yBar = rows.reduce((s, r) => s + r.Ay, 0) / Math.max(1, totalA);

    const rowsWithSteiner = rows.map((r) => {
      const dy = r.yC - yBar;
      const Ad2 = r.A * dy * dy;
      return { ...r, dy, Ad2, IxTotalPart: r.IxBar + Ad2 };
    });

    const Ix = rowsWithSteiner.reduce((s, r) => s + r.IxTotalPart, 0);
    let Iy = 0;
    if (compProfile === 'channel') {
      // Compute horizontal centroid xBar for C-channel
      const xC_flange = bf / 2;
      const xC_web = tw / 2;
      const xBar =
        (rows[0].A * xC_flange + rows[1].A * xC_web + rows[2].A * xC_flange) / Math.max(1, totalA);
      Iy =
        rows[0].IyBar +
        rows[0].A * (xC_flange - xBar) ** 2 +
        rows[1].IyBar +
        rows[1].A * (xC_web - xBar) ** 2 +
        rows[2].IyBar +
        rows[2].A * (xC_flange - xBar) ** 2;
    } else {
      Iy = rows.reduce((s, r) => s + r.IyBar, 0);
    }

    const cTop = Math.max(1, H - yBar);
    const cBot = Math.max(1, yBar);
    const SxTop = Ix / cTop;
    const SxBot = Ix / cBot;
    const rx = Math.sqrt(Math.max(0, Ix / Math.max(1, totalA)));

    return { H, rows: rowsWithSteiner, totalA, yBar, Ix, Iy, cTop, cBot, SxTop, SxBot, rx };
  }, [compProfile, bf, tf, hw, tw]);

  const tabItems: { id: AppendixTab; fa: string; en: string; icon: React.ReactNode }[] = [
    { id: 'deflections', fa: 'پیوست C: خیز و شیب تیرها', en: 'App. C: Beam Deflections', icon: <Ruler className="w-3.5 h-3.5" /> },
    { id: 'centroids', fa: 'پیوست A1: مرکز سطح‌ها', en: 'App. A1: Centroids', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'inertia', fa: 'پیوست A2: ممان اینرسی', en: 'App. A2: Moments of Inertia', icon: <Sigma className="w-3.5 h-3.5" /> },
    { id: 'steel_shapes', fa: 'پیوست B: مقاطع فولادی', en: 'App. B: Steel Shapes', icon: <Table2 className="w-3.5 h-3.5" /> },
    { id: 'materials', fa: 'پیوست D: خواص مواد', en: 'App. D: Material Properties', icon: <Table2 className="w-3.5 h-3.5" /> },
    { id: 'equations', fa: 'پیوست E: معادلات بنیادی', en: 'App. E: Key Equations', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'composite', fa: 'محاسبه‌گر مقطع مرکب', en: 'Composite Builder', icon: <Calculator className="w-3.5 h-3.5" /> },
  ];

  const sections = (
    <UniversityTabBar
          tabs={tabItems.map((it) => ({
            id: it.id,
            icon: it.icon,
            label: langMode === 'bi' ? `${it.fa} · ${it.en}` : langMode === 'fa' ? it.fa : it.en,
          }))}
          activeId={tab}
          onChange={setTab}
          ariaLabel={uiLang === 'fa' ? 'بخش‌های ضمائم مهندسی' : 'Engineering appendix sections'}
          isRtl={langMode !== 'en'}
          idPrefix="appendix-tab"
        />
  );

  return (
    <div className="space-y-6">
      {/* Unified Page Header + Single-Row Scrollable Tab Bar */}
      {embedded ? sections : <UniversityPageHeader
        kicker={
          <span className="inline-flex flex-wrap items-center gap-x-2">
            <span className="uni-kicker-code" dir="ltr">SI APPENDICES</span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="font-semibold text-[#173B59] dark:text-[#64B5FF]">
              {uiLang === 'fa' ? 'ضمائم مهندسی و جداول مرجع استاندارد' : 'Engineering Appendices & Standard Reference Tables'}
            </span>
          </span>
        }
        title={
          langMode === 'en'
            ? 'Beam Deflections, Centroids & Moments of Inertia Reference'
            : 'ضمائم کامل: جداول خیز و شیب تیرها، مرکز سطح و ممان اینرسی مقاطع'
        }
        description={
          langMode === 'en'
            ? 'Complete printed-textbook reference tables with typeset equations, geometry schematics, and real-time section/deflection calculators.'
            : 'مجموعه جامع جداول مرجع کتاب‌درسی همراه با نمودار هندسی هر حالت، فرمول‌های استاندارد چاپی و محاسبه‌گر عددی زنده برای حل سریع مسائل.'
        }
      >
        {sections}
      </UniversityPageHeader>}

      {/* =================================================================== */}
      {/* TAB 1: BEAM DEFLECTIONS & SLOPES TABLE + INTERACTIVE CALCULATOR     */}
      {/* =================================================================== */}
      {tab === 'deflections' && (
        <div className="space-y-6">
          {/* Interactive Beam Deflection Calculator */}
          <section className="uni-panel p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b uni-divider pb-4">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-[#007AFF]" />
                <h2 className="uni-h2">
                  {langMode === 'en'
                    ? 'Live Beam Deflection & Slope Calculator'
                    : 'محاسبه‌گر سریع خیز بیشینه و شیب تیرها'}
                </h2>
              </div>
              <select
                value={selectedBeamId}
                onChange={(e) => setSelectedBeamId(e.target.value as BeamDeflectionCase['id'])}
                className="uni-select sm:w-auto max-w-full font-semibold cursor-pointer"
              >
                {BEAM_DEFLECTION_CASES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {uiLang === 'fa' ? b.titleFa : b.titleEn}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-5 space-y-3">
                <div className="aspect-[340/130] uni-inset overflow-hidden">
                  <BeamCaseSvg id={selectedBeam.id} />
                </div>
                <div
                  dir="ltr"
                  className="uni-inset p-3 flex flex-col items-center gap-2 overflow-x-auto text-[#173B59] dark:text-[#64B5FF]"
                >
                  <TextbookMath expr={selectedBeam.maxDeflectionEq} displayMode size="sm" />
                  <TextbookMath expr={selectedBeam.slopeEq} displayMode size="xs" />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{uiLang === 'fa' ? 'طول دهانه L' : 'Span Length L'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                        {calcL.toFixed(1)} m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      step={0.5}
                      value={calcL}
                      onChange={(e) => setCalcL(parseFloat(e.target.value))}
                      className="w-full accent-teal-700 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>
                        {uiLang === 'fa' ? `مقدار بار (${selectedBeam.loadSymbol})` : `Load (${selectedBeam.loadSymbol})`}
                      </span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
                        {calcLoad} {selectedBeam.loadUnit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={100}
                      step={2}
                      value={calcLoad}
                      onChange={(e) => setCalcLoad(parseFloat(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{uiLang === 'fa' ? 'مدول الاستیسیته E' : 'Elastic Modulus E'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                        {calcE} GPa
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={220}
                      step={10}
                      value={calcE}
                      onChange={(e) => setCalcE(parseFloat(e.target.value))}
                      className="w-full accent-teal-700 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{uiLang === 'fa' ? 'ممان اینرسی I' : 'Moment of Inertia I'}</span>
                      <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                        {calcI} ×10⁶ mm⁴
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={250}
                      step={5}
                      value={calcI}
                      onChange={(e) => setCalcI(parseFloat(e.target.value))}
                      className="w-full accent-teal-700 cursor-pointer"
                    />
                  </div>

                  {(selectedBeam.id === 'cantilever_mid_load' ||
                    selectedBeam.id === 'simple_eccentric_load' ||
                    selectedBeam.id === 'simple_two_loads') && (
                    <div className="space-y-1 sm:col-span-2">
                      <div className="flex justify-between text-xs">
                        <span>{uiLang === 'fa' ? 'نسبت موقعیت بار (a / L)' : 'Load Position Ratio (a / L)'}</span>
                        <span dir="ltr" className="font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                          {calcARatio.toFixed(2)} (a = {(calcL * calcARatio).toFixed(2)} m)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.15}
                        max={0.85}
                        step={0.05}
                        value={calcARatio}
                        onChange={(e) => setCalcARatio(parseFloat(e.target.value))}
                        className="w-full accent-teal-700 cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                {/* Live Metric Results */}
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <RichMathText text={uiLang === 'fa' ? 'خیز بیشینه |v_max|' : 'Max Deflection |v_max|'} />
                    </div>
                    <div dir="ltr" className="text-lg font-bold font-mono-tabular text-rose-600 dark:text-rose-400 mt-0.5">
                      {beamCalcResult.vMaxMm.toFixed(2)} mm
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <RichMathText text={uiLang === 'fa' ? 'شیب انتهایی θ_max' : 'Max Slope θ_max'} />
                    </div>
                    <div dir="ltr" className="text-lg font-bold font-mono-tabular text-teal-700 dark:text-teal-300 mt-0.5">
                      {beamCalcResult.thetaMaxMrad.toFixed(2)} mrad
                    </div>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      <RichMathText text={uiLang === 'fa' ? 'بیشینه لنگر M_max' : 'Max Moment M_max'} />
                    </div>
                    <div dir="ltr" className="text-lg font-bold font-mono-tabular text-amber-600 dark:text-amber-400 mt-0.5">
                      {beamCalcResult.mMaxKnm.toFixed(1)} kN·m
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Beam Category Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-slate-800/80 w-fit">
            {[
              { id: 'all', fa: 'همه حالات (۱۴ مورد)', en: 'All Cases (14)' },
              { id: 'cantilever', fa: 'تیر طره‌ای (Cantilever)', en: 'Cantilever Beams' },
              { id: 'simple', fa: 'تیر دوسر ساده (Simply Supported)', en: 'Simply Supported' },
              { id: 'indeterminate', fa: 'تیر نامعین استاتیکی', en: 'Indeterminate Beams' },
            ].map((f) => (
              <button
 key={f.id}
 type="button"
 onClick={() => setBeamFilter(f.id as typeof beamFilter)}
 className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
 beamFilter === f.id
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                {uiLang === 'fa' ? f.fa : f.en}
              </button>
            ))}
          </div>

          {/* Complete 14-Case Reference Cards/Table */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredBeams.map((beam, idx) => (
              <article
                key={beam.id}
                className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-mono-tabular font-bold text-teal-700 dark:text-teal-400">
                        {uiLang === 'fa' ? `حالت ${idx + 1}` : `Case ${idx + 1}`} ·{' '}
                        <RichMathText text={uiLang === 'fa' ? beam.locationFa : beam.locationEn} />
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                        {langMode === 'bi' ? `${beam.titleFa}` : langMode === 'fa' ? beam.titleFa : beam.titleEn}
                      </h3>
                      {langMode === 'bi' && (
                        <div className="text-xs text-slate-500 dark:text-slate-400" dir="ltr">
                          {beam.titleEn}
                        </div>
                      )}
                    </div>

                    <button
 type="button"
 onClick={() => {
 setSelectedBeamId(beam.id);
 window.scrollTo({ top: 120, behavior: 'smooth' });
 }}
 className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#173B59] hover:bg-[#1F4E75] text-white shrink-0 cursor-pointer"
 >
                      {uiLang === 'fa' ? 'محاسبه عددی' : 'Calculate'}
                    </button>
                  </div>

                  <div className="aspect-[340/105] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A] overflow-hidden">
                    <BeamCaseSvg id={beam.id} />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 space-y-1">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {uiLang === 'fa' ? 'خیز بیشینه' : 'Max Deflection'}
                      </div>
                      <div dir="ltr" className="overflow-x-auto text-rose-700 dark:text-rose-300">
                        <TextbookMath expr={beam.maxDeflectionEq} displayMode size="xs" />
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 space-y-1">
                      <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {uiLang === 'fa' ? 'شیب انتهایی / بیشینه' : 'End / Max Slope'}
                      </div>
                      <div dir="ltr" className="overflow-x-auto text-teal-800 dark:text-teal-300">
                        <TextbookMath expr={beam.slopeEq} displayMode size="xs" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {uiLang === 'fa' ? 'معادله خط الاستیک v(x)' : 'Elastic Curve Equation v(x)'}
                    </div>
                    <div dir="ltr" className="overflow-x-auto text-slate-800 dark:text-slate-200">
                      <TextbookMath expr={beam.elasticCurveEq} displayMode size="xs" />
                    </div>
                  </div>

                  {beam.reactionsEq && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 px-1 pt-1">
                      <span className="font-semibold">{uiLang === 'fa' ? 'عکس‌العمل تکیه‌گاه‌ها:' : 'Support Reactions:'}</span>
                      <div dir="ltr">
                        <TextbookMath expr={beam.reactionsEq} displayMode={false} size="xs" />
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: CENTROIDS OF AREAS & LINES                                   */}
      {/* =================================================================== */}
      {tab === 'centroids' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {uiLang === 'fa' ? 'قانون کلی مرکز سطح مقاطع مرکب' : 'Composite Centroid Summation Law'}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <RichMathText
                  text={
                    uiLang === 'fa'
                      ? 'برای حفره‌ها و سوراخ‌ها مساحت A_i را با علامت منفی (−) در جدول جایگذاری کنید.'
                      : 'Treat cutouts and holes as negative areas (−A_i) in the summation table.'
                  }
                />
              </p>
            </div>
            <div dir="ltr" className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-teal-800 dark:text-teal-300 shrink-0">
              <TextbookMath expr={'\\bar{x} = \\dfrac{\\sum \\tilde{x}_i A_i}{\\sum A_i} , \\bar{y} = \\dfrac{\\sum \\tilde{y}_i A_i}{\\sum A_i}'} displayMode size="sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {CENTROID_SHAPES.map((shape) => (
              <div
                key={shape.id}
                className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      <RichMathText text={langMode === 'bi' ? `${shape.nameFa} · ${shape.nameEn}` : langMode === 'fa' ? shape.nameFa : shape.nameEn} />
                    </span>
                    <span className="font-mono-tabular text-[11px] text-teal-700 dark:text-teal-400">
                      {shape.kind === 'area' ? (uiLang === 'fa' ? 'سطح' : 'Area') : uiLang === 'fa' ? 'خط / قوس' : 'Arc'}
                    </span>
                  </div>

                  <div className="aspect-[240/120] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A] overflow-hidden">
                    <CentroidShapeSvg id={shape.id} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div
                    dir="ltr"
                    className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 flex flex-wrap items-center justify-center gap-3 text-teal-800 dark:text-teal-300 overflow-x-auto"
                  >
                    <TextbookMath expr={shape.measureEq} displayMode={false} size="xs" />
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <TextbookMath expr={shape.xBarEq} displayMode={false} size="xs" />
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <TextbookMath expr={shape.yBarEq} displayMode={false} size="xs" />
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    <RichMathText text={uiLang === 'fa' ? shape.notesFa : shape.notesEn} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: MOMENTS OF INERTIA & PRINCIPAL AXES                          */}
      {/* =================================================================== */}
      {tab === 'inertia' && (
        <div className="space-y-6">
          {/* Fundamental Theorems */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {GENERAL_SECTION_LAWS.map((law, i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {langMode === 'bi' ? `${law.titleFa} · ${law.titleEn}` : langMode === 'fa' ? law.titleFa : law.titleEn}
                </h3>
                <div
                  dir="ltr"
                  className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex items-center justify-center overflow-x-auto text-teal-800 dark:text-teal-300"
                >
                  <TextbookMath expr={law.eq} displayMode size="xs" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <RichMathText text={uiLang === 'fa' ? law.descFa : law.descEn} />
                </p>
              </div>
            ))}
          </div>

          {/* Standard Cross-Sections Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {INERTIA_SHAPES.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  <RichMathText text={langMode === 'bi' ? `${item.nameFa} · ${item.nameEn}` : langMode === 'fa' ? item.nameFa : item.nameEn} />
                </h3>

                <div className="aspect-[240/115] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A] overflow-hidden">
                  <InertiaShapeSvg id={item.id} />
                </div>

                <div dir="ltr" className="space-y-1.5 text-slate-800 dark:text-slate-200">
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto">
                    <span className="text-[11px] font-semibold text-slate-500">Īx, Īy</span>
                    <TextbookMath expr={`${item.ixCentroidEq} , ${item.iyCentroidEq}`} displayMode={false} size="xs" />
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto text-teal-800 dark:text-teal-300">
                    <span className="text-[11px] font-semibold text-slate-500">Base / J</span>
                    <TextbookMath expr={item.baseOrPolarEq} displayMode={false} size="xs" />
                  </div>
                  <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between gap-2 overflow-x-auto">
                    <span className="text-[11px] font-semibold text-slate-500">A &amp; r</span>
                    <TextbookMath expr={`${item.areaEq} , ${item.radiusGyrationEq}`} displayMode={false} size="xs" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: INTERACTIVE COMPOSITE SECTION CALCULATOR                     */}
      {/* =================================================================== */}
      {tab === 'composite' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Controls + Live Cross-Section SVG */}
          <div className="lg:col-span-5 bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
            <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {(
                [
                  { id: 'tee', fa: 'سپری T', en: 'T-Section' },
                  { id: 'ibeam', fa: 'تیرآهن I', en: 'I-Beam' },
                  { id: 'channel', fa: 'ناودانی C', en: 'Channel' },
                  { id: 'box', fa: 'قوطی توخالی', en: 'Hollow Box' },
                ] as const
              ).map((p) => (
                <button
 key={p.id}
 type="button"
 onClick={() => setCompProfile(p.id)}
 className={`flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
 compProfile === p.id
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                  {uiLang === 'fa' ? p.fa : p.en}
                </button>
              ))}
            </div>

            {/* Live Parametric SVG of Section + N.A. */}
            <div className="aspect-[320/220] rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0C161A] overflow-hidden">
              <CompositePreviewSvg
                profile={compProfile}
                bf={bf}
                tf={tf}
                hw={hw}
                tw={tw}
                yBar={compositeData.yBar}
                H={compositeData.H}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span><RichMathText text={uiLang === 'fa' ? 'عرض بال b_f' : 'Flange Width b_f'} /></span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{bf} mm</span>
                </div>
                <input type="range" min={60} max={240} step={5} value={bf} onChange={(e) => setBf(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span><RichMathText text={uiLang === 'fa' ? 'ضخامت بال t_f' : 'Flange Thick t_f'} /></span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{tf} mm</span>
                </div>
                <input type="range" min={8} max={45} step={2} value={tf} onChange={(e) => setTf(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span><RichMathText text={uiLang === 'fa' ? 'ارتفاع جان h_w' : 'Web Height h_w'} /></span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{hw} mm</span>
                </div>
                <input type="range" min={60} max={240} step={5} value={hw} onChange={(e) => setHw(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span><RichMathText text={uiLang === 'fa' ? 'ضخامت جان t_w' : 'Web Thick t_w'} /></span>
                  <span dir="ltr" className="font-mono-tabular font-bold">{tw} mm</span>
                </div>
                <input type="range" min={6} max={40} step={2} value={tw} onChange={(e) => setTw(Number(e.target.value))} className="w-full accent-teal-700 cursor-pointer" />
              </div>
            </div>
          </div>

          {/* Right Live Breakdown Table & Section Properties */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-500"><RichMathText text={uiLang === 'fa' ? 'مرکز سطح ȳ (از کف)' : 'Centroid ȳ (from bottom)'} /></div>
                <div dir="ltr" className="text-lg font-bold font-mono-tabular text-amber-600 dark:text-amber-400 mt-0.5">
                  {compositeData.yBar.toFixed(2)} mm
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-500"><RichMathText text={uiLang === 'fa' ? 'ممان اینرسی I_x' : 'Inertia I_x'} /></div>
                <div dir="ltr" className="text-lg font-bold font-mono-tabular text-teal-700 dark:text-teal-300 mt-0.5">
                  {(compositeData.Ix / 1e6).toFixed(3)} ×10⁶ mm⁴
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-500"><RichMathText text={uiLang === 'fa' ? 'ممان اینرسی I_y' : 'Inertia I_y'} /></div>
                <div dir="ltr" className="text-lg font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                  {(compositeData.Iy / 1e6).toFixed(3)} ×10⁶ mm⁴
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-500">{uiLang === 'fa' ? 'مساحت کل A' : 'Total Area A'}</div>
                <div dir="ltr" className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                  {compositeData.totalA.toFixed(0)} mm²
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-500"><RichMathText text={uiLang === 'fa' ? 'مدول مقطع بحرانی S_x,min' : 'Min Section Mod S_x'} /></div>
                <div dir="ltr" className="text-base font-bold font-mono-tabular text-rose-600 dark:text-rose-400 mt-0.5">
                  {(Math.min(compositeData.SxTop, compositeData.SxBot) / 1e3).toFixed(1)} ×10³ mm³
                </div>
              </div>
              <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                <div className="text-[11px] text-slate-500"><RichMathText text={uiLang === 'fa' ? 'شعاع ژیراسیون r_x' : 'Radius of Gyration r_x'} /></div>
                <div dir="ltr" className="text-base font-bold font-mono-tabular text-slate-900 dark:text-white mt-0.5">
                  {compositeData.rx.toFixed(2)} mm
                </div>
              </div>
            </div>

            {/* Step-by-Step Parallel-Axis Breakdown Table */}
            <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 overflow-x-auto">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {uiLang === 'fa'
                  ? 'جدول گام‌به‌گام مرکز سطح و قضیه محورهای موازی (اشتاینر)'
                  : 'Step-by-Step Centroid & Parallel-Axis Breakdown Table'}
              </h3>
              <table className="w-full text-xs text-start border-collapse font-mono-tabular">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-2 text-start font-sans">{uiLang === 'fa' ? 'جزء' : 'Part'}</th>
                    <th className="py-2 px-2 text-end">A (mm²)</th>
                    <th className="py-2 px-2 text-end">ỹ (mm)</th>
                    <th className="py-2 px-2 text-end">d<sub>y</sub> (mm)</th>
                    <th className="py-2 px-2 text-end">Ī<sub>x</sub> (×10⁶)</th>
                    <th className="py-2 px-2 text-end">A·d<sub>y</sub>² (×10⁶)</th>
                    <th className="py-2 px-2 text-end text-teal-700 dark:text-teal-400">I<sub>x</sub> (×10⁶)</th>
                  </tr>
                </thead>
                <tbody>
                  {compositeData.rows.map((r, i) => (
                    <tr key={i} className="border-b border-slate-100 dark:border-slate-800/70">
                      <td className="py-2.5 px-2 font-sans font-semibold text-slate-800 dark:text-slate-200">
                        {uiLang === 'fa' ? r.nameFa : r.nameEn}
                      </td>
                      <td className="py-2.5 px-2 text-end">{r.A.toFixed(0)}</td>
                      <td className="py-2.5 px-2 text-end">{r.yC.toFixed(1)}</td>
                      <td className="py-2.5 px-2 text-end">{r.dy.toFixed(1)}</td>
                      <td className="py-2.5 px-2 text-end">{(r.IxBar / 1e6).toFixed(3)}</td>
                      <td className="py-2.5 px-2 text-end">{(r.Ad2 / 1e6).toFixed(3)}</td>
                      <td className="py-2.5 px-2 text-end font-bold text-teal-700 dark:text-teal-300">
                        {(r.IxTotalPart / 1e6).toFixed(3)}
                      </td>
                    </tr>
                  ))}
                  <tr className="font-bold bg-slate-50 dark:bg-[#0B1722]">
                    <td className="py-2.5 px-2 font-sans">{uiLang === 'fa' ? 'مجموع کل' : 'Total Σ'}</td>
                    <td className="py-2.5 px-2 text-end">{compositeData.totalA.toFixed(0)}</td>
                    <td className="py-2.5 px-2 text-end">ȳ={compositeData.yBar.toFixed(1)}</td>
                    <td className="py-2.5 px-2 text-end">—</td>
                    <td className="py-2.5 px-2 text-end">—</td>
                    <td className="py-2.5 px-2 text-end">—</td>
                    <td className="py-2.5 px-2 text-end text-teal-700 dark:text-teal-300">
                      {(compositeData.Ix / 1e6).toFixed(3)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 5: APPENDIX B — STRUCTURAL STEEL SHAPES (SI METRIC)             */}
      {/* =================================================================== */}
      {tab === 'steel_shapes' && (
        <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {uiLang === 'fa'
                  ? 'پیوست B: مشخصات هندسی مقاطع استاندارد فولادی (SI متریک)'
                  : 'Appendix B: Geometric Properties of Structural Steel Shapes (SI)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {uiLang === 'fa'
                  ? 'مقاطع بال‌پهن (W)، استاندارد (S)، ناودانی (C) و نبشی (L) با مشخصات A، I، S و r.'
                  : 'Representative rolled W-shapes, S-beams, C-channels, and L-angles in SI units.'}
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              {(['ALL', 'W', 'S', 'C', 'L'] as const).map((fam) => (
                <button
 key={fam}
 type="button"
 onClick={() => setSteelFilter(fam)}
 className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
 steelFilter === fam
 ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs'
 : 'text-slate-600 dark:text-slate-300'
 }`}
 >
                  {fam}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse font-mono-tabular">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-2 text-start font-sans">{uiLang === 'fa' ? 'پروفیل' : 'Shape'}</th>
                  <th className="py-2.5 px-2 text-end">A (mm²)</th>
                  <th className="py-2.5 px-2 text-end">d (mm)</th>
                  <th className="py-2.5 px-2 text-end">b<sub>f</sub> (mm)</th>
                  <th className="py-2.5 px-2 text-end">t<sub>w</sub> (mm)</th>
                  <th className="py-2.5 px-2 text-end">t<sub>f</sub> (mm)</th>
                  <th className="py-2.5 px-2 text-end text-teal-700 dark:text-teal-400">I<sub>x</sub> (×10⁶)</th>
                  <th className="py-2.5 px-2 text-end">S<sub>x</sub> (×10³)</th>
                  <th className="py-2.5 px-2 text-end">r<sub>x</sub> (mm)</th>
                  <th className="py-2.5 px-2 text-end">I<sub>y</sub> (×10⁶)</th>
                  <th className="py-2.5 px-2 text-end">r<sub>y</sub> (mm)</th>
                </tr>
              </thead>
              <tbody>
                {STEEL_SHAPES_TABLE.filter((r) => steelFilter === 'ALL' || r.family === steelFilter).map((row) => (
                  <tr key={row.designation} className="border-b border-slate-100 dark:border-slate-800/70 hover:bg-slate-50 dark:hover:bg-[#0E181D]">
                    <td className="py-2.5 px-2 font-bold text-slate-900 dark:text-white whitespace-nowrap" dir="ltr">{row.designation}</td>
                    <td className="py-2.5 px-2 text-end">{row.areaMm2.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-end">{row.depthMm}</td>
                    <td className="py-2.5 px-2 text-end">{row.flangeWidthMm}</td>
                    <td className="py-2.5 px-2 text-end">{row.webThickMm.toFixed(1)}</td>
                    <td className="py-2.5 px-2 text-end">{row.flangeThickMm.toFixed(1)}</td>
                    <td className="py-2.5 px-2 text-end font-bold text-teal-700 dark:text-teal-300">{row.Ix_1e6mm4}</td>
                    <td className="py-2.5 px-2 text-end">{row.Sx_1e3mm3}</td>
                    <td className="py-2.5 px-2 text-end">{row.rx_mm}</td>
                    <td className="py-2.5 px-2 text-end">{row.Iy_1e6mm4}</td>
                    <td className="py-2.5 px-2 text-end">{row.ry_mm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 6: APPENDIX D — AVERAGE PROPERTIES OF SELECTED MATERIALS        */}
      {/* =================================================================== */}
      {tab === 'materials' && (
        <div className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {uiLang === 'fa'
                ? 'پیوست D: خواص مکانیکی و فیزیکی متوسط مصالح منتخب مهندسی'
                : 'Appendix D: Average Mechanical Properties of Selected Materials (SI)'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {uiLang === 'fa'
                ? 'مقادیر مرجع استاندارد کتاب‌درسی (E و G بر حسب GPa، تنش تسلیم و نهایی بر حسب MPa، ضریب انبساط حرارتی α).'
                : 'Representative textbook engineering values at room temperature (values vary by alloy heat treatment & batch).'}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse font-mono-tabular">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-2 text-start font-sans">{uiLang === 'fa' ? 'ماده / مصالح' : 'Material'}</th>
                  <th className="py-2.5 px-2 text-end">ρ (kg/m³)</th>
                  <th className="py-2.5 px-2 text-end text-teal-700 dark:text-teal-400">E (GPa)</th>
                  <th className="py-2.5 px-2 text-end">G (GPa)</th>
                  <th className="py-2.5 px-2 text-end">ν</th>
                  <th className="py-2.5 px-2 text-end text-amber-600 dark:text-amber-400">σ<sub>Y</sub> (MPa)</th>
                  <th className="py-2.5 px-2 text-end">σ<sub>U</sub> (MPa)</th>
                  <th className="py-2.5 px-2 text-end">α (10⁻⁶/°C)</th>
                  <th className="py-2.5 px-2 text-end">%EL</th>
                </tr>
              </thead>
              <tbody>
                {MATERIAL_PROPERTIES_TABLE.map((mat) => (
                  <tr key={mat.id} className="border-b border-slate-100 dark:border-slate-800/70 hover:bg-slate-50 dark:hover:bg-[#0E181D]">
                    <td className="py-2.5 px-2 font-sans font-semibold text-slate-900 dark:text-white">
                      {langMode === 'bi' ? `${mat.nameFa} · ${mat.nameEn}` : langMode === 'fa' ? mat.nameFa : mat.nameEn}
                    </td>
                    <td className="py-2.5 px-2 text-end">{mat.densityKgM3}</td>
                    <td className="py-2.5 px-2 text-end font-bold text-teal-700 dark:text-teal-300">{mat.E_GPa}</td>
                    <td className="py-2.5 px-2 text-end">{mat.G_GPa}</td>
                    <td className="py-2.5 px-2 text-end">{mat.nu.toFixed(2)}</td>
                    <td className="py-2.5 px-2 text-end font-bold text-amber-700 dark:text-amber-400">{mat.sigmaY_MPa ?? '—'}</td>
                    <td className="py-2.5 px-2 text-end">{mat.sigmaU_MPa}</td>
                    <td className="py-2.5 px-2 text-end">{mat.alpha_1e6C}</td>
                    <td className="py-2.5 px-2 text-end">{mat.elongPct !== null ? `${mat.elongPct}%` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 7: APPENDIX E — FUNDAMENTAL MECHANICS OF MATERIALS EQUATIONS    */}
      {/* =================================================================== */}
      {tab === 'equations' && (
        <div className="space-y-5">
          {FUNDAMENTAL_EQUATIONS_SUMMARY.map((grp) => (
            <section key={grp.id} className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {langMode === 'bi' ? `${grp.titleFa} · ${grp.titleEn}` : langMode === 'fa' ? grp.titleFa : grp.titleEn}
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {grp.equations.map((eqItem, i) => (
                  <div key={i} className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      <RichMathText text={langMode === 'bi' ? `${eqItem.nameFa} · ${eqItem.nameEn}` : langMode === 'fa' ? eqItem.nameFa : eqItem.nameEn} />
                    </div>
                    <div dir="ltr" className="bg-white dark:bg-[#122333] border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2.5 formula-scroll-box text-teal-800 dark:text-teal-300">
                      <TextbookMath expr={eqItem.latex} displayMode size="sm" />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      <RichMathText text={langMode === 'en' ? eqItem.noteEn : eqItem.noteFa} />
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

// -----------------------------------------------------------------------------
// Crisp SVG Schematics for Beam Deflection Cases, Centroids, and Inertia
// -----------------------------------------------------------------------------
const BeamCaseSvg: React.FC<{ id: BeamDeflectionCase['id'] }> = ({ id }) => {
  const isCantilever = id.startsWith('cantilever');
  const isPropped = id === 'propped_udl';
  const isFixedFixed = id.startsWith('fixed');

  // Compute deflected curve path
  let curvePath = 'M 42,58 Q 170,96 298,58';
  if (isCantilever) {
    curvePath = id === 'cantilever_moment' ? 'M 42,58 Q 170,54 298,30' : 'M 42,58 Q 160,64 298,95';
  } else if (isFixedFixed) {
    curvePath = 'M 42,58 C 110,58 130,86 170,86 C 210,86 230,58 298,58';
  } else if (isPropped) {
    curvePath = 'M 42,58 C 125,58 180,92 298,58';
  }

  return (
    <svg viewBox="0 0 340 110" className="w-full h-full select-none">
      {/* Supports */}
      {(isCantilever || isPropped || isFixedFixed) && (
        <rect x="30" y="34" width="12" height="50" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
      )}
      {!isCantilever && !isPropped && !isFixedFixed && (
        <polygon points="42,60 34,76 50,76" className="fill-teal-700 dark:fill-teal-400" />
      )}
      {isFixedFixed && (
        <rect x="298" y="34" width="12" height="50" className="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
      )}
      {!isCantilever && !isFixedFixed && (
        <circle cx="298" cy="68" r="6" className="fill-teal-700 dark:fill-teal-400" />
      )}

      {/* Undeformed beam */}
      <line x1="42" y1="58" x2="298" y2="58" className="stroke-slate-700 dark:stroke-slate-200" strokeWidth="3.5" />
      {/* Deflected elastic curve */}
      <path d={curvePath} fill="none" strokeDasharray="4 3" className="stroke-rose-500" strokeWidth="2.2" />

      {/* Loads */}
      {(id === 'cantilever_end_load') && (
        <>
          <line x1="298" y1="18" x2="298" y2="52" className="stroke-amber-600" strokeWidth="2.5" />
          <polygon points="298,55 294,46 302,46" className="fill-amber-600" />
          <text x="288" y="24" textAnchor="end" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">P</text>
        </>
      )}
      {(id === 'cantilever_mid_load') && (
        <>
          <line x1="196" y1="18" x2="196" y2="52" className="stroke-amber-600" strokeWidth="2.5" />
          <polygon points="196,55 192,46 200,46" className="fill-amber-600" />
          <text x="184" y="26" textAnchor="end" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">P (a)</text>
        </>
      )}
      {(id === 'simple_center_load' || id === 'fixed_center_load') && (
        <>
          <line x1="170" y1="18" x2="170" y2="52" className="stroke-amber-600" strokeWidth="2.5" />
          <polygon points="170,55 166,46 174,46" className="fill-amber-600" />
          <text x="178" y="26" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">P</text>
        </>
      )}
      {(id === 'simple_eccentric_load') && (
        <>
          <line x1="205" y1="18" x2="205" y2="52" className="stroke-amber-600" strokeWidth="2.5" />
          <polygon points="205,55 201,46 209,46" className="fill-amber-600" />
          <text x="213" y="26" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">P</text>
        </>
      )}
      {(id === 'simple_two_loads') && (
        <>
          <line x1="112" y1="18" x2="112" y2="52" className="stroke-amber-600" strokeWidth="2.4" />
          <polygon points="112,55 108,46 116,46" className="fill-amber-600" />
          <line x1="228" y1="18" x2="228" y2="52" className="stroke-amber-600" strokeWidth="2.4" />
          <polygon points="228,55 224,46 232,46" className="fill-amber-600" />
          <text x="170" y="26" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">P , P</text>
        </>
      )}
      {(id === 'cantilever_udl' || id === 'simple_udl' || id === 'propped_udl' || id === 'fixed_udl') && (
        <>
          <rect x="42" y="34" width="256" height="18" className="fill-amber-500/20 stroke-amber-600" strokeWidth="1.2" />
          {[68, 108, 148, 188, 228, 268].map((x) => (
            <g key={x}>
              <line x1={x} y1="34" x2={x} y2="52" className="stroke-amber-600" strokeWidth="1.5" />
              <polygon points={`${x},55 ${x - 2.5},48 ${x + 2.5},48`} className="fill-amber-600" />
            </g>
          ))}
          <text x="170" y="26" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">w</text>
        </>
      )}
      {(id === 'cantilever_triangular' || id === 'simple_triangular') && (
        <>
          <polygon
            points={id === 'cantilever_triangular' ? '42,26 298,55 42,55' : '42,55 298,26 298,55'}
            className="fill-amber-500/20 stroke-amber-600"
            strokeWidth="1.4"
          />
          <text
            x={id === 'cantilever_triangular' ? 54 : 284}
            y="22"
            textAnchor="middle"
            className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold"
          >
            <SvgSymText text="w_0" />
          </text>
        </>
      )}
      {(id === 'cantilever_moment' || id === 'simple_moment') && (
        <>
          <path d="M 278,42 A 16,16 0 1 1 286,74" fill="none" className="stroke-amber-600" strokeWidth="2.4" />
          <text x="266" y="34" textAnchor="end" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold">
            <SvgSymText text="M_0" />
          </text>
        </>
      )}
    </svg>
  );
};

const CentroidShapeSvg: React.FC<{ id: string }> = ({ id }) => {
  return (
    <svg viewBox="0 0 240 120" className="w-full h-full select-none">
      {/* Axes */}
      <line x1="36" y1="98" x2="210" y2="98" className="stroke-slate-400" strokeWidth="1.3" />
      <line x1="48" y1="16" x2="48" y2="108" className="stroke-slate-400" strokeWidth="1.3" />
      <text x="212" y="102" className="fill-slate-500 text-[10px] font-mono-tabular">x</text>
      <text x="44" y="14" className="fill-slate-500 text-[10px] font-mono-tabular">y</text>

      {id === 'rectangle' && (
        <>
          <rect x="48" y="34" width="128" height="64" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="112" cy="66" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'right_triangle' && (
        <>
          <polygon points="48,98 176,98 48,30" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="91" cy="75" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'general_triangle' && (
        <>
          <polygon points="48,98 184,98 106,30" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="112" cy="75" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'semicircle' && (
        <>
          <path d="M 60,98 A 56,56 0 0 1 172,98 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="116" cy="74" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'quarter_circle' && (
        <>
          <path d="M 48,98 L 122,98 A 74,74 0 0 0 48,24 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="79" cy="67" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'circular_sector' && (
        <>
          <path d="M 60,62 L 154,32 A 98,98 0 0 1 154,92 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="122" cy="62" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'semi_ellipse' && (
        <>
          <path d="M 52,98 A 66,48 0 0 1 184,98 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="118" cy="77" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'quarter_ellipse' && (
        <>
          <path d="M 48,98 L 166,98 A 118,62 0 0 0 48,36 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="98" cy="72" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'parabolic_spandrel' && (
        <>
          <path d="M 48,98 L 170,98 L 170,30 Q 116,90 48,98 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="140" cy="78" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'parabolic_area' && (
        <>
          <path d="M 48,98 L 48,30 L 170,30 Q 112,92 48,98 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="94" cy="57" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'semicircular_arc' && (
        <>
          <path d="M 60,98 A 56,56 0 0 1 172,98" fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.5" />
          <circle cx="116" cy="62" r="4" className="fill-amber-500" />
        </>
      )}
      {id === 'circular_arc' && (
        <>
          <path d="M 146,28 A 74,74 0 0 1 146,96" fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="3.5" />
          <circle cx="152" cy="62" r="4" className="fill-amber-500" />
        </>
      )}
    </svg>
  );
};

const InertiaShapeSvg: React.FC<{ id: string }> = ({ id }) => {
  return (
    <svg viewBox="0 0 240 115" className="w-full h-full select-none">
      {/* Centroidal Axes */}
      <line x1="40" y1="58" x2="200" y2="58" strokeDasharray="4 3" className="stroke-amber-500" strokeWidth="1.4" />
      <line x1="120" y1="14" x2="120" y2="104" strokeDasharray="4 3" className="stroke-amber-500" strokeWidth="1.4" />

      {id === 'rect' && <rect x="70" y="26" width="100" height="64" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />}
      {id === 'hollow_rect' && (
        <>
          <rect x="66" y="22" width="108" height="72" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <rect x="82" y="34" width="76" height="48" className="fill-slate-50 dark:fill-[#0C161A] stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
        </>
      )}
      {id === 'triangle' && <polygon points="66,88 174,88 120,24" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />}
      {id === 'circle' && <circle cx="120" cy="58" r="36" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />}
      {id === 'hollow_circle' && (
        <>
          <circle cx="120" cy="58" r="38" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <circle cx="120" cy="58" r="22" className="fill-slate-50 dark:fill-[#0C161A] stroke-teal-700 dark:stroke-teal-400" strokeWidth="1.6" />
        </>
      )}
      {id === 'thin_ring' && <circle cx="120" cy="58" r="36" fill="none" className="stroke-teal-700 dark:stroke-teal-400" strokeWidth="6" />}
      {id === 'semicircle' && <path d="M 74,78 A 46,46 0 0 1 166,78 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />}
      {id === 'quarter_circle' && <path d="M 86,88 L 154,88 A 68,68 0 0 0 86,20 Z" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />}
      {id === 'ellipse' && <ellipse cx="120" cy="58" rx="56" ry="32" className="fill-teal-600/20 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />}
    </svg>
  );
};

const CompositePreviewSvg: React.FC<{
  profile: 'tee' | 'ibeam' | 'channel' | 'box';
  bf: number;
  tf: number;
  hw: number;
  tw: number;
  yBar: number;
  H: number;
}> = ({ profile, bf, tf, hw, tw, yBar, H }) => {
  const maxDim = Math.max(bf, H, 120);
  const scale = 160 / maxDim;
  const cx = 160;
  const botY = 192;
  const topY = botY - H * scale;
  const naY = botY - yBar * scale;

  const wF = bf * scale;
  const hF = tf * scale;
  const wW = tw * scale;
  const hW = hw * scale;

  return (
    <svg viewBox="0 0 320 220" className="w-full h-full select-none">
      {/* Section Geometry */}
      {profile === 'tee' && (
        <>
          <rect x={cx - wF / 2} y={topY} width={wF} height={hF} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <rect x={cx - wW / 2} y={topY + hF} width={wW} height={hW} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
        </>
      )}
      {profile === 'ibeam' && (
        <>
          <rect x={cx - wF / 2} y={topY} width={wF} height={hF} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <rect x={cx - wW / 2} y={topY + hF} width={wW} height={hW} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <rect x={cx - wF / 2} y={botY - hF} width={wF} height={hF} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
        </>
      )}
      {profile === 'channel' && (
        <>
          <rect x={cx - wF / 2} y={topY} width={wF} height={hF} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <rect x={cx - wF / 2} y={topY + hF} width={wW} height={hW} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <rect x={cx - wF / 2} y={botY - hF} width={wF} height={hF} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
        </>
      )}
      {profile === 'box' && (
        <>
          <rect x={cx - wF / 2} y={topY} width={wF} height={H * scale} className="fill-teal-600/25 stroke-teal-700 dark:stroke-teal-400" strokeWidth="2" />
          <rect
            x={cx - Math.max(8, wF - 2 * wW) / 2}
            y={topY + hF}
            width={Math.max(8, wF - 2 * wW)}
            height={hW}
            className="fill-slate-50 dark:fill-[#0C161A] stroke-teal-700 dark:stroke-teal-400"
            strokeWidth="1.6"
          />
        </>
      )}

      {/* Neutral Axis Line */}
      <line x1="28" y1={naY} x2="292" y2={naY} strokeDasharray="6 3" className="stroke-amber-500" strokeWidth="2.2" />
      <circle cx={cx} cy={naY} r="4.5" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
      <text x="34" y={naY - 6} className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
        N.A. (ȳ = {yBar.toFixed(1)} mm)
      </text>
    </svg>
  );
};
