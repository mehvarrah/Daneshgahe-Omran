import { ARSHAD_1264_MISSION_MAP, ARSHAD_1264_QUESTION_MAP, ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import { findSimilarQuestions } from './custom_exam';
import type { Item, Mission, Question } from './missions';

export function bankItem(questionId: string): Item | undefined {
  const id = ARSHAD_1264_QUESTION_MAP[questionId]?.missionId;
  const slot = ARSHAD_1264_MISSION_MAP[id]?.questionIds.indexOf(questionId);
  return slot >= 0 ? { id, slot } : undefined;
}

// Prefer a fresh problem from the same lesson. Never use a subject-wide fallback.
export function similarItem(item: Item, q: Question, seen: Item[]): Item | undefined {
  const fresh = (candidate: Item) => !seen.some(it => it.id === candidate.id && it.slot === candidate.slot);
  if (!q.questionId) {
    const other = { id: item.id, slot: 1 - item.slot };
    return fresh(other) ? other : undefined;
  }
  const source = ARSHAD_1264_QUESTION_MAP[q.questionId];
  if (!source) return;
  const choices = ARSHAD_1264_QUESTIONS.filter(c =>
    c.id !== source.id && c.promptFa !== source.promptFa && c.subjectId === source.subjectId && c.lessonId === source.lessonId &&
    c.facultyId === source.facultyId && (!source.english || !!c.passageCrop === !!source.passageCrop)
  );
  for (const candidate of findSimilarQuestions(source, choices, choices.length)) {
    const other = bankItem(candidate.id);
    if (other && fresh(other)) return other;
  }
}

const relations: Record<string, string> = {
  volume: 'V = n L b h', moment: 'M = F d_{\\perp}', stress: '\\sigma = F/A',
  strain: '\\varepsilon = \\Delta L / L_0', axial: '\\Delta L = \\sigma L / E',
  torsion: '\\tau(r) = \\tau_{\\max} r/R', bending: '\\sigma_{\\max} = |M|/S',
  reaction: 'R_B = P a/L, \\quad R_A = P - R_B', pressure: "\\sigma' = \\sigma - u", flow: 'Q = A v',
};

export function practiceFormula(id: string, q: Question, solved = false) {
  if (q.questionId === 'q_1405_58') return '\\sigma_a = q K_a - 2c\\sqrt{K_a}';
  const formulas = (text: string) => [...text.matchAll(/\$([^$]+)\$/g)].map(m => m[1].trim());
  const candidates = [...formulas(q.prompt), ...(solved ? formulas(q.solution) : [])];
  return relations[id] ?? candidates.find(f => /[=<>]|\\(frac|sum|int)/.test(f)) ?? candidates[0];
}

export function coaching(item: Item, mission: Mission, q: Question, fa: boolean): string[] {
  const i = fa ? 0 : 1;
  if (item.id === 'volume') return [
    ['ابتدا مساحت کف یک پی را از طول و عرض به دست بیاور.', 'Find the footprint of one footing using its length and width.'][i],
    item.slot === 0 ? ['نیم متر را به‌صورت اعشاری بنویس و در مساحت ضرب کن.', 'Write half a metre as a decimal and multiply by the area.'][i]
      : ['ضخامت را بر ۱۰۰ تقسیم کن تا از سانتی‌متر به متر برسی.', 'Divide the thickness in centimetres by 100 to get metres.'][i],
    ['در $V = n L b h$ تعداد پی‌ها را جای $n$ بگذار. واحد حجم متر مکعب است.', 'In $V = n L b h$, n counts footings. Volume is in cubic metres.'][i],
  ];
  if (q.questionId === 'q_1405_58') return [
    ['در تاج دیوار عمق صفر است. کدام بخش تنش قائم از وزن خاک می‌آید؟', 'At the wall crest the depth is zero. What does soil self-weight contribute?'][i],
    ['ضریب فعال رانکین را از $K_a=\\tan^2(45^\\circ-\\phi/2)$ حساب کن.', 'Calculate the Rankine coefficient $K_a=\\tan^2(45^\\circ-\\phi/2)$.'][i],
    ['اثر چسبندگی را کم کن و در $\\sigma_a=qK_a-2c\\sqrt{K_a}$ مجهول را جدا کن.', 'Subtract the cohesion term and isolate q in $\\sigma_a=qK_a-2c\\sqrt{K_a}$.'][i],
  ];
  if (relations[item.id]) return [
    ['مجهول را مشخص کن و واحد داده‌ها را با هم سازگار کن.', 'Identify the unknown and choose consistent units.'][i],
    mission.notes[0], '$' + relations[item.id] + '$',
  ];
  if (q.english) return [
    ['جمله را یک بار بدون گزینه‌ها بخوان و مفهوم مورد انتظار را حدس بزن.', 'Read without the options and predict the intended meaning.'][i],
    ['نقش دستوری واژه‌ها و ارتباط جمله با متن اطراف را بررسی کن.', 'Check parts of speech and how the sentence fits its context.'][i],
    ['گزینه‌های باقی‌مانده را با همایندها و شواهد متن بسنج.', 'Compare the remaining options against collocations and textual evidence.'][i],
  ];
  return [
    ['دقیقاً چه چیزی خواسته شده؟ به قیدها و کلمات منفی دقت کن.', 'Identify the target and check qualifiers and negatives.'][i],
    q.lessonLabel ?? mission.hint ?? mission.notes[0],
    practiceFormula(item.id, q) ? ['رابطهٔ داده‌شده را بازنویسی کن و سازگاری ابعاد را بسنج.', 'Rearrange the given relation and check dimensions.'][i]
      : ['برای هر گزینه یک دلیل رد یا پذیرش از صورت سؤال پیدا کن.', 'Look for one piece of evidence for or against each option.'][i],
  ];
}

// Keep multi-line TeX together and never split expressions at equality signs.
export function solutionSteps(q: Question) {
  const steps: string[] = [];
  let buffer = '';
  for (const line of q.solution.split(q.options ? /\n+/ : /\s+→\s+/)) {
    buffer += (buffer ? '\n' : '') + line;
    if (buffer.trim() && (buffer.match(/\$/g)?.length ?? 0) % 2 === 0) {
      steps.push(buffer.trim());
      buffer = '';
    }
  }
  if (buffer.trim()) steps.push(buffer);
  return steps;
}
