import { ArrowLeft, ArrowRight, Activity } from 'lucide-react';
import { useId } from 'react';
import { formatChapterFolio, toPersianDigits } from '../../lib/chopra/chopra_chapter_cards';
import type { ChopraChapterRegistryItem } from '../../data/faculties/fac07/chopra_tracking_matrix';
import type { ChopraCourseProgressSummary } from '../../lib/learning/study_progress';

// Schematic first-mode displacement over an undeformed frame.
function FrameDrawing() {
  const pattern = useId();
  const levels = Array.from({ length: 9 }, (_, i) => ({
    x: 65 + 36 * Math.sin((i * Math.PI) / 17),
    y: 170 - 17 * i,
  }));
  const footprint = 'M0 0 42 -19 106 5 64 25Z';
  return (
    <svg viewBox="0 0 240 210" fill="none" aria-hidden="true" className="w-full h-full">
      <defs>
        <pattern id={pattern} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" stroke="#abdfff" opacity=".22" />
        </pattern>
      </defs>
      <rect width="240" height="210" opacity=".6" fill={`url(#${pattern})`} />
      <path
        d="m0 190 96-44 133 50M15 151l140 55 85-40M0 174l90 36m77 0 73-34"
        stroke="#81d1ff"
        opacity=".45"
      />
      <g stroke="#c3eaff" strokeDasharray="3 4" opacity=".55">
        <path d={footprint} transform="translate(65 34)" />
        <path d="M65 34v136m64 25V59m42-20v136M107 15v136" />
      </g>
      {levels.map(({ x, y }, i) => {
        const shift = i ? levels[i - 1].x - x : 0;
        return (
          <g key={i} transform={`translate(${x} ${y})`} strokeLinejoin="round">
            {i > 0 && (
              <g stroke="#a9e3ff">
                <path d={`M0 0l${shift} 17 64 25 ${-shift} -17Z`} fill="#0b538e" fillOpacity=".55" />
                <path d={`M64 25l${shift} 17 42 -20 ${-shift} -17Z`} fill="#369cfb" fillOpacity=".55" />
                <path d={`M32 12.5l${shift} 17M85 15l${shift} 17`} />
              </g>
            )}
            <path d={footprint} stroke="#bceaff" fill="#6ed4ff" fillOpacity={i === 8 ? 0.77 : 0.26} />
            <circle r="2" fill="#e2f6ff" />
          </g>
        );
      })}
      <polyline
        points={levels.map(({ x, y }) => `${x - 42},${y}`).join(' ')}
        stroke="#7eeaff"
        strokeWidth="2"
      />
      {levels.map(({ x, y }, i) => (
        <circle key={i} cx={x - 42} cy={y} r={i === 8 ? 4 : 2.2} fill="#93f3ff" />
      ))}
    </svg>
  );
}

interface CoverProps {
  fa: boolean;
  chapter: ChopraChapterRegistryItem;
  resuming: boolean;
  progress: ChopraCourseProgressSummary;
  onRead: () => void;
  onLab: () => void;
}

export function ChopraCover({ fa, chapter, resuming, progress, onRead, onLab }: CoverProps) {
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const n = (value: number) => (fa ? toPersianDigits(value) : value);
  const { completedTotal: done, totalCanonicalNodes: total, overallPercent } = progress;
  const number =
    typeof chapter.chapterNumber === 'number'
      ? n(chapter.chapterNumber)
      : formatChapterFolio(chapter.chapterNumber, fa);
  const target = typeof chapter.chapterNumber === 'number' ? (fa ? 'فصل ' : 'Ch. ') : fa ? 'ضمیمه ' : 'App. ';
  const action = resuming
    ? fa
      ? 'ادامهٔ '
      : 'Resume '
    : done === total
      ? fa
        ? 'مرور '
        : 'Review '
      : fa
        ? 'شروع '
        : 'Start ';
  return (
    <div
      className="relative isolate overflow-hidden rounded-[26px] text-white shadow-md bg-[#052441]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 30% 95%, #0766b9, transparent 80%), linear-gradient(110deg,#103e70,#071f39)',
      }}
    >
      <div className="absolute -z-10 top-0 end-0 h-full w-[46%] -translate-y-3 sm:translate-y-0 sm:w-[42%] sm:end-[2%] opacity-95 pointer-events-none">
        <FrameDrawing />
      </div>
      <div className="px-4 py-5 sm:px-7 sm:py-7 space-y-3 sm:space-y-4">
        <div className="max-w-[61%]">
          <div className="font-medium text-sm text-sky-200">
            {fa ? 'چوپرا · ویرایش چهارم' : 'Chopra · Fourth edition'}
          </div>
          <h2 className="text-[1.45rem]! sm:text-3xl! leading-snug! text-white! font-black mt-1">
            {fa ? 'دینامیک سازه‌ها' : 'Dynamics of Structures'}
          </h2>
          <div className="max-w-60 mt-3">
            <div className="text-sm text-sky-50">
              {fa ? `${n(done)} از ${n(total)} فصل و ضمیمه` : `${done} of ${total} units complete`}
            </div>
            <div className="rounded-full bg-white/25 overflow-hidden h-1 mt-1.5">
              <div className="h-full bg-cyan-200" style={{ width: overallPercent + '%' }} />
            </div>
          </div>
        </div>
        <div className="flex items-center flex-wrap gap-2 pt-1 text-sm font-bold">
          <button
            type="button"
            onClick={onRead}
            className="min-h-11 rounded-full bg-white text-[#004c9b] inline-flex items-center gap-2 px-4 cursor-pointer hover:bg-sky-50"
          >
            {action}
            {target}
            {number}
            <Arrow size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onLab}
            className="min-h-11 rounded-full bg-[#003875]/60 backdrop-blur-md ring-1 ring-inset ring-white/35 inline-flex items-center gap-2 px-3 cursor-pointer hover:bg-[#004187]"
          >
            <Activity size={17} aria-hidden="true" />
            {fa ? 'آزمایشگاه' : 'Lab'}
          </button>
        </div>
      </div>
    </div>
  );
}
