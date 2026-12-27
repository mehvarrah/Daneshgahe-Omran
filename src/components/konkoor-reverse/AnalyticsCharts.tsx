import {ARSHAD_1264_EXAMS} from '../../data/arshad/arshad_1264_exams';
import {useMemo, useState, useRef} from 'react';
import {ArrowLeft, Play} from 'lucide-react';
import {SUBJECTS, SUBJECT_MAP} from '../../data/konkoor_reverse/exam_meta';
import {TOPIC_PATTERNS} from '../../data/konkoor_reverse/patterns';
import {rankPatternsByROI} from '../../lib/konkoor_reverse/analytics';
import {truncateRichText} from '../../lib/konkoor_reverse/rich_text_parser';
import {toPersianDigits} from '../../lib/konkoor_reverse/scoring';
import {RichText} from './RichText';
import {SUBJECT_TEXT_CLASS} from './theme_tokens';
import type {SubjectId, TopicPattern} from '../../contracts/konkoor_reverse';

interface AnalyticsChartsProps {
  onOpenPatterns: () => void;
  onDrillTopic: (subject: SubjectId, subtopicId: string) => void;
}

const TREND_YEARS = [...ARSHAD_1264_EXAMS].reverse().map(({year, totalQuestions, durationMinutes}) => ({
  year, total: totalQuestions, minutes: durationMinutes, minPerQ: durationMinutes / totalQuestions,
}));

