import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  FlaskConical,
  Info,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath, SvgSymText } from '../lesson/TextbookMath';
import { FLUID_VIRTUAL_LABS_15 } from '../../data/fluids_course/curriculum_map';
import {
  FLUID_VIRTUAL_LAB_DATASETS,
  LAB_SAFETY_NOTICE,
  type FluidVirtualLabDataset,
} from '../../data/fluids_course/virtual_labs_data';
import type { FluidWorkbenchTabId } from '../../data/fluids_course/types';

interface FluidVirtualLabDeckProps {
  langMode: LangMode;
  onLaunchLiveSim?: (tab?: FluidWorkbenchTabId) => void;
}

const TheoryVsExperimentSvg: React.FC<{
  dataset: FluidVirtualLabDataset;
  isFa: boolean;
}> = ({ dataset, isFa }) => {
  const { rows } = dataset;
  const W = 460;
  const H = 225;
  const padL = 54;
  const padR = 22;
  const padT = 26;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xs = rows.map((r) => r.xValue);
  const ys = rows.flatMap((r) => [r.yMeasuredSynthetic, r.yTheoretical]);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMinRaw = Math.min(...ys);
  const yMaxRaw = Math.max(...ys);
  const yMin = Math.max(0, yMinRaw * 0.85);
  const yMax = yMaxRaw * 1.12 || 1;
  const xSpan = xMax - xMin || 1;
  const ySpan = yMax - yMin || 1;

  const mapX = (x: number) => padL + ((x - xMin) / xSpan) * plotW;
  const mapY = (y: number) => padT + plotH - ((y - yMin) / ySpan) * plotH;

  const theoryPath = rows
    .map((r, i) => `${i === 0 ? 'M' : 'L'} ${mapX(r.xValue).toFixed(1)} ${mapY(r.yTheoretical).toFixed(1)}`)
    .join(' ');

  const yTicks = [0, 0.33, 0.67, 1].map((f) => yMin + f * ySpan);
  const xTicks = [0, 0.5, 1].map((f) => xMin + f * xSpan);

  const fmt = (v: number) => {
    if (Math.abs(v) >= 100) return v.toFixed(0);
    if (Math.abs(v) >= 10) return v.toFixed(1);
    return v.toFixed(2);
  };

  return (
    <div className="rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F8FAFC] dark:bg-[#0D1A26] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#173B59] dark:text-[#7DB4DD] mb-2">
        <span>
          {isFa ? 'مقایسه منحنی نظری با نقاط داده آموزشی فرضی' : 'Theoretical Curve vs. Synthetic Sample Points'}
        </span>
        <div className="flex items-center gap-3 text-[10px] font-normal text-[#4A6170] dark:text-[#9CB0BF]">
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-0.5 bg-[#0284C7] inline-block" />
            {isFa ? 'نظریه (SI)' : 'Theory'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#DC2626] inline-block" />
            {isFa ? 'داده فرضی' : 'Synthetic'}
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto max-h-[240px] select-none"
        role="img"
        aria-label={isFa ? dataset.syntheticLabelFa : dataset.syntheticLabelEn}
      >
        {/* Horizontal Grid & Y Ticks */}
        {yTicks.map((val, idx) => {
          const py = mapY(val);
          return (
            <g key={idx}>
              <line
                x1={padL}
                y1={py}
                x2={W - padR}
                y2={py}
                stroke="currentColor"
                strokeOpacity={idx === 0 ? 0.35 : 0.12}
                strokeDasharray={idx === 0 ? undefined : '3 3'}
                className="text-slate-500 dark:text-slate-400"
              />
              <text
                x={padL - 7}
                y={py + 3}
                textAnchor="end"
                fontSize="9.5"
                className="fill-slate-500 dark:fill-slate-400"
                style={{ fontFamily: 'ui-monospace, SFMono-Regular, monospace' }}
              >
                {fmt(val)}
              </text>
            </g>
          );
        })}

        {/* X Axis & Ticks */}
        <line
          x1={padL}
          y1={padT}
          x2={padL}
          y2={padT + plotH}
          stroke="currentColor"
          strokeOpacity="0.4"
          className="text-slate-500 dark:text-slate-400"
        />
        {xTicks.map((val, idx) => {
          const px = mapX(val);
          return (
            <text
              key={idx}
              x={px}
              y={padT + plotH + 14}
              textAnchor="middle"
              fontSize="9.5"
              className="fill-slate-500 dark:fill-slate-400"
              style={{ fontFamily: 'ui-monospace, SFMono-Regular, monospace' }}
            >
              {fmt(val)}
            </text>
          );
        })}

        {/* Axis Titles */}
        <text
          x={padL + plotW / 2}
          y={H - 8}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          className="fill-[#173B59] dark:fill-slate-200"
        >
          <SvgSymText text={`${isFa ? dataset.xAxisLabelFa : dataset.xAxisLabelEn} (${dataset.xUnit})`} />
        </text>
        <text
          x={padL + 6}
          y={15}
          textAnchor="start"
          fontSize="10"
          fontWeight="700"
          className="fill-[#173B59] dark:fill-slate-200"
        >
          <SvgSymText text={`${isFa ? dataset.yAxisLabelFa : dataset.yAxisLabelEn} (${dataset.yUnit})`} />
        </text>

        {/* Theoretical Curve */}
        <path d={theoryPath} fill="none" stroke="#0284C7" strokeWidth="2.3" />

        {/* Synthetic Experimental Points */}
        {rows.map((r) => {
          const cx = mapX(r.xValue);
          const cy = mapY(r.yMeasuredSynthetic);
          return (
            <g key={r.run}>
              <circle cx={cx} cy={cy} r="4.3" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.4" />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const FluidVirtualLabDeck: React.FC<FluidVirtualLabDeckProps> = ({
  langMode,
  onLaunchLiveSim,
}) => {
  const isFa = langMode !== 'en';
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [selectedLabId, setSelectedLabId] = useState<string>(FLUID_VIRTUAL_LABS_15[0].id);

  const activeLab = useMemo(
    () => FLUID_VIRTUAL_LABS_15.find((l) => l.id === selectedLabId) || FLUID_VIRTUAL_LABS_15[0],
    [selectedLabId]
  );

  const dataset = FLUID_VIRTUAL_LAB_DATASETS[activeLab.id];

  const meanAbsErrorPct = useMemo(() => {
    if (!dataset || dataset.rows.length === 0) return 0;
    const sum = dataset.rows.reduce((acc, r) => {
      if (Math.abs(r.yTheoretical) < 1e-9) return acc;
      return acc + (Math.abs(r.yMeasuredSynthetic - r.yTheoretical) / Math.abs(r.yTheoretical)) * 100;
    }, 0);
    return sum / dataset.rows.length;
  }, [dataset]);

  return (
    <div className="space-y-4">
      {/* Official Safety & Synthetic Data Policy Notice */}
      <div className="rounded-xl border border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/25 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <span>{t(LAB_SAFETY_NOTICE.fa, LAB_SAFETY_NOTICE.en)}</span>
      </div>

      {/* Master-Detail 15-Lab Protocol & Synthetic Dataset Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Rail: 15 Virtual Labs */}
        <div className="lg:col-span-4 space-y-1.5 max-h-[680px] overflow-y-auto pe-1">
          {FLUID_VIRTUAL_LABS_15.map((lab) => {
            const active = lab.id === activeLab.id;
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => setSelectedLabId(lab.id)}
                aria-current={active ? 'true' : undefined}
                className={`w-full text-start rounded-xl border px-3.5 py-2.5 transition-colors space-y-1 ${
                  active
                    ? 'border-[#007AFF] bg-[#007AFF]/8 dark:bg-[#007AFF]/15'
                    : 'border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#0F1E2C] hover:border-[#007AFF]/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                  <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
                    LAB-{String(lab.number).padStart(2, '0')}
                  </span>
                  <span>
                    {t(`فصل ${lab.chapterNumbers.join('، ')}`, `Ch. ${lab.chapterNumbers.join(', ')}`)}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#173B59] dark:text-white leading-snug">
                  {t(lab.titleFa, lab.titleEn)}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel: Full Protocol + Synthetic Sample Table + Plot */}
        {dataset && (
          <article className="lg:col-span-8 rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-[#F4F6F8]/55 dark:bg-[#0B1722]/65 p-5 space-y-5">
            {/* Protocol Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b uni-divider">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A6170] dark:text-[#9CB0BF]">
                  <span dir="ltr" className="font-mono-tabular font-semibold text-[#007AFF]">
                    LAB-{String(activeLab.number).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t(`فصل ${activeLab.chapterNumbers.join('، ')}`, `Ch. ${activeLab.chapterNumbers.join(', ')}`)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-700 dark:text-amber-300">
                    {t('جدول نمونه: داده آموزشی فرضی', 'Table: Synthetic Sample Data')}
                  </span>
                </div>
                <h4 className="text-base md:text-lg font-bold text-[#173B59] dark:text-white">
                  {t(activeLab.titleFa, activeLab.titleEn)}
                </h4>
                <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {t(activeLab.objectiveFa, activeLab.objectiveEn)}
                </p>
              </div>

              {onLaunchLiveSim && activeLab.liveWorkbenchTab && (
                <button
                  type="button"
                  onClick={() => onLaunchLiveSim(activeLab.liveWorkbenchTab)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#007AFF] text-white text-xs font-semibold hover:bg-[#0066D6] transition-colors whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('اجرای شبیه‌ساز زنده مرتبط', 'Launch Linked Live Simulator')}</span>
                </button>
              )}
            </div>

            {/* Governing Theory Equation */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#173B59] dark:text-white">
                {t('مبانی نظری و رابطه حاکم (SI)', 'Governing Theory & SI Equation')}
              </div>
              <div
                dir="ltr"
                className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] px-4 py-3 overflow-x-auto"
              >
                <TextbookMath expr={dataset.theoryLatex} displayMode />
              </div>
              <p className="text-xs text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                {t(dataset.theorySummaryFa, dataset.theorySummaryEn)}
              </p>
            </div>

            {/* Apparatus, Variables & Procedure Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div className="font-bold text-[#173B59] dark:text-white">
                  {t('تجهیزات و متغیرهای آزمایش', 'Apparatus & Variables')}
                </div>
                <ul className="list-disc ps-4 space-y-1 text-[#4A6170] dark:text-[#B9C8D3]">
                  {(isFa ? dataset.apparatusFa : dataset.apparatusEn).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <div className="pt-1 space-y-1 text-[11px] text-[#4A6170] dark:text-[#9CB0BF]">
                  <div>
                    <strong className="text-[#173B59] dark:text-white">{t('متغیر مستقل:', 'Independent:')} </strong>
                    {activeLab.independentVarsFa}
                  </div>
                  <div>
                    <strong className="text-[#173B59] dark:text-white">{t('متغیر وابسته:', 'Dependent:')} </strong>
                    {activeLab.dependentVarsFa}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-[#173B59] dark:text-white">
                  {t('روش اجرا و ثبت داده', 'Procedure & Data Recording')}
                </div>
                <ol className="list-decimal ps-4 space-y-1.5 text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {(isFa ? dataset.procedureStepsFa : dataset.procedureStepsEn).map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Synthetic Sample Data Table + Theory vs Experiment SVG Plot */}
            <div className="space-y-3 pt-2 border-t uni-divider">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#173B59] dark:text-white">
                  <Table2 className="w-4 h-4 text-[#007AFF] shrink-0" />
                  <span>{t(dataset.syntheticLabelFa, dataset.syntheticLabelEn)}</span>
                </div>
                <span dir="ltr" className="text-[11px] font-mono-tabular text-[#4A6170] dark:text-[#9CB0BF]">
                  {t(`میانگین خطای نسبی فرضی: ${meanAbsErrorPct.toFixed(1)}%`, `Mean Synthetic Dev.: ${meanAbsErrorPct.toFixed(1)}%`)}
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#647783]/22 dark:border-[#243B4E] bg-white dark:bg-[#122333]">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#647783]/20 dark:border-[#243B4E] bg-[#F4F6F8] dark:bg-[#0D1A26] text-[#173B59] dark:text-slate-200">
                      <th className="py-2 px-3 text-start font-semibold">#</th>
                      <th className="py-2 px-3 text-start font-semibold">
                        {isFa ? dataset.xAxisLabelFa : dataset.xAxisLabelEn} ({dataset.xUnit})
                      </th>
                      <th className="py-2 px-3 text-start font-semibold">
                        {t('داده فرضی', 'Synthetic')} ({dataset.yUnit})
                      </th>
                      <th className="py-2 px-3 text-start font-semibold">
                        {t('مقدار نظری SI', 'Theory SI')} ({dataset.yUnit})
                      </th>
                      <th className="py-2 px-3 text-start font-semibold">{t('اختلاف نسبی', 'Rel. Diff.')}</th>
                      <th className="py-2 px-3 text-start font-semibold">{t('توضیح تحلیلی', 'Note')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#647783]/15 dark:divide-[#243B4E]">
                    {dataset.rows.map((row) => {
                      const errPct =
                        Math.abs(row.yTheoretical) > 1e-9
                          ? ((row.yMeasuredSynthetic - row.yTheoretical) / row.yTheoretical) * 100
                          : 0;
                      return (
                        <tr key={row.run} className="text-[#4A6170] dark:text-[#B9C8D3]">
                          <td dir="ltr" className="py-2 px-3 font-mono-tabular font-semibold text-[#173B59] dark:text-white">
                            {row.run}
                          </td>
                          <td dir="ltr" className="py-2 px-3 font-mono-tabular">
                            {row.xValue}
                          </td>
                          <td dir="ltr" className="py-2 px-3 font-mono-tabular font-semibold text-[#DC2626] dark:text-red-300">
                            {row.yMeasuredSynthetic}
                          </td>
                          <td dir="ltr" className="py-2 px-3 font-mono-tabular font-semibold text-[#0284C7] dark:text-sky-300">
                            {row.yTheoretical}
                          </td>
                          <td dir="ltr" className="py-2 px-3 font-mono-tabular">
                            {errPct >= 0 ? '+' : ''}
                            {errPct.toFixed(1)}%
                          </td>
                          <td className="py-2 px-3 text-[11px]">{row.noteFa || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <TheoryVsExperimentSvg dataset={dataset} isFa={isFa} />
            </div>

            {/* Sources of Error & Engineering Conclusion */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1">
                <div className="font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{t('منابع خطای آزمایشگاهی', 'Sources of Experimental Error')}</span>
                </div>
                <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {activeLab.errorSourcesFa}
                </p>
              </div>
              <div className="rounded-lg border border-[#647783]/20 dark:border-[#243B4E] bg-white dark:bg-[#122333] p-3 space-y-1">
                <div className="font-bold text-[#173B59] dark:text-white flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5 text-[#007AFF] shrink-0" />
                  <span>{t('نتیجه‌گیری تحلیل نمونه (داده فرضی)', 'Sample Analysis Conclusion (Synthetic)')}</span>
                </div>
                <p className="text-[#4A6170] dark:text-[#B9C8D3] leading-relaxed">
                  {t(dataset.sampleConclusionFa, dataset.sampleConclusionEn)}
                </p>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
};
