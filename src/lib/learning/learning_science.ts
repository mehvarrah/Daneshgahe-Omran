/**
 * Evidence-based learning design layer for Daneshgahe Omran.
 *
 * Principles implemented here (see docs in the final lessons report):
 * - Retrieval practice / testing effect: Brown, Roediger & McDaniel,
 *   "Make It Stick" (Harvard UP, 2014); Roediger & Karpicke (2006).
 * - Spaced / distributed practice: Cepeda et al. (2006) meta-analysis of
 *   317 experiments; Cepeda et al. (2008) optimal-gap study. Scheduling
 *   itself lives in the FSRS scheduler (src/lib/journey/scheduler.ts).
 * - Interleaving & desirable difficulties: Bjork & Bjork; Rohrer & Taylor.
 * - Cognitive load & worked examples with faded guidance: Sweller;
 *   Ambrose et al., "How Learning Works" (2010).
 * - Dual coding / multimedia: Paivio; Mayer, "Multimedia Learning".
 * - Feedback that moves learning forward: Hattie & Timperley (2007).
 * - Metacognition & self-regulated learning: Zimmerman; Ambrose et al.
 * - Autonomy-supportive motivation, no shaming streaks: Deci & Ryan,
 *   Self-Determination Theory.
 */

export interface LearningPrinciple {
  id: string;
  titleFa: string;
  titleEn: string;
  source: string;
  appliedFa: string;
  appliedEn: string;
}

export const LEARNING_PRINCIPLES: readonly LearningPrinciple[] = [
  {
    id: 'retrieval_practice',
    titleFa: 'بازیابی فعال از حافظه',
    titleEn: 'Retrieval practice',
    source: 'Brown, Roediger & McDaniel, Make It Stick (2014); Roediger & Karpicke (2006)',
    appliedFa: 'پایان هر درس با پرسش بازیابی بدون نگاه به متن و فلش‌کارت فعال بسته می‌شود.',
    appliedEn: 'Every lesson closes with closed-book retrieval questions and active-recall flashcards.',
  },
  {
    id: 'spaced_practice',
    titleFa: 'مرور فاصله‌دار',
    titleEn: 'Spaced practice',
    source: 'Cepeda et al. (2006) meta-analysis; Cepeda et al. (2008); Ebbinghaus forgetting curve',
    appliedFa: 'زمان‌بندی مرور با FSRS بر اساس پایداری حافظه هر کارت انجام می‌شود، نه مرور انباشته شب امتحان.',
    appliedEn: 'Reviews are scheduled by FSRS from each card\u2019s memory stability, not massed cramming.',
  },
  {
    id: 'interleaving',
    titleFa: 'درهم‌آمیختن تمرین‌ها',
    titleEn: 'Interleaving',
    source: 'Bjork & Bjork, desirable difficulties; Rohrer & Taylor (2007)',
    appliedFa: 'تمرین‌های مفهومی، عددی، ترکیبی و کوئیز به‌جای بلوک‌های جدا، درهم چیده می‌شوند تا دانشجو نوع مسئله را خودش تشخیص دهد.',
    appliedEn: 'Conceptual, numerical, combined and quiz items are interleaved instead of blocked, so learners must identify the problem type themselves.',
  },
  {
    id: 'cognitive_load',
    titleFa: 'مدیریت بار شناختی و تکه‌بندی',
    titleEn: 'Cognitive load & chunking',
    source: 'Sweller, Cognitive Load Theory; Ambrose et al., How Learning Works (2010)',
    appliedFa: 'هر درس در بخش‌های کوتاه ۱۶ قسمتی با یک ایده اصلی در هر بخش ارائه می‌شود و مثال حل‌شده قبل از تمرین مستقل می‌آید.',
    appliedEn: 'Lessons are chunked into short sections with one main idea each; a worked example precedes independent practice.',
  },
  {
    id: 'faded_guidance',
    titleFa: 'محو تدریجی راهنمایی',
    titleEn: 'Faded guidance',
    source: 'Sweller & Cooper worked-example effect; Ambrose et al. (2010)',
    appliedFa: 'مثال حل‌شده گام‌به‌گام، بعد تمرین با راهنمایی و در پایان مسئله مستقل؛ راهنمایی به‌تدریج کم می‌شود.',
    appliedEn: 'Step-by-step worked example, then guided practice, then independent problems; guidance fades gradually.',
  },
  {
    id: 'dual_coding',
    titleFa: 'کدگذاری دوگانه کلام و تصویر',
    titleEn: 'Dual coding',
    source: 'Paivio dual-coding theory; Mayer, Multimedia Learning',
    appliedFa: 'هر درس نمودار آموزشی و شرح آن را کنار متن و فرمول دارد تا دو مسیر حافظه فعال شود.',
    appliedEn: 'Each lesson pairs its diagram and caption with text and formulas, engaging two memory routes.',
  },
  {
    id: 'feedback',
    titleFa: 'بازخورد فوری تشریحی',
    titleEn: 'Immediate explanatory feedback',
    source: 'Hattie & Timperley (2007), The Power of Feedback',
    appliedFa: 'هر تمرین و کوئیز پاسخ تشریحی دارد و بازخورد روی فرایند حل است، نه قضاوت شخص دانشجو.',
    appliedEn: 'Every exercise and quiz carries an explained solution; feedback addresses the process, never the learner\u2019s worth.',
  },
  {
    id: 'metacognition',
    titleFa: 'فراشناخت و خودارزیابی',
    titleEn: 'Metacognition & self-assessment',
    source: 'Zimmerman, self-regulated learning; Ambrose et al. (2010)',
    appliedFa: 'پایان درس از دانشجو می‌خواهد بدون متن جمع‌بندی کند، مطمئن‌ترین و نامطمئن‌ترین بخش را مشخص کند و مرور بعدی را برنامه‌ریزی کند.',
    appliedEn: 'Lesson endings ask learners to summarise from memory, name their most/least certain part, and plan the next review.',
  },
  {
    id: 'motivation',
    titleFa: 'انگیزش سالم و پیشرفت بدون شرم',
    titleEn: 'Healthy motivation without shame',
    source: 'Deci & Ryan, Self-Determination Theory',
    appliedFa: 'پیشرفت و استریک به‌صورت مثبت و قابل مشاهده است؛ روز از دست‌رفته تنبیه یا پیام شرمنده‌کننده ندارد و بازگشت همیشه خوشامد است.',
    appliedEn: 'Progress and streaks are shown positively; a missed day brings no punishment or shaming message, and returning is always welcomed.',
  },
];