export function AnalyticsCharts({onOpenPatterns, onDrillTopic}: AnalyticsChartsProps) {
  const selectionPanel = useRef<HTMLSelectElement>(null);
  const [chartSubject, setChartSubject] = useState<SubjectId | 'all'>('all');
  const [selection, setSelectedPattern] = useState<TopicPattern>(
    TOPIC_PATTERNS.find((p) => p.id === 'design-pavement-marshall') ?? TOPIC_PATTERNS[0],
  );

  const filteredRanked = useMemo(() => {
    const base =
      chartSubject === 'all'
        ? TOPIC_PATTERNS
        : TOPIC_PATTERNS.filter((p) => p.subject === chartSubject);
    return rankPatternsByROI(base).slice(0, 10);
  }, [chartSubject]);

  const visible = chartSubject === 'all' ? TOPIC_PATTERNS : filteredRanked;
  const selectedPattern = visible.includes(selection) ? selection : filteredRanked[0];

  // Dual-line trend chart coordinates
  const trendW = 560;
  const trendH = 196;
  const padL = 48;
  const padR = 56;
  const padT = 22;
  const padB = 34;
  const innerW = trendW - padL - padR;
  const innerH = trendH - padT - padB;

  const getX = (idx: number) => padL + (idx / (TREND_YEARS.length - 1)) * innerW;
  const getYTotal = (val: number) => padT + ((140 - val) / 40) * innerH;
  const getYTime = (val: number) => padT + ((2.08 - val) / 0.30) * innerH;

  const totalPath = TREND_YEARS.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getYTotal(d.total).toFixed(1)}`,
  ).join(' ');

  const timePath = TREND_YEARS.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getYTime(d.minPerQ).toFixed(1)}`,
  ).join(' ');

  // Quadrant Scatter Plot coordinates
  const scW = 490;
  const scH = 260;
  const sPadL = 50;
  const sPadR = 22;
  const sPadT = 20;
  const sPadB = 38;
  const sInnerW = scW - sPadL - sPadR;
  const sInnerH = scH - sPadT - sPadB;
  const sx = (sec: number) => sPadL + ((sec - 35) / 85) * sInnerW;
  const sy = (roi: number) => sPadT + ((102 - roi) / 22) * sInnerH;

  return (
    <div className="space-y-6">
      {/* Main Two-Chart Visual Intelligence Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Frequency & ROI Horizontal Bar Chart */}
        <div className="xl:col-span-7 kr-glass rounded-2xl p-4 sm:p-5 flex flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#D5E3EE] dark:border-[#244766]">
            <div>
              <h3 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
                اولویت پیشنهادی مباحث
              </h3>
              <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
                امتیازهای آموزشی از ۱۰۰ هستند. هر ردیف، زمان تقریبی حل را هم نشان می‌دهد.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenPatterns}
              className="text-sm sm:text-xs font-semibold text-[#0066D6] dark:text-[#64B5FF] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 min-h-[44px]"
            >
              مشاهده همه
              <ArrowLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
          </div>

          {/* Underline Subject Tabs (single-row scrollable on mobile) */}
          <div
            className="kr-tab-rail items-center gap-1 border-b border-[#D5E3EE] dark:border-[#244766] mt-2"
            role="tablist"
            aria-label="فیلتر درس در نمودار"
          >
            <button
              type="button"
              role="tab"
              aria-selected={chartSubject === 'all'}
              onClick={() => setChartSubject('all')}
              className={`px-3 py-2 min-h-[44px] text-sm sm:text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                chartSubject === 'all'
                  ? 'border-[#0066D6] dark:border-[#64B5FF] text-[#102B42] dark:text-[#E6EDF3] font-semibold'
                  : 'border-transparent text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
              }`}
            >
              همه
            </button>
            {SUBJECTS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={chartSubject === s.id}
                onClick={() => setChartSubject(s.id)}
                className={`px-3 py-2 min-h-[44px] text-sm sm:text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  chartSubject === s.id
                    ? 'border-[#0066D6] dark:border-[#64B5FF] text-[#102B42] dark:text-[#E6EDF3] font-semibold'
                    : 'border-transparent text-[#516B7E] dark:text-[#9AC0DC] hover:text-[#102B42] dark:hover:text-[#E6EDF3]'
                }`}
              >
                {s.shortName}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#EEF4F7] dark:divide-[#1E3952] mt-1 flex-1">
            {filteredRanked.map((p) => {
              const subj = SUBJECT_MAP[p.subject];
              const isSelected = selectedPattern.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedPattern(p);
                    selectionPanel.current?.scrollIntoView({block:'center'});
                  }}
                  className={`w-full text-right px-2.5 py-3 sm:py-2 min-h-[52px] transition-colors ${
                    isSelected ? 'bg-[#E5F2FF] dark:bg-[#173B59]' : 'hover:bg-[#F8FAFC] dark:hover:bg-[#173B59]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-sm sm:text-xs mb-1.5">
                    <span className="font-medium text-[#102B42] dark:text-[#E6EDF3] inline-flex flex-wrap items-center gap-1.5 min-w-0">
                      <span className="text-[#516B7E] dark:text-[#9AC0DC] shrink-0">{subj.shortName}</span>
                      <span className="text-[#CBD5E1] dark:text-[#395570] shrink-0" aria-hidden="true">·</span>
                      <span>{p.subtopic}</span>
                    </span>
                    <span className="tabular-nums text-[#516B7E] dark:text-[#9AC0DC] shrink-0 inline-flex items-center gap-3">
                      <span>{toPersianDigits(p.avgSeconds)}ث</span>
                      <strong className={`w-10 text-left ${SUBJECT_TEXT_CLASS[p.subject]}`}>
                        {toPersianDigits(p.roiScore)}
                      </strong>
                    </span>
                  </div>
                  <div className="h-2.5 sm:h-2 w-full rounded-xs bg-[#F2F6FA] dark:bg-[#173B59] overflow-hidden">
                    <div
                      className="h-full rounded-xs"
                      style={{
                        width: `${p.roiScore}%`,
                        backgroundColor: subj.color,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ROI vs Speed Quadrant Scatter Chart (Pure SVG — Theme-Aware Light & Dark) */}
        <div className="xl:col-span-5 kr-glass rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="pb-3 border-b border-[#D5E3EE] dark:border-[#244766]">
            <h3 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
              سرعت حل در برابر اولویت تمرین
            </h3>
            <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
              ناحیهٔ آبی شامل مباحث تا ۷۰ ثانیه با امتیاز ۹۱ به بالاست.
            </p>
          </div>

          <div className="bg-[#F8FAFC] dark:bg-[#0D2235] rounded-xl p-2 border border-[#E6EFF4] dark:border-[#1E3952]">
            <svg
              viewBox={`0 0 ${scW} ${scH}`}
              direction="ltr"
              className="w-full h-auto"
              role="group"
              aria-label="نمودار پراکندگی سرعت حل و اولویت تمرین مباحث"
            >
              <rect
                x={sx(35)}
                y={sy(102)}
                width={sx(70) - sx(35)}
                height={sy(91) - sy(102)}
                className="fill-[#0066D6]/10 dark:fill-[#64B5FF]/15 stroke-[#0066D6]/40 dark:stroke-[#64B5FF]/50"
                strokeDasharray="4 3"
                rx="3"
              />
              <text
                x={(sx(35) + sx(70)) / 2}
                y={sy(100.3)}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                className="fill-[#0066D6] dark:fill-[#7CC4FF]"
              >
                اولویت بالا (سریع و پرسود)
              </text>

              {[85, 90, 95, 100].map((v) => (
                <g key={v}>
                  <line
                    x1={sPadL}
                    x2={scW - sPadR}
                    y1={sy(v)}
                    y2={sy(v)}
                    className="stroke-[#E2E8F0] dark:stroke-[#1E3952]"
                    strokeWidth="1"
                  />
                  <text
                    x={sPadL - 6}
                    y={sy(v) + 3.5}
                    textAnchor="end"
                    fontSize="9.5"
                    className="fill-[#516B7E] dark:fill-[#9AC0DC]"
                  >
                    {toPersianDigits(v)}
                  </text>
                </g>
              ))}
              {[40, 60, 80, 100, 120].map((s) => (
                <g key={s}>
                  <line
                    x1={sx(s)}
                    x2={sx(s)}
                    y1={sPadT}
                    y2={scH - sPadB}
                    className="stroke-[#EEF4F7] dark:stroke-[#183249]"
                    strokeWidth="1"
                  />
                  <text
                    x={sx(s)}
                    y={scH - sPadB + 15}
                    textAnchor="middle"
                    fontSize="9.5"
                    className="fill-[#516B7E] dark:fill-[#9AC0DC]"
                  >
                    {toPersianDigits(s)}ث
                  </text>
                </g>
              ))}

              <text
                x={(sPadL + scW - sPadR) / 2}
                y={scH - 6}
                textAnchor="middle"
                fontSize="10"
                className="fill-[#516B7E] dark:fill-[#9AC0DC]"
                fontWeight="500"
              >
                زمان تقریبی حل هر تست (چپ‌تر = سریع‌تر)
              </text>

              {visible.map((p) => {
                const subj = SUBJECT_MAP[p.subject];
                const isSel = selectedPattern.id === p.id;
                const cx = sx(Math.max(38, Math.min(115, p.avgSeconds)));
                const cy = sy(Math.max(82, Math.min(100.5, p.roiScore)));
                return (
                  <g
                    key={`dot-${p.id}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${p.subtopic} — اولویت ${p.roiScore} از ۱۰۰، زمان ${p.avgSeconds} ثانیه`}
                    className="cursor-pointer focus:outline-none"
                    onClick={() => setSelectedPattern(p)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedPattern(p);
                      }
                    }}
                  >
                    <circle cx={cx} cy={cy} r={12} fill="transparent" />
                    {isSel && (
                      <circle cx={cx} cy={cy} r={10} fill={subj.color} fillOpacity="0.24" />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isSel ? 6.5 : 4.8}
                      fill={subj.color}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <title>{`${p.subtopic} — اولویت ${p.roiScore} از ۱۰۰ · زمان ${p.avgSeconds}ث`}</title>
                  </g>
                );
              })}
            </svg>
          </div>

          <select ref={selectionPanel} className="kr-pick" aria-label="انتخاب مبحث نمودار" value={selectedPattern.id}
            onChange={event => setSelectedPattern(visible.find(p => p.id === event.target.value)!)}>
            {visible.map(p => <option value={p.id} key={p.id}>{p.subtopic}</option>)}
          </select>
          <div className="pt-3 border-t border-[#D5E3EE] dark:border-[#244766] space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-sm sm:text-xs">
              <span className="font-semibold text-[#102B42] dark:text-[#E6EDF3]">
                {selectedPattern.subtopic}{' '}
                <span className="font-normal text-[#516B7E] dark:text-[#9AC0DC]">
                  ({SUBJECT_MAP[selectedPattern.subject].shortName})
                </span>
              </span>
              <span className="tabular-nums text-[#516B7E] dark:text-[#9AC0DC]">
                {toPersianDigits(selectedPattern.avgSeconds)}ث / {toPersianDigits(selectedPattern.roiScore)} از ۱۰۰
              </span>
            </div>
            <p className="text-base sm:text-xs leading-7 sm:leading-6 text-[#516B7E] dark:text-[#9AC0DC]">
              <RichText text={truncateRichText(selectedPattern.simpleStory, 165)} />
            </p>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
              <span className="text-sm sm:text-xs leading-6 sm:leading-5 font-medium text-[#0066D6] dark:text-[#64B5FF]">
                <RichText text={selectedPattern.quickTrick} />
              </span>
              <button
                type="button"
                onClick={() => onDrillTopic(selectedPattern.subject, selectedPattern.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0066D6] dark:bg-[#1D67A0] px-4 min-h-[44px] text-sm sm:text-xs font-semibold text-white hover:bg-[#02458F] dark:hover:bg-[#02458F] transition-colors shrink-0 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 sm:w-3 sm:h-3 fill-current" />
                تست بزن
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Dual-Line 12-Year Evolution Chart */}
      <section className="kr-glass rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3 pb-3 border-b border-[#D5E3EE] dark:border-[#244766]">
          <div>
            <h3 className="text-base sm:text-sm font-bold text-[#102B42] dark:text-[#E6EDF3]">
              روند ۱۲ ساله تعداد سؤالات و زمان هر تست (۱۳۹۴ تا ۱۴۰۵)
            </h3>
            <p className="text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC] mt-1">
              تغییرات دفترچه در سال‌های ۱۴۰۲ و ۱۴۰۴ با خط‌چین مشخص شده است
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm sm:text-xs text-[#516B7E] dark:text-[#9AC0DC]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 h-0.5 bg-[#0066D6] dark:bg-[#64B5FF] inline-block" /> تعداد سؤال
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="w-3 h-0.5 bg-[#B45309] dark:bg-[#F59E0B] inline-block" /> دقیقه به ازای هر سؤال
            </span>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${trendW} ${trendH}`}
            direction="ltr"
            className="w-full min-w-[460px] max-h-[240px] h-auto mx-auto"
            role="img"
            aria-label="روند ۱۲ ساله تعداد سؤالات و زمان هر سؤال از ۱۳۹۴ تا ۱۴۰۵"
          >
            {[110, 120, 130, 140].map((v) => (
              <g key={v}>
                <line
                  x1={padL}
                  x2={trendW - padR}
                  y1={getYTotal(v)}
                  y2={getYTotal(v)}
                  className="stroke-[#EEF4F7] dark:stroke-[#1E3952]"
                  strokeWidth="1"
                />
                <text
                  x={padL - 7}
                  y={getYTotal(v) + 3.5}
                  textAnchor="end"
                  fontSize="9.5"
                  className="fill-[#0066D6] dark:fill-[#7CC4FF]"
                >
                  {toPersianDigits(v)}
                </text>
              </g>
            ))}

            {[1.85, 1.92, 2.0].map((t) => (
              <text
                key={t}
                x={trendW - padR + 10}
                y={getYTime(t) + 3.5}
                textAnchor="start"
                fontSize="9.5"
                fontWeight="600"
                className="fill-[#B45309] dark:fill-[#FCD34D]"
              >
                {toPersianDigits(t.toFixed(2))}′
              </text>
            ))}

            <line
              x1={getX(8)}
              x2={getX(8)}
              y1={padT}
              y2={trendH - padB}
              className="stroke-[#CBD5E1] dark:stroke-[#395570]"
              strokeDasharray="3 3"
            />
            <line
              x1={getX(10)}
              x2={getX(10)}
              y1={padT}
              y2={trendH - padB}
              className="stroke-[#0066D6]/45 dark:stroke-[#64B5FF]/55"
              strokeDasharray="3 3"
            />

            <path
              d={totalPath}
              fill="none"
              className="stroke-[#0066D6] dark:stroke-[#64B5FF]"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d={timePath}
              fill="none"
              className="stroke-[#B45309] dark:stroke-[#F59E0B]"
              strokeWidth="2"
              strokeDasharray="5 3"
              strokeLinejoin="round"
            />

            {TREND_YEARS.map((d, i) => (
              <g key={d.year}>
                <circle
                  cx={getX(i)}
                  cy={getYTotal(d.total)}
                  r={i >= 10 ? 4 : 2.8}
                  className="fill-[#0066D6] dark:fill-[#64B5FF]"
                />
                <circle
                  cx={getX(i)}
                  cy={getYTime(d.minPerQ)}
                  r={i >= 10 ? 3.5 : 2.4}
                  className="fill-[#B45309] dark:fill-[#F59E0B]"
                />
                <text
                  x={getX(i)}
                  y={trendH - 12}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight={i >= 10 ? '700' : '400'}
                  className={
                    i >= 10
                      ? 'fill-[#102B42] dark:fill-[#E6EDF3]'
                      : 'fill-[#516B7E] dark:fill-[#9AC0DC]'
                  }
                >
                  {toPersianDigits(String(d.year).slice(2))}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </section>
    </div>
  );
}
