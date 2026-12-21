import { useState } from 'react';
import { openingResponse, presets, type OpeningChapter } from '../../lib/chopra/chopra_opening_experiments';
import { ResponsePlot } from './ResponsePlot';

const lessons = {
  1: {
    question: ['کدام قاب زودتر برمی‌گردد؟', 'Which frame returns sooner?'],
    setup: [
      'بام یک‌تنی را ۱۰ میلی‌متر می‌کشیم و از سکون رها می‌کنیم. میرایی صفر است. سختی قاب را چهار برابر کن و فاصلهٔ دو قله را ببین.',
      'Pull a one-tonne roof 10 mm sideways and release it from rest without damping. Compare the spacing between peaks at 40 and 160 kN/m.',
    ],
    input: ['سختی قاب', 'Frame stiffness'],
    output: ['دورهٔ طبیعی', 'Natural period'],
    unit: ' kN/m',
    hint: [
      'با چهار برابر شدن سختی، هر نوسان نصف زمان قبلی طول می‌کشد.',
      'Quadrupling stiffness halves the time for one cycle.',
    ],
  },
  2: {
    question: ['بعد از سه ثانیه بام کجاست؟', 'Where is the roof after three seconds?'],
    setup: [
      'بام را ۱۰ میلی‌متر کنار بکش و از سکون رها کن. دورهٔ طبیعی یک ثانیه است. با افزایش میرایی، چه اتفاقی برای ارتفاع قله‌ها می‌افتد؟',
      'Release the roof from rest at 10 mm. Its natural period is one second. Watch the peaks as you increase damping.',
    ],
    input: ['نسبت میرایی', 'Damping ratio'],
    output: ['جابه‌جایی در ثانیهٔ سوم', 'Displacement at 3 s'],
    unit: '%',
    hint: [
      'میرایی در هر رفت‌وبرگشت بخشی از انرژی حرکت را می‌گیرد. قله‌های بعدی کوتاه‌تر می‌شوند.',
      'Damping dissipates energy each cycle, lowering the next peak.',
    ],
  },
  3: {
    question: [
      'چرا قاب در تشدید بیشتر می‌لرزد؟',
      'What if the load keeps pace with the frame?',
    ],
    setup: [
      'دورهٔ قاب یک ثانیه و میرایی ۵٪ است. دامنهٔ نیرو در حالت استاتیکی ۱ میلی‌متر جابه‌جایی می‌دهد. فرکانس نیروی سینوسی را تغییر بده و پاسخ ماندگار را ببین.',
      'The frame has a one-second period and 5% damping. The force amplitude would cause 1 mm of static deflection. Change the sinusoidal forcing frequency and compare steady-state motion.',
    ],
    input: ['فرکانس نیرو', 'Forcing frequency'],
    output: ['دامنهٔ پاسخ ماندگار', 'Steady-state amplitude'],
    unit: ' Hz',
    hint: [
      'در ۱ هرتز، فرکانس نیرو و قاب برابرند. دامنهٔ حرکت به ۱۰ برابر تغییرمکان استاتیکی می‌رسد.',
      'At 1 Hz the frequencies match and the motion reaches ten times the static deflection.',
    ],
  },
  4: {
    question: ['با قطع بار، حرکت هم تمام می‌شود؟', 'Does motion stop when the load ends?'],
    setup: [
      'قاب ساکن است، میرایی ندارد و دوره‌اش یک ثانیه است. یک بار ثابت با تغییرمکان استاتیکی ۵ میلی‌متر ناگهان وارد و سپس قطع می‌شود. مدت بار را عوض کن.',
      'An undamped frame starts at rest with a one-second period. Apply a rectangular pulse with a static deflection of 5 mm. Change its duration.',
    ],
    input: ['مدت پالس', 'Pulse duration'],
    output: ['دامنه پس از قطع بار', 'Free amplitude'],
    unit: ' s',
    hint: [
      'در پالس یک‌ثانیه‌ای، بام درست هنگام قطع بار با سرعت صفر به مبدأ برمی‌گردد. دیگر نوسانی نمی‌ماند.',
      'For a one-second pulse the roof returns to zero displacement and speed just as the load ends, leaving no vibration.',
    ],
  },
};

export function ChapterExperiment({ chapter, fa }: { chapter: OpeningChapter; fa: boolean }) {
  const [choice, setChoice] = useState<0 | 1 | 2>(chapter === 1 ? 0 : 1);
  const { points, metric } = openingResponse(chapter, choice);
  const lesson = lessons[chapter];
  const lang = fa ? 0 : 1;
  return (
    <section
      className="lg-card rounded-[26px] p-3 sm:p-5 space-y-3 text-[#12324f] dark:text-sky-50"
      data-testid="chapter-experiment"
    >
      <div className="px-1 pt-1 space-y-1">
        <h2 className="font-black text-xl sm:text-2xl">{lesson.question[lang]}</h2>
        <p className="text-base leading-8 max-w-[65ch]">{lesson.setup[lang]}</p>
      </div>
      <div className="grid gap-3 xl:grid-cols-[1.25fr_1fr] items-center">
        <ResponsePlot
          fa={fa}
          points={points}
          metric={lesson.output[lang]}
          value={metric.toFixed(2) + (chapter === 1 ? ' s' : ' mm')}
        />
        <div className="space-y-2">
          <div className="font-bold px-1 text-base">{lesson.input[lang]}</div>
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#005bb0]/7 dark:bg-white/10"
            role="group"
            aria-label={lesson.input[lang]}
          >
            {([0, 1, 2] as const).map((i) => (
              <button
                type="button"
                key={i}
                dir="ltr"
                onClick={() => setChoice(i)}
                aria-pressed={i === choice}
                className="min-h-11 cursor-pointer rounded-xl font-semibold text-sm tabular-nums hover:bg-[#007aff]/10 aria-pressed:bg-[#0062cb] aria-pressed:text-white"
              >
                {presets[chapter][i]}
                {lesson.unit}
              </button>
            ))}
          </div>
          <p className="border-s-[3px] border-sky-400 ps-3">{lesson.hint[lang]}</p>
        </div>
      </div>
    </section>
  );
}