/**
 * Interleave items round-robin by category so practice mixes problem types
 * (desirable difficulty) instead of blocking them. Stable and lossless:
 * every input item appears exactly once, order within a category is kept.
 */
export function interleaveByCategory<T>(items: readonly T[], categoryOf: (item: T) => string): T[] {
  const buckets = new Map<string, T[]>();
  for (const item of items) {
    const key = categoryOf(item);
    const bucket = buckets.get(key);
    if (bucket) bucket.push(item);
    else buckets.set(key, [item]);
  }
  const queues = [...buckets.values()];
  const out: T[] = [];
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const queue of queues) {
      const next = queue.shift();
      if (next !== undefined) {
        out.push(next);
        progressed = true;
      }
    }
  }
  return out;
}

/** Closed-book retrieval prompts built from a lesson's own objectives. */
export function retrievalPrompts(objectives: readonly string[], fa: boolean): string[] {
  const lead = fa
    ? 'بدون نگاه به متن درس، با صدای بلند یا روی کاغذ پاسخ بده: '
    : 'Without looking at the lesson, answer aloud or on paper: ';
  return objectives.slice(0, 4).map((objective) => lead + objective);
}

/** Metacognitive closing prompts (self-regulated learning). */
export function metacognitionPrompts(fa: boolean): string[] {
  return fa
    ? [
        'مهم‌ترین ایده این درس را در یک جمله از حفظ بگو.',
        'کدام بخش را مطمئنی و کدام بخش هنوز لق است؟ همان بخش لق را برای مرور بعدی علامت بزن.',
        'این درس کجای کار واقعی مهندس عمران به کارت می‌آید؟ یک مثال از خودت بساز.',
      ]
    : [
        'State the most important idea of this lesson in one sentence, from memory.',
        'Which part are you sure of, and which is still shaky? Mark the shaky part for your next review.',
        'Where would this lesson matter in real civil engineering work? Invent your own example.',
      ];
}

/**
 * Growth-framed feedback copy. Never shames the learner; a wrong answer is
 * information about the next step (Hattie & Timperley; Deci & Ryan).
 */
export function feedbackMessage(correct: boolean, fa: boolean): string {
  if (fa) {
    return correct
      ? 'درست شد. حالا بدون نگاه به پاسخ، دلیلش را برای خودت توضیح بده تا در حافظه بماند.'
      : 'این پاسخ درست نیست و اشکالی هم ندارد؛ دقیقاً همین تلاش برای بازیابی، حافظه را قوی می‌کند. پاسخ تشریحی را بخوان و یک بار دیگر از حفظ حلش کن.';
  }
  return correct
    ? 'Correct. Now explain why, without looking, so it stays in memory.'
    : 'Not correct — and that is fine; the retrieval attempt itself strengthens memory. Read the explained solution, then solve it again from memory.';
}
