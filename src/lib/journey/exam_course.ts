import { examFoundationStages, type Pair, type Stage } from '../../data/journey';
import { ARSHAD_1264_EXAMS, type ArshadSubjectId } from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_QUESTION_MAP } from '../../data/arshad/arshad_1264_questions';
import { ARSHAD_DISPUTED_QUESTION_IDS } from './arshad_1264_engine';
import { examPracticeState, examTopics } from './exam_roadmap';
import { canonicalLessonId, missionTitle, type Item } from './missions';
import { bankQuestionId } from './mission_catalog';
import { missionItems, type Progress } from './progress';

// The guided sequence saves the two most recent papers for timed practice.
// The topic browser and archive always let students choose any year.
export const benchmarkPapers = [...ARSHAD_1264_EXAMS].sort((a, b) => b.year - a.year).slice(0, 2).reverse();
const heldYears = new Set<number>(benchmarkPapers.map(exam => exam.year));

type CourseStep = {
  kind: 'lesson' | 'practice';
  title: Pair;
  items: Item[];
  years?: number[];
};
type CourseBlock = { stage: Stage; steps: CourseStep[] };
const catalog = new Map<ArshadSubjectId, CourseBlock[]>();

// Some bank questions link to a mechanics chapter, a cross-faculty passage or
// a faculty alias. Attach those to a real prerequisite in the same exam subject.
const bridges: Record<string, string> = {
  f1_axial: 'axial', f1_bending: 'bending', f1_torsion: 'torsion',
  f1_vm: 'mech_vm', f1_deflection: 'mech_deflection', f1_failure: 'mech_failure',
  f1_buckling: 'mech_buckling', f1_hooke: 'mech_hooke', f1_mohr: 'mech_mohr',
  f1_stress_strain: 'mech_stress_strain',
  f4_tests: 'f4_materials', f3_settlement: 'soil_time', f3_seepage: 'soil_darcy',
  f3_lab_tests: 'soil_shear', f3_retaining_wall: 'soil_wall',
  eng_gen_b1_b2: 'eng_g_b2_01', eng_gen_c1_c2: 'eng_g_c2_01', eng_msc_1264: 'eng_g_c2_01',
  eng_esp_structural: 'eng_esp_str_01', eng_esp_math_tech: 'eng_esp_mth_01',
  eng_esp_geotech: 'eng_esp_geo_01', eng_esp_water_env: 'eng_esp_hyd_01',
};

function prerequisite(subject: ArshadSubjectId, lesson: string): string {
  if (subject === 'english' && !lesson.startsWith('eng_')) {
    if (lesson.startsWith('f4_')) return 'eng_esp_trn_01';
    if (lesson.startsWith('f3_')) return 'eng_esp_geo_01';
    if (lesson.startsWith('f8_')) return 'eng_esp_hyd_01';
    return 'eng_esp_str_01';
  }
  if (subject === 'design') {
    if (lesson === 'f3_compaction') return 'f4_earthwork';
    if (lesson === 'f1_bending') return 'f5_beam_design';
  }
  return bridges[lesson] ?? canonicalLessonId(lesson);
}

export function examCourse(subject: ArshadSubjectId): CourseBlock[] {
  const cached = catalog.get(subject);
  if (cached) return cached;
  const blocks: CourseBlock[] = examFoundationStages[subject].map(stage => ({
    stage,
    steps: stage.ids.map(id => ({ kind: 'lesson', title: missionTitle(id), items: missionItems(id) })),
  }));
  for (const { example, items } of examTopics(subject)) {
    const id = prerequisite(subject, example.lessonId);
    const block = blocks.find(b => b.stage.ids.includes(id));
    if (!block) throw new Error('Unmapped exam topic: ' + subject + '/' + example.lessonId);
    const practice = items.filter(item => {
      const q = bankQuestionId(item.id, item.slot)!;
      return !heldYears.has(ARSHAD_1264_QUESTION_MAP[q].year) && !ARSHAD_DISPUTED_QUESTION_IDS.has(q);
    }).sort((a, b) => a.id.localeCompare(b.id) || a.slot - b.slot);
    for (let i = 0; i < practice.length; i += 5) {
      const batch = practice.slice(i, i + 5);
      block.steps.push({
        kind: 'practice',
        title: [example.lessonTitleFa, example.lessonTitleEn],
        items: batch,
        years: [...new Set(batch.map(item => ARSHAD_1264_QUESTION_MAP[bankQuestionId(item.id, item.slot)!].year))],
      });
    }
  }
  catalog.set(subject, blocks);
  return blocks;
}

const itemKey = ({ id, slot }: Item) => id + '.' + slot;

export function examCourseProgress(subject: ArshadSubjectId, p: Progress, now: Date) {
  const course = examCourse(subject);
  const items = course.flatMap(block => block.steps.flatMap(step => step.items));
  const state = examPracticeState(items, p, now);
  const missed = new Set(state.mistakes.map(itemKey));
  const due = new Set(state.due.map(itemKey));
  const pending = new Set(state.pending.map(itemKey));
  let number = 0;
  const blocks = course.map(({ stage, steps }) => ({
    stage,
    steps: steps.map(step => {
      const mistakes = step.items.filter(item => missed.has(itemKey(item)));
      const review = step.items.filter(item => due.has(itemKey(item)));
      const unseen = step.items.filter(item => pending.has(itemKey(item)) && !p.placed.includes(item.id));
      const done = !mistakes.length && !unseen.length;
      const batch = mistakes.length ? mistakes : unseen.length ? unseen : review.length ? review : step.items;
      return { ...step, number: ++number, done, batch, repair: !!mistakes.length, due: !!review.length };
    }),
  }));
  const steps = blocks.flatMap(block => block.steps);
  const next = steps.find(s => s.repair) ?? steps.find(s => s.done && s.due) ?? steps.find(s => !s.done);
  const papers = benchmarkPapers.map(exam => {
    const slice = exam.subjects.find(s => s.subjectId === subject)!;
    const disputed = [...ARSHAD_DISPUTED_QUESTION_IDS].map(id => ARSHAD_1264_QUESTION_MAP[id])
      .filter(q => q?.year === exam.year);
    const scored = slice.to - slice.from + 1 - disputed.filter(q => q.subjectId === subject).length;
    const latest = (p.study?.history ?? []).filter(a =>
      a.year === exam.year && !a.id.startsWith('ce_') &&
      ((a.scopeSubjectId === 'all' && a.total === exam.totalQuestions - disputed.length) ||
        (a.scopeSubjectId === subject && a.total === scored))
    ).sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))[0];
    const score = latest?.subjectPercents[subject] ??
      (latest?.scopeSubjectId === subject ? latest.overallPercent : null);
    return { year: exam.year, score, keyStatus: exam.keyStatus };
  });
  return { subject, blocks, next, papers, total: steps.length, done: steps.filter(step => step.done).length };
}
