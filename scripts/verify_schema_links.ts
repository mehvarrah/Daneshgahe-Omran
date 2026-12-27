/**
 * Schema, Unique-ID, Translation Completeness, KaTeX Math Safety & Local-Asset Integrity Verifier.
 * Run with: npx tsx scripts/verify_schema_links.ts
 */

import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';

import mecmoviesData from '../src/data/mecmovies.json';
import { FA_CHAPTERS, FA_MOVIES } from '../src/data/translations_fa';
import { SOLVED_PROBLEMS_BANK } from '../src/data/solved_problems_bank';
import { GRADED_EXAM_BANK } from '../src/data/exams_bank';
import {
  BEAM_DEFLECTION_CASES,
  CENTROID_SHAPES,
  FUNDAMENTAL_EQUATIONS_SUMMARY,
  INERTIA_SHAPES,
  MATERIAL_PROPERTIES_TABLE,
  STEEL_SHAPES_TABLE,
} from '../src/data/chapters/appendices_data';
import { FRAME_2D_PRESETS, SECTION_PROFILES } from '../src/lib/structural/frame2d_engine';
import { BEAM_48_CATALOG } from '../src/lib/mechanics/beam48_engine';
import { ADVANCED_TOPICS } from '../src/components/views/AdvancedTopicsView';
import { ADVANCED_TOPICS_GUIDES } from '../src/data/chapters/advanced_topics_data';
import { FAC02_STRUCTURAL_LESSONS } from '../src/data/faculties/fac02/fac02_structural_lessons';
import { FAC03_GEOTECH_LESSONS } from '../src/data/faculties/fac03/fac03_geotech_lessons';
import { FAC04_HIGHWAY_LESSONS } from '../src/data/faculties/fac04/fac04_highway_lessons';
import {
  FAC02_BIBLIOGRAPHY,
  FAC02_CURRICULUM_MODULES,
  FAC02_VIRTUAL_LABS_PLAN,
} from '../src/data/faculties/fac02/fac02_core_curriculum';
import { FAC03_BIBLIOGRAPHY } from '../src/data/faculties/fac03/fac03_core_curriculum';
import { FAC04_BIBLIOGRAPHY } from '../src/data/faculties/fac04/fac04_core_curriculum';
import { FAC10_CONSTRUCTION_LESSONS } from '../src/data/faculties/fac10/fac10_construction_lessons';
import {
  FAC10_CAREER_ROLES,
  FAC10_COMPETENCIES,
  FAC10_LAST_SCIENTIFIC_REVIEW,
  FAC10_MODULES,
  FAC10_TRACKS,
  FAC10_VERIFIED_SOURCES,
  FAC10_WORKSHOPS,
} from '../src/data/faculties/fac10/fac10_core_curriculum';
import { FAC10_RECALL_CARDS, FAC10_SKILL_NODES } from '../src/data/faculties/fac10/fac10_skills_data';
import { FAC10_PORTFOLIO_CAPSTONES } from '../src/data/faculties/fac10/fac10_portfolio_projects';
import { FAC05_CONCRETE_LESSONS } from '../src/data/faculties/fac05/fac05_concrete_lessons';
import {
  FAC05_BIBLIOGRAPHY,
  FAC05_CORE_ORIENTATION,
  FAC05_CURRICULUM_MODULES,
  FAC05_CURRICULUM_PARTS,
  FAC05_GLOSSARY,
  FAC05_PRACTICAL_PROJECTS_PLAN,
  FAC05_PREREQ_REFRESHERS,
  FAC05_QUALITY_RUBRIC_SPEC,
  FAC05_SOFTWARE_ECOSYSTEM,
  FAC05_STANDARDS_FAMILIES,
  FAC05_TRACK_BRIDGES,
  FAC05_TRACKS,
  FAC05_VIRTUAL_LABS_PLAN,
} from '../src/data/faculties/fac05/fac05_core_curriculum';
import { FAC06_STEEL_LESSONS } from '../src/data/faculties/fac06/fac06_steel_lessons';
import {
  FAC06_BIBLIOGRAPHY,
  FAC06_CURRICULUM_MODULES,
  FAC06_VIRTUAL_LABS_PLAN,
} from '../src/data/faculties/fac06/fac06_core_curriculum';
import { FAC08_WATER_LESSONS } from '../src/data/faculties/fac08/fac08_water_lessons';
import {
  FLUID_CHAPTERS_14,
  FLUID_DOWNSTREAM_BOUNDARIES,
  FLUID_SIMULATIONS_12,
  FLUID_TEXTBOOK_REFERENCES,
  FLUID_UNIVERSITY_SYLLABI,
  FLUID_VIRTUAL_LABS_15,
} from '../src/data/fluids_course/curriculum_map';
import { FLUIDS_CH01_04_LESSONS } from '../src/data/fluids_course/chapters_01_04_lessons';
import { FLUID_VIRTUAL_LAB_DATASETS } from '../src/data/fluids_course/virtual_labs_data';
import {
  FLUID_COMPETENCY_OUTCOMES_9,
  FLUID_OFFICIAL_STANDARDS_AND_GUIDES,
  FLUID_PROBLEM_BANK,
  FLUID_SELF_ASSESSMENT_EXAMS,
  FLUID_SOFTWARE_EXERCISES,
} from '../src/data/fluids_course/assessment_and_resources';
import {
  FAC08_BIBLIOGRAPHY,
  FAC08_CAPSTONE_CASES,
  FAC08_CORE_ORIENTATION,
  FAC08_CROSS_FACULTY_BRIDGES,
  FAC08_CURRICULUM_MODULES,
  FAC08_GLOSSARY,
  FAC08_GROUPS,
  FAC08_IRAN_STANDARDS_AUDIT,
  FAC08_LAST_SCIENTIFIC_REVIEW,
  FAC08_PRACTICAL_LAB_PROTOCOLS,
  FAC08_PREREQ_REFRESHERS,
  FAC08_SOFTWARE_ECOSYSTEM,
  FAC08_TRACKS,
  FAC08_VIRTUAL_LABS_PLAN,
} from '../src/data/faculties/fac08/fac08_core_curriculum';
import { UNIVERSITY_FACULTIES } from '../src/data/university_faculties';
import { MECHANICS_CHAPTER_VISUALS } from '../src/data/mechanics_chapter_visuals';
import {
  buildFacultyCurriculum,
  computeConcreteDualTrackProgress,
} from '../src/lib/learning/study_progress';
import { resolveLessonChunkKey } from '../src/lib/faculty/faculty_lessons_loader';
import { FAC13_BIBLIOGRAPHY } from '../src/data/faculties/fac13/fac13_bibliography';
import {
  FAC13_PLACEMENT_QUESTIONS,
  FAC13_SKILL_TREE,
} from '../src/data/faculties/fac13/fac13_placement_and_skills';
import {
  FAC13_GENERAL_LESSONS,
  FAC13_LESSON_KEY_WORDS,
} from '../src/data/faculties/fac13/fac13_general_lessons';
import {
  FAC13_CIVIL_GLOSSARY,
  FAC13_GLOSSARY_MAP,
} from '../src/data/faculties/fac13/fac13_civil_glossary';
import { FAC13_ESP_LESSONS } from '../src/data/faculties/fac13/fac13_esp_lessons';
import {
  FAC13_MSC1264_EXAMS,
  MSC1264_STRATEGY_MODULES,
} from '../src/data/faculties/fac13/fac13_msc1264_data';
import {
  COACH_AWL_LEXICON,
  COACH_GRAMMAR_TOPICS,
  COACH_SAMPLE_DRAFTS,
  COACH_SAMPLE_PASSAGES,
  COACH_SPEAKING_SCENARIOS,
} from '../src/data/faculties/fac13/fac13_coach_data';
import { CEFR_ORDER } from '../src/data/faculties/fac13/fac13_english_types';

let passed = 0;
let failed = 0;

function check(label: string, cond: boolean, detail = '') {
  if (cond) {
    passed++;
  } else {
    failed++;
    console.error(`❌ SCHEMA/LINK FAIL: ${label}${detail ? ' — ' + detail : ''}`);
  }
}

function assertUniqueIds(group: string, ids: string[]) {
  const seen = new Set<string>();
  const dups: string[] = [];
  for (const id of ids) {
    if (!id || typeof id !== 'string') {
      failed++;
      console.error(`❌ SCHEMA/LINK FAIL: ${group} contains empty/non-string ID`);
      continue;
    }
    if (seen.has(id)) dups.push(id);
    seen.add(id);
  }
  check(`${group} unique IDs (${ids.length} items)`, dups.length === 0, dups.join(', '));
}

function checkKatexStrict(label: string, latex: string) {
  try {
    const out = katex.renderToString(latex, {
      throwOnError: true,
      strict: false,
      trust: false,
      maxSize: 500,
      maxExpand: 200,
    });
    check(label, typeof out === 'string' && out.includes('katex'));
  } catch (err) {
    check(label, false, err instanceof Error ? err.message : String(err));
  }
}

console.log('=== 1. Verifying Catalog & Bank Unique IDs & Non-Empty Bilingual Fields ===');
const chapters = (mecmoviesData as {
  chapters: { id: string; num: number | null; title: string; movies: { file: string; title: string; thumb: string; comment: string }[] }[];
  assignments: { file: string; title: string; tooltip: string }[];
}).chapters;
const assignments = (mecmoviesData as {
  assignments: { file: string; title: string; tooltip: string }[];
}).assignments;

assertUniqueIds('mecmovies.chapters', chapters.map((c) => c.id));

const moduleKeys: string[] = [];
for (const ch of chapters) {
  const faCh = FA_CHAPTERS[ch.id];
  check(`FA_CHAPTERS[${ch.id}] populated`, Boolean(faCh && faCh.trim().length > 0));
  ch.movies.forEach((m, idx) => {
    const isDup = ch.id === 'ch12' && idx === 13;
    const key = isDup ? 'ch12/m12_14_dup' : `${ch.id}/${m.file}`;
    moduleKeys.push(key);
    check(`Movie ${key} has non-empty English title & comment`, Boolean(m.title?.trim() && m.comment?.trim()));
    if (!isDup) {
      const faM = FA_MOVIES[`${ch.id}/${m.file}`];
      check(`FA_MOVIES[${key}] has non-empty title & comment`, Boolean(faM?.title?.trim() && faM?.comment?.trim()));
    }
  });
}
assertUniqueIds('mecmovies.movies (164 unique module keys)', moduleKeys);

assertUniqueIds('SOLVED_PROBLEMS_BANK', SOLVED_PROBLEMS_BANK.map((p) => p.id));
for (const sp of SOLVED_PROBLEMS_BANK) {
  check(
    `SolvedProblem ${sp.id} bilingual titles & statements non-empty`,
    Boolean(sp.titleFa?.trim() && sp.titleEn?.trim() && sp.statementFa?.trim() && sp.statementEn?.trim())
  );
}

assertUniqueIds('GRADED_EXAM_BANK', GRADED_EXAM_BANK.map((q) => q.id));
for (const q of GRADED_EXAM_BANK) {
  check(
    `ExamQuestion ${q.id} bilingual prompt & explain non-empty`,
    Boolean(q.qFa?.trim() && q.qEn?.trim() && q.explainFa?.trim() && q.explainEn?.trim())
  );
  if (q.formulaTex) checkKatexStrict(`KaTeX ExamQuestion ${q.id}`, q.formulaTex);
}

assertUniqueIds('FRAME_2D_PRESETS', FRAME_2D_PRESETS.map((f) => f.id));
assertUniqueIds('SECTION_PROFILES', SECTION_PROFILES.map((s) => s.id));
assertUniqueIds('BEAM_48_CATALOG', BEAM_48_CATALOG.map((b) => b.code));
assertUniqueIds('ADVANCED_TOPICS', ADVANCED_TOPICS.map((t) => t.id));
for (const t of ADVANCED_TOPICS) {
  check(
    `AdvancedTopic ${t.id} has matching guide in ADVANCED_TOPICS_GUIDES`,
    Boolean(ADVANCED_TOPICS_GUIDES[t.id] && ADVANCED_TOPICS_GUIDES[t.id].lessonSections.length >= 1)
  );
  t.equations.forEach((eq, i) => checkKatexStrict(`KaTeX AdvancedTopic ${t.id}[${i}]`, eq));
}

assertUniqueIds('CENTROID_SHAPES', CENTROID_SHAPES.map((s) => s.id));
assertUniqueIds('INERTIA_SHAPES', INERTIA_SHAPES.map((s) => s.id));
assertUniqueIds('BEAM_DEFLECTION_CASES', BEAM_DEFLECTION_CASES.map((b) => b.id));
check('STEEL_SHAPES_TABLE non-empty', STEEL_SHAPES_TABLE.length >= 8);
check('MATERIAL_PROPERTIES_TABLE non-empty', MATERIAL_PROPERTIES_TABLE.length >= 10);
for (const grp of FUNDAMENTAL_EQUATIONS_SUMMARY) {
  grp.equations.forEach((eqItem, idx) => checkKatexStrict(`KaTeX Appendix E ${grp.titleEn}[${idx}]`, eqItem.latex));
}

console.log('=== 2. Verifying Public Legacy Assignment Files & Zero Broken Local Refs ===');
const publicDir = path.resolve(process.cwd(), 'public');
const assignDir = path.join(publicDir, 'assignments');
const expectedAssignPages = ['index.html', ...assignments.map((a) => a.file)];
const uniqueAssignPages = Array.from(new Set(expectedAssignPages));

for (const fileName of uniqueAssignPages) {
  const fullPath = path.join(assignDir, fileName);
  const exists = fs.existsSync(fullPath);
  check(`public/assignments/${fileName} exists on disk`, exists);
  if (!exists) continue;
  const html = fs.readFileSync(fullPath, 'utf-8');
  const hasBootstrap = /\.\.\/css\/bootstrap|\.\.\/js\/mathjax/i.test(html);
  check(`public/assignments/${fileName} free of dead ../css/bootstrap or ../js/mathjax`, !hasBootstrap);
  const hasAppRedirect = /\/#(?:assignments|solved|home|chapters)/i.test(html);
  check(`public/assignments/${fileName} redirects to valid SPA hash`, hasAppRedirect);

  // Check any local href/src (excluding external http/https and #spa-hash) resolves on disk or SPA root
  const attrRegex = /(?:href|src)=["']([^"']+)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(html)) !== null) {
    const ref = match[1].trim();
    if (!ref || ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('/#') || ref.startsWith('#')) {
      continue;
    }
    const cleanRef = ref.split('?')[0].split('#')[0];
    const resolved = cleanRef.startsWith('/')
      ? path.join(publicDir, cleanRef.slice(1))
      : path.resolve(assignDir, cleanRef);
    check(`Local asset ref "${ref}" in assignments/${fileName} resolves on disk`, fs.existsSync(resolved), resolved);
  }
}

console.log('=== 3. Verifying index.html & manifest/meta Integrity ===');
const indexHtmlPath = path.resolve(process.cwd(), 'index.html');
check('Root index.html exists', fs.existsSync(indexHtmlPath));
if (fs.existsSync(indexHtmlPath)) {
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
  check(
    'index.html has University title, description & custom favicon',
    (indexHtml.includes('دانشگاه عمران') || indexHtml.includes('MecMovies')) &&
      indexHtml.includes('name="description"') &&
      indexHtml.includes('/favicon.ico')
  );
  check('index.html has og:title & og:description', indexHtml.includes('og:title') && indexHtml.includes('og:description'));
}

console.log('=== 4. Verifying Faculty 3 Visual Figure Assets Exist on Disk ===');
for (const [lessonKey, lesson] of Object.entries(FAC03_GEOTECH_LESSONS)) {
  if (!lesson.visualFigures || lesson.visualFigures.length === 0) continue;
  for (const fig of lesson.visualFigures) {
    const cleanRef = fig.src.split('?')[0].split('#')[0];
    const resolved = cleanRef.startsWith('/')
      ? path.join(publicDir, cleanRef.slice(1))
      : path.resolve(publicDir, cleanRef);
    check(`Lesson ${lessonKey} visualFigure "${fig.src}" exists in public/`, fs.existsSync(resolved), resolved);
  }
}

console.log('=== 4B. Verifying Faculty 2 Visual Figures & KaTeX Integrity ===');
for (const [lessonKey, lesson] of Object.entries(FAC02_STRUCTURAL_LESSONS)) {
  lesson.formulas.forEach((f, idx) => checkKatexStrict(`KaTeX ${lessonKey}.formulas[${idx}]`, f.latex));
  if (!lesson.visualFigures || lesson.visualFigures.length === 0) continue;
  for (const fig of lesson.visualFigures) {
    const cleanRef = fig.src.split('?')[0].split('#')[0];
    const resolved = cleanRef.startsWith('/')
      ? path.join(publicDir, cleanRef.slice(1))
      : path.resolve(publicDir, cleanRef);
    check(`Lesson ${lessonKey} visualFigure "${fig.src}" exists in public/`, fs.existsSync(resolved), resolved);
  }
}

console.log('=== 5. Verifying Strength of Materials (ch01..ch16) Visual Pack & Local Image Assets ===');
for (const ch of chapters) {
  const vp = MECHANICS_CHAPTER_VISUALS[ch.id];
  check(`Chapter ${ch.id} has visual pack (photo + diagram + table)`, Boolean(vp && vp.photo?.src && vp.table?.rows?.length >= 3));
  if (vp?.photo?.src) {
    const cleanRef = vp.photo.src.split('?')[0].split('#')[0];
    const resolved = cleanRef.startsWith('/')
      ? path.join(publicDir, cleanRef.slice(1))
      : path.resolve(publicDir, cleanRef);
    check(`Chapter ${ch.id} visual photo "${vp.photo.src}" exists in public/`, fs.existsSync(resolved), resolved);
  }
}

console.log('=== 6. Verifying Academic Bibliography References Across Core Faculties ===');
const validBibIds = new Set<string>([
  ...FAC02_BIBLIOGRAPHY.map((b) => b.id),
  ...FAC03_BIBLIOGRAPHY.map((b) => b.id),
  ...FAC04_BIBLIOGRAPHY.map((b) => b.id),
  ...FAC06_BIBLIOGRAPHY.map((b) => b.id),
]);
for (const [facName, dict] of [
  ['fac02', FAC02_STRUCTURAL_LESSONS],
  ['fac03', FAC03_GEOTECH_LESSONS],
  ['fac04', FAC04_HIGHWAY_LESSONS],
  ['fac06', FAC06_STEEL_LESSONS],
] as const) {
  const seen = new Set<string>();
  for (const lesson of Object.values(dict)) {
    if (seen.has(lesson.subtopicId)) continue;
    seen.add(lesson.subtopicId);
    for (const bid of lesson.academicExt?.bibliographyIds ?? []) {
      check(`${facName}/${lesson.subtopicId} bibliographyId "${bid}" resolves`, validBibIds.has(bid));
    }
  }
}

console.log('=== 7. Verifying Faculty 2 (Structural Analysis — CE-200) Phases 1–13 Complete Integrity ===');
{
  const fac02Meta = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac02');
  check('fac02 exists in UNIVERSITY_FACULTIES', Boolean(fac02Meta));
  const subtopics = fac02Meta?.subtopics ?? [];
  check('fac02 has 35 complete subtopics (22 core SA-101..SA-420 + 13 MSc STR/FEM)', subtopics.length === 35, `found ${subtopics.length}`);
  assertUniqueIds('fac02.subtopics', subtopics.map((s) => s.id));

  for (const st of subtopics) {
    const lesson = FAC02_STRUCTURAL_LESSONS[st.id];
    check(`fac02 subtopic ${st.id} exists in FAC02_STRUCTURAL_LESSONS`, Boolean(lesson));
    if (lesson) {
      check(`fac02 lesson ${st.id} has academicExt + interactiveSandboxType`, Boolean(lesson.academicExt?.interactiveSandboxType));
      check(
        `fac02 lesson ${st.id} has prereqs, tieredExamples & interactiveWalkthroughs`,
        Boolean(
          (lesson.academicExt?.beforeYouStartPrereqs?.length ?? 0) >= 1 &&
          (lesson.academicExt?.tieredExamples?.length ?? 0) >= 1 &&
          (lesson.academicExt?.interactiveWalkthroughs?.length ?? 0) >= 1
        )
      );
    }
  }

  // Verify exact 1..171 topic coverage with zero gaps or duplicates
  const coveredTopics = new Set<number>();
  for (const mod of FAC02_CURRICULUM_MODULES) {
    check(`fac02 module ${mod.code} has at least 1 active lessonId`, mod.existingLessonIds.length >= 1);
    for (const lid of mod.existingLessonIds) {
      check(`fac02 module ${mod.code} lessonId "${lid}" resolves`, Boolean(FAC02_STRUCTURAL_LESSONS[lid]));
    }
    for (const t of mod.coveredTopicNumbers) {
      coveredTopics.add(t);
    }
  }
  const missingTopics: number[] = [];
  for (let t = 1; t <= 171; t++) {
    if (!coveredTopics.has(t)) missingTopics.push(t);
  }
  check('fac02 curriculum covers all 171 topics (1..171) with zero gaps', missingTopics.length === 0, missingTopics.join(', '));

  // Verify all 22 virtual labs are active and bound to valid lessonIds
  check('FAC02_VIRTUAL_LABS_PLAN has 22 labs', FAC02_VIRTUAL_LABS_PLAN.length === 22, `found ${FAC02_VIRTUAL_LABS_PLAN.length}`);
  for (const lab of FAC02_VIRTUAL_LABS_PLAN) {
    check(`fac02 virtual lab #${lab.labNum} (${lab.id}) status === existing_core`, lab.status === 'existing_core', lab.status);
    check(`fac02 virtual lab #${lab.labNum} (${lab.id}) lessonId "${lab.lessonId}" resolves`, Boolean(FAC02_STRUCTURAL_LESSONS[lab.lessonId]));
  }
}

console.log('=== 8. Verifying Faculty 6 (Structural Steel Design — CE-600) Phases 1–12 Complete Integrity ===');
{
  const fac06Meta = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac06');
  check('fac06 exists in UNIVERSITY_FACULTIES', Boolean(fac06Meta));
  const subtopics = fac06Meta?.subtopics ?? [];
  check('fac06 has 22 complete subtopics (CE-601 through CE-615 + aliases)', subtopics.length === 22, `found ${subtopics.length}`);
  assertUniqueIds('fac06.subtopics', subtopics.map((s) => s.id));

  for (const st of subtopics) {
    const resolvedId = st.lessonId ?? st.id;
    const lesson = FAC06_STEEL_LESSONS[resolvedId];
    check(`fac06 subtopic ${st.id} -> ${resolvedId} exists in FAC06_STEEL_LESSONS`, Boolean(lesson));
  }

  for (const [lessonKey, lesson] of Object.entries(FAC06_STEEL_LESSONS)) {
    lesson.formulas.forEach((f, idx) => checkKatexStrict(`KaTeX fac06/${lessonKey}.formulas[${idx}]`, f.latex));
    if (lesson.visualFigures && lesson.visualFigures.length > 0) {
      for (const fig of lesson.visualFigures) {
        const cleanRef = fig.src.split('?')[0].split('#')[0];
        const resolved = cleanRef.startsWith('/')
          ? path.join(publicDir, cleanRef.slice(1))
          : path.resolve(publicDir, cleanRef);
        check(`fac06/${lessonKey} visualFigure "${fig.src}" exists in public/`, fs.existsSync(resolved), resolved);
      }
    }
  }

  // Verify all 19 curriculum modules (ST-01..ST-19) are existing_core and cover exact topics 1..228
  check('FAC06_CURRICULUM_MODULES has 19 modules (ST-01..ST-19)', FAC06_CURRICULUM_MODULES.length === 19, `found ${FAC06_CURRICULUM_MODULES.length}`);
  const coveredTopics = new Set<number>();
  for (const mod of FAC06_CURRICULUM_MODULES) {
    check(`fac06 module ${mod.code} status === existing_core`, mod.status === 'existing_core', mod.status);
    check(`fac06 module ${mod.code} has at least 1 active lessonId`, mod.existingLessonIds.length >= 1);
    for (const lid of mod.existingLessonIds) {
      check(`fac06 module ${mod.code} lessonId "${lid}" resolves`, Boolean(FAC06_STEEL_LESSONS[lid]));
    }
    for (const t of mod.coveredTopicNumbers) {
      coveredTopics.add(t);
    }
  }
  const missingTopics: number[] = [];
  for (let t = 1; t <= 228; t++) {
    if (!coveredTopics.has(t)) missingTopics.push(t);
  }
  check('fac06 curriculum covers all 228 topics (1..228) with zero gaps', missingTopics.length === 0, missingTopics.join(', '));

  // Verify all 23 virtual labs (#1..#23) are existing_core and bound to valid FAC06 lessonIds
  check('FAC06_VIRTUAL_LABS_PLAN has 23 labs', FAC06_VIRTUAL_LABS_PLAN.length === 23, `found ${FAC06_VIRTUAL_LABS_PLAN.length}`);
  for (const lab of FAC06_VIRTUAL_LABS_PLAN) {
    check(`fac06 virtual lab #${lab.labNum} (${lab.id}) status === existing_core`, lab.status === 'existing_core', lab.status);
    check(`fac06 virtual lab #${lab.labNum} (${lab.id}) lessonId "${lab.lessonId}" resolves`, Boolean(FAC06_STEEL_LESSONS[lab.lessonId]));
  }
}

// 10. Faculty 5 (Concrete Technology & RC Design — Dual-Track Phase 1 Architecture)
{
  const fac05 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac05');
  check('fac05 exists in UNIVERSITY_FACULTIES', Boolean(fac05));
  const fac05SubtopicIds = new Set((fac05?.subtopics || []).map((s) => s.id));
  const legacyF5Ids = [
    'f5_cement_agg', 'f5_fresh_hard', 'f5_mix_design', 'f5_durability', 'f5_tests', 'f5_advanced_conc',
    'f5_rebar', 'f5_rc_behavior', 'f5_beam_design', 'f5_shear_torsion', 'f5_col_design', 'f5_slab_design',
    'f5_shear_wall', 'f5_footing', 'f5_anchorage', 'f5_serviceability', 'f5_detailing', 'f5_prestressed',
  ];
  check('fac05 preserves all 18 legacy f5_* subtopics + 14 Track A + 4 Track B lessons (36 total)', fac05SubtopicIds.size === 36 && legacyF5Ids.every((id) => fac05SubtopicIds.has(id)), `found ${fac05SubtopicIds.size}`);
  for (const sub of fac05?.subtopics || []) {
    check(`fac05 subtopic ${sub.id} tagged with valid track`, sub.track === 'concrete_tech' || sub.track === 'rc_design');
  }

  const ctMods = FAC05_CURRICULUM_MODULES.filter((m) => m.track === 'concrete_tech');
  const rcMods = FAC05_CURRICULUM_MODULES.filter((m) => m.track === 'rc_design');
  check('FAC05 Track A (Concrete Technology) has 24 modules', ctMods.length === 24, `found ${ctMods.length}`);
  check('FAC05 Track B (RC Analysis & Design) has 21 modules', rcMods.length === 21, `found ${rcMods.length}`);
  check('FAC05_TRACKS counts match roadmap', FAC05_TRACKS.concrete_tech.totalModules === 24 && FAC05_TRACKS.rc_design.totalModules === 21);

  const ctParts = FAC05_CURRICULUM_PARTS.filter((p) => p.track === 'concrete_tech');
  const rcParts = FAC05_CURRICULUM_PARTS.filter((p) => p.track === 'rc_design');
  check('FAC05 Concrete Technology has 9 parts', ctParts.length === 9, `found ${ctParts.length}`);
  check('FAC05 RC Design has 5 stages', rcParts.length === 5, `found ${rcParts.length}`);

  const modCodeSet = new Set(FAC05_CURRICULUM_MODULES.map((m) => m.code));
  const partIdSet = new Set(FAC05_CURRICULUM_PARTS.map((p) => p.id));
  const labIdSet = new Set(FAC05_VIRTUAL_LABS_PLAN.map((l) => l.id));
  check('FAC05 all 45 module codes unique', modCodeSet.size === 45, `found ${modCodeSet.size}`);

  for (const mod of FAC05_CURRICULUM_MODULES) {
    check(`fac05 ${mod.code} partId resolves`, partIdSet.has(mod.partId), mod.partId);
    for (const pre of mod.prereqModuleCodes) {
      check(`fac05 ${mod.code} prereq ${pre} resolves`, modCodeSet.has(pre));
    }
    for (const cross of mod.crossTrackLinks) {
      check(`fac05 ${mod.code} cross-track link ${cross} resolves`, modCodeSet.has(cross));
      const target = FAC05_CURRICULUM_MODULES.find((m) => m.code === cross);
      check(`fac05 ${mod.code} cross-track link ${cross} crosses track`, Boolean(target && target.track !== mod.track));
    }
    for (const lid of mod.existingLessonIds) {
      check(`fac05 ${mod.code} existingLessonId ${lid} resolves`, Boolean(FAC05_CONCRETE_LESSONS[lid]));
    }
    for (const sid of mod.subtopicIds) {
      check(`fac05 ${mod.code} subtopicId ${sid} resolves`, fac05SubtopicIds.has(sid));
    }
    for (const labId of mod.labIds) {
      check(`fac05 ${mod.code} labId ${labId} resolves`, labIdSet.has(labId));
    }
  }

  const ctLabs = FAC05_VIRTUAL_LABS_PLAN.filter((l) => l.track === 'concrete_tech');
  const rcLabs = FAC05_VIRTUAL_LABS_PLAN.filter((l) => l.track === 'rc_design');
  check('FAC05 has 10 Concrete Technology virtual labs', ctLabs.length === 10, `found ${ctLabs.length}`);
  check('FAC05 has 9 RC Design virtual labs', rcLabs.length === 9, `found ${rcLabs.length}`);
  check('FAC05_PRACTICAL_PROJECTS_PLAN has 10 staged projects', FAC05_PRACTICAL_PROJECTS_PLAN.length === 10);
  check('FAC05_SOFTWARE_ECOSYSTEM populated', FAC05_SOFTWARE_ECOSYSTEM.length >= 8);
  check('FAC05_BIBLIOGRAPHY populated', FAC05_BIBLIOGRAPHY.length >= 12);
  check('FAC05_STANDARDS_FAMILIES populated', FAC05_STANDARDS_FAMILIES.length >= 5);
  check('FAC05_GLOSSARY populated across both tracks', FAC05_GLOSSARY.some((g) => g.track === 'concrete_tech') && FAC05_GLOSSARY.some((g) => g.track === 'rc_design'));

  for (const br of FAC05_TRACK_BRIDGES) {
    check(`fac05 bridge ${br.id} fromTechCode ${br.fromTechCode} valid`, modCodeSet.has(br.fromTechCode));
    check(`fac05 bridge ${br.id} toRcCode ${br.toRcCode} valid`, modCodeSet.has(br.toRcCode));
    let katexOk = true;
    try {
      katex.renderToString(br.symbolLatex, { throwOnError: true });
    } catch {
      katexOk = false;
    }
    check(`fac05 bridge ${br.id} KaTeX symbol valid`, katexOk, br.symbolLatex);
  }

  for (const ref of FAC05_PREREQ_REFRESHERS) {
    let katexOk = true;
    try {
      katex.renderToString(ref.keyFormulaLatex, { throwOnError: true });
      katex.renderToString(ref.miniExampleLatex, { throwOnError: true });
    } catch {
      katexOk = false;
    }
    check(`fac05 refresher ${ref.id} KaTeX valid`, katexOk);
  }

  for (const rq of FAC05_CORE_ORIENTATION.readinessQuestions) {
    check(
      `fac05 readiness question ${rq.id} valid answer index`,
      rq.optionsFa.length === rq.optionsEn.length && rq.correctIndex >= 0 && rq.correctIndex < rq.optionsFa.length
    );
  }

  const w = FAC05_QUALITY_RUBRIC_SPEC.weights;
  const rubricSum =
    w.scientificAccuracy +
    w.depthAndCompleteness +
    w.examplesAndExercises +
    w.interactivityAndLabs +
    w.visualsAndDiagrams +
    w.referencesAndStandards +
    w.uxAndAccessibility;
  check('FAC05 rubric weights sum to 100', rubricSum === 100, `sum=${rubricSum}`);
  check('FAC05 rubric passing score is 85', FAC05_QUALITY_RUBRIC_SPEC.passingScore === 85);

  // Dual-track sidebar grouping & independent progress calculation (Phase 10: 16 Track A + 14 Track B = 30 active lessons)
  const currNodes = buildFacultyCurriculum('fac05', FAC05_CONCRETE_LESSONS);
  const techNodes = currNodes.filter((n) => n.groupEn.includes('Track A'));
  const rcNodes = currNodes.filter((n) => n.groupEn.includes('Track B'));
  check('buildFacultyCurriculum(fac05) splits into Track A (16 active) and Track B (14 active)', techNodes.length === 16 && rcNodes.length === 14, `A=${techNodes.length}, B=${rcNodes.length}`);
  check('f5_serviceability is standalone in Track B (RC Design)', rcNodes.some((n) => n.targetId === 'f5_serviceability'));
  check('f5_prestressed stays in Track B (RC Design)', rcNodes.some((n) => n.targetId === 'f5_prestressed'));
  check('f5_seismic_smf & f5_precast_tall are standalone in Track B (RC Design)', rcNodes.some((n) => n.targetId === 'f5_seismic_smf') && rcNodes.some((n) => n.targetId === 'f5_precast_tall'));
  check('f5_nonlinear_fem_software & f5_assessment_retrofit_capstone are standalone in Track B (RC Design)', rcNodes.some((n) => n.targetId === 'f5_nonlinear_fem_software') && rcNodes.some((n) => n.targetId === 'f5_assessment_retrofit_capstone'));

  const prog = computeConcreteDualTrackProgress(['f5_cement_agg', 'f5_beam_design', 'f5_col_design'], FAC05_CONCRETE_LESSONS);
  check('Dual-track progress Track A = 1/16 (6%)', prog.concreteTech.completedCount === 1 && prog.concreteTech.percentActiveLessons === 6, `got ${prog.concreteTech.completedCount}/${prog.concreteTech.totalActiveLessons} (${prog.concreteTech.percentActiveLessons}%)`);
  check('Dual-track progress Track B = 2/14 (14%)', prog.rcDesign.completedCount === 2 && prog.rcDesign.percentActiveLessons === 14, `got ${prog.rcDesign.completedCount}/${prog.rcDesign.totalActiveLessons} (${prog.rcDesign.percentActiveLessons}%)`);

  // Phases 3–7 verification: ALL 24 Track A modules (CT-01..CT-24) upgraded, ALL 10 Track A labs existing_core, rubric >= 85
  for (let i = 1; i <= 24; i++) {
    const code = `CT-${String(i).padStart(2, '0')}`;
    const m = FAC05_CURRICULUM_MODULES.find((x) => x.code === code);
    check(`Track A module ${code} status is upgraded with real lesson`, Boolean(m && m.status === 'upgraded' && m.existingLessonIds.length >= 1));
  }
  for (const lab of ctLabs) {
    check(`Track A lab #${lab.labNum} (${lab.id}) is existing_core with valid hostLessonId`, Boolean(lab.status === 'existing_core' && lab.hostLessonId && FAC05_CONCRETE_LESSONS[lab.hostLessonId]), `status=${lab.status}, host=${lab.hostLessonId}`);
  }
  const fac05BibIds = new Set(FAC05_BIBLIOGRAPHY.map((b) => b.id));
  for (const lid of ['f5_cement_agg', 'f5_hydration_chem', 'f5_aggregates_water']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 3 lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_materials_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 3 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }
  for (const lid of ['f5_admixtures_scms', 'f5_mix_design', 'f5_fresh_concrete']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 4 lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_mix_fresh_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 4 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }
  for (const lid of ['f5_microstructure_itz', 'f5_hardened_mech', 'f5_concrete_lab_ndt']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 5 lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_hardened_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 5 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }
  for (const lid of ['f5_production_weather', 'f5_consolidation_curing', 'f5_qc_statistics']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 6 lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_execution_qc_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 6 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }
  for (const lid of ['f5_durability_corrosion', 'f5_cracking_pathology', 'f5_scc_hpc_frc', 'f5_special_sustainable_conc']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 7 lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_durability_special_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 7 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }

  // Phase 8 verification: 11 Track B modules (RC-01..RC-09, RC-11, RC-13) upgraded, Labs 11–17 existing_core (17/19 total), 8 standalone RC lessons rubric >= 85
  const phase8RcCodes = ['RC-01', 'RC-02', 'RC-03', 'RC-04', 'RC-05', 'RC-06', 'RC-07', 'RC-08', 'RC-09', 'RC-11', 'RC-13'];
  for (const code of phase8RcCodes) {
    const m = FAC05_CURRICULUM_MODULES.find((x) => x.code === code);
    check(`Phase 8 Track B module ${code} status is upgraded with real lesson`, Boolean(m && m.status === 'upgraded' && m.existingLessonIds.length >= 1), `status=${m?.status}`);
  }
  const phase8RcLabs = rcLabs.filter((l) => l.labNum >= 11 && l.labNum <= 17);
  check('Phase 8 covers exactly 7 RC labs (Labs 11–17)', phase8RcLabs.length === 7, `found ${phase8RcLabs.length}`);
  for (const lab of phase8RcLabs) {
    check(`Phase 8 RC lab #${lab.labNum} (${lab.id}) is existing_core with valid hostLessonId`, Boolean(lab.status === 'existing_core' && lab.hostLessonId && FAC05_CONCRETE_LESSONS[lab.hostLessonId]), `status=${lab.status}, host=${lab.hostLessonId}`);
  }
  const activeFac05Labs = FAC05_VIRTUAL_LABS_PLAN.filter((l) => l.status === 'existing_core');
  check('FAC05 active existing_core virtual labs = 19/19 (all 10 Track A + all 9 Track B labs active)', activeFac05Labs.length === 19, `found ${activeFac05Labs.length}`);

  for (const lid of [
    'f5_rc_behavior',
    'f5_beam_design',
    'f5_shear_torsion',
    'f5_serviceability',
    'f5_anchorage',
    'f5_col_design',
    'f5_slab_design',
    'f5_footing',
  ]) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 8 Track B lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_rc_members_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 8 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }

  // Phase 9 verification: 8 Track B modules (RC-10, RC-12, RC-14..RC-19) upgraded, Labs 18–19 existing_core, 4 standalone Phase 9 lessons rubric >= 85
  const phase9RcCodes = ['RC-10', 'RC-12', 'RC-14', 'RC-15', 'RC-16', 'RC-17', 'RC-18', 'RC-19'];
  for (const code of phase9RcCodes) {
    const m = FAC05_CURRICULUM_MODULES.find((x) => x.code === code);
    check(`Phase 9 Track B module ${code} status is upgraded with real lesson`, Boolean(m && m.status === 'upgraded' && m.existingLessonIds.length >= 1), `status=${m?.status}`);
  }
  const phase9RcLabs = rcLabs.filter((l) => l.labNum === 18 || l.labNum === 19);
  check('Phase 9 covers Labs 18–19 (final 2 RC labs)', phase9RcLabs.length === 2, `found ${phase9RcLabs.length}`);
  for (const lab of phase9RcLabs) {
    check(`Phase 9 RC lab #${lab.labNum} (${lab.id}) is existing_core with valid hostLessonId`, Boolean(lab.status === 'existing_core' && lab.hostLessonId && FAC05_CONCRETE_LESSONS[lab.hostLessonId]), `status=${lab.status}, host=${lab.hostLessonId}`);
  }
  for (const lid of ['f5_shear_wall', 'f5_seismic_smf', 'f5_precast_tall', 'f5_prestressed']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 9 Track B lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_rc_advanced_lab'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 9 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }

  // Phase 10 verification: final 2 Track B modules (RC-20, RC-21) upgraded -> ALL 45/45 modules upgraded, Phase 10 Studio & 2 standalone lessons rubric >= 85
  for (const code of ['RC-20', 'RC-21']) {
    const m = FAC05_CURRICULUM_MODULES.find((x) => x.code === code);
    check(`Phase 10 Track B module ${code} status is upgraded with real lesson`, Boolean(m && m.status === 'upgraded' && m.existingLessonIds.length >= 1), `status=${m?.status}`);
  }
  const upgradedModulesCount = FAC05_CURRICULUM_MODULES.filter((m) => m.status === 'upgraded' && m.existingLessonIds.length >= 1).length;
  check('ALL 45/45 Concrete Faculty roadmap modules (24 Track A + 21 Track B) are upgraded', upgradedModulesCount === 45, `found ${upgradedModulesCount}`);
  for (const lid of ['f5_nonlinear_fem_software', 'f5_assessment_retrofit_capstone']) {
    const les = FAC05_CONCRETE_LESSONS[lid];
    const r = les?.academicExt?.qualityRubric;
    const score = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`Phase 10 Track B lesson ${lid} meets 24-element standard (rubric >= 85)`, score >= 85 && Boolean(les?.academicExt?.interactiveSandboxType === 'concrete_advanced_studio'), `score=${score}`);
    for (const bid of les?.academicExt?.bibliographyIds || []) {
      check(`Phase 10 lesson ${lid} bibId ${bid} resolves`, fac05BibIds.has(bid));
    }
  }

  // Phase 11 verification: Scientific Library (25 audited refs), Standards Matrix (9 families), Glossary (30 terms), and 100% 30-lesson reference mapping
  check('Phase 11 FAC05_BIBLIOGRAPHY has exactly 25 audited references', FAC05_BIBLIOGRAPHY.length === 25, `found ${FAC05_BIBLIOGRAPHY.length}`);
  check('Phase 11 FAC05_STANDARDS_FAMILIES has exactly 9 standard families', FAC05_STANDARDS_FAMILIES.length === 9, `found ${FAC05_STANDARDS_FAMILIES.length}`);
  check('Phase 11 FAC05_GLOSSARY has exactly 30 bilingual terms', FAC05_GLOSSARY.length === 30, `found ${FAC05_GLOSSARY.length}`);

  const validSourceTypes = new Set(['Textbook', 'Design Code / Manual', 'Official Agency Portal', 'Open Courseware']);
  const validAccessTypes = new Set(['Commercial Print/eBook', 'Official Free / Open Access', 'Subscription / Standards Body']);
  for (const bib of FAC05_BIBLIOGRAPHY) {
    check(`Phase 11 bib ${bib.id} has valid https officialUrl`, bib.officialUrl.startsWith('https://'), bib.officialUrl);
    check(`Phase 11 bib ${bib.id} has valid metadata & zero stale Phase 11 placeholder`, validSourceTypes.has(bib.sourceType) && validAccessTypes.has(bib.accessType) && (bib.language === 'FA' || bib.language === 'EN') && Boolean(bib.verifiedDate) && !bib.isbnOrDoi.includes('فاز ۱۱'), bib.isbnOrDoi);
  }
  for (const std of FAC05_STANDARDS_FAMILIES) {
    check(`Phase 11 standard ${std.id} has valid https officialUrl & edition/Iran notes`, std.officialUrl.startsWith('https://') && Boolean(std.editionStatusFa) && Boolean(std.editionStatusEn) && Boolean(std.iranComparisonFa) && Boolean(std.iranComparisonEn));
  }

  const allFac05LessonsList = Object.values(FAC05_CONCRETE_LESSONS);
  check('Phase 11 total active FAC05 lessons = 30 (16 Track A + 14 Track B)', allFac05LessonsList.length === 30, `found ${allFac05LessonsList.length}`);
  const citedBibIds = new Set<string>();
  for (const les of allFac05LessonsList) {
    const bids = les.academicExt?.bibliographyIds || [];
    const uniqueBids = new Set(bids);
    check(
      `Phase 11 lesson ${les.subtopicId} has 3..8 unique valid bibliographyIds`,
      bids.length >= 3 && bids.length <= 8 && uniqueBids.size === bids.length && bids.every((id) => fac05BibIds.has(id)),
      `count=${bids.length}, unique=${uniqueBids.size}`
    );
    for (const id of bids) citedBibIds.add(id);
  }
  const uncitedBibs = FAC05_BIBLIOGRAPHY.filter((b) => !citedBibIds.has(b.id)).map((b) => b.id);
  check('Phase 11 ALL 25/25 bibliography entries cited by at least 1 active lesson (0 orphans)', uncitedBibs.length === 0, uncitedBibs.join(', '));

  // Phase 12 Final Stabilization & Quality Audit (Section 15, 16, 17 compliance across all 30 active lessons & 45 modules)
  check('Phase 12 fac05 targetPhase === 12 and readiness === active', fac05?.targetPhase === 12 && fac05?.readiness === 'active', `phase=${fac05?.targetPhase}, readiness=${fac05?.readiness}`);
  const plannedMods = FAC05_CURRICULUM_MODULES.filter((m) => m.status === 'planned').length;
  const plannedLabs = FAC05_VIRTUAL_LABS_PLAN.filter((l) => l.status === 'planned').length;
  check('Phase 12 zero planned modules or planned virtual labs remain', plannedMods === 0 && plannedLabs === 0, `plannedMods=${plannedMods}, plannedLabs=${plannedLabs}`);

  let fac05TotalFormulas = 0;
  let fac05KaTeXErrors = 0;
  for (const les of allFac05LessonsList) {
    const ext = les.academicExt;
    const r = ext?.qualityRubric;
    const boundsOk = Boolean(
      r &&
        r.depth25 >= 0 && r.depth25 <= 25 &&
        r.fromZero20 >= 0 && r.fromZero20 <= 20 &&
        r.examples15 >= 0 && r.examples15 <= 15 &&
        r.practical15 >= 0 && r.practical15 <= 15 &&
        r.refs10 >= 0 && r.refs10 <= 10 &&
        r.practice10 >= 0 && r.practice10 <= 10 &&
        r.ux5 >= 0 && r.ux5 <= 5
    );
    const totalScore = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(
      `Phase 12 lesson ${les.subtopicId} rubric valid & >= 85/100`,
      boundsOk && totalScore >= 85,
      `score=${totalScore}, boundsOk=${boundsOk}`
    );
    const bilingualPedagogyOk = Boolean(
      les.titleFa && les.titleEn &&
      les.introductionFa && les.introductionEn &&
      les.summaryFa && les.summaryEn &&
      ext?.standardDisclaimerFa && ext?.standardDisclaimerEn &&
      les.workedExample?.steps?.length >= 1 &&
      les.formulas?.length >= 1 &&
      les.units?.length >= 1 &&
      les.commonMistakesFa?.length >= 1 && les.commonMistakesEn?.length >= 1 &&
      les.practicalNotesFa?.length >= 1 && les.practicalNotesEn?.length >= 1 &&
      les.exercises?.length >= 1 &&
      les.diagramType &&
      ext?.interactiveSandboxType
    );
    check(`Phase 12 lesson ${les.subtopicId} complete bilingual pedagogy & safety disclaimer`, bilingualPedagogyOk);

    for (const f of les.formulas || []) {
      fac05TotalFormulas += 1;
      try {
        katex.renderToString(f.latex, { throwOnError: true });
      } catch {
        fac05KaTeXErrors += 1;
      }
    }
  }
  check('Phase 12 all formal LaTeX formulas across 30 Concrete lessons compile cleanly in KaTeX', fac05TotalFormulas >= 80 && fac05KaTeXErrors === 0, `total=${fac05TotalFormulas}, errors=${fac05KaTeXErrors}`);
}

console.log('=== 9. Verifying Faculty 13 (General & Civil Engineering English — ENG-000) Complete Integrity ===');
{
  const fac13 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac13');
  check('fac13 registered in UNIVERSITY_FACULTIES as active ENG-000', Boolean(fac13 && fac13.code === 'ENG-000' && fac13.readiness === 'active'));

  const fac13BibIds = new Set(FAC13_BIBLIOGRAPHY.map((b) => b.id));
  assertUniqueIds('FAC13_BIBLIOGRAPHY', FAC13_BIBLIOGRAPHY.map((b) => b.id));
  check('FAC13_BIBLIOGRAPHY has >= 39 verified references', FAC13_BIBLIOGRAPHY.length >= 39, `count=${FAC13_BIBLIOGRAPHY.length}`);
  for (const bib of FAC13_BIBLIOGRAPHY) {
    check(`FAC13 bib ${bib.id} non-empty title, authors, accessType`, Boolean(bib.title?.trim() && bib.authorsOrOrg?.trim() && bib.accessType?.trim()));
  }

  assertUniqueIds('FAC13_SKILL_TREE', FAC13_SKILL_TREE.map((n) => n.id));
  check('FAC13_SKILL_TREE has 15 active nodes (Pre-A1..C2 + 7 Civil ESP + M.Sc. 1264)', FAC13_SKILL_TREE.length >= 15 && FAC13_SKILL_TREE.every((n) => n.status === 'active'));

  assertUniqueIds('FAC13_PLACEMENT_QUESTIONS', FAC13_PLACEMENT_QUESTIONS.map((q) => q.id));
  check('FAC13_PLACEMENT_QUESTIONS has 16 diagnostic items', FAC13_PLACEMENT_QUESTIONS.length === 16);

  assertUniqueIds('FAC13_GENERAL_LESSONS', FAC13_GENERAL_LESSONS.map((l) => l.id));
  const coveredCefr = new Set(FAC13_GENERAL_LESSONS.map((l) => l.cefrLevel));
  check('FAC13_GENERAL_LESSONS covers all 7 CEFR levels (Pre-A1..C2)', CEFR_ORDER.every((lvl) => coveredCefr.has(lvl)));
  const generalExerciseTypes = new Set(FAC13_GENERAL_LESSONS.flatMap((l) => l.exercises.map((e) => e.type)));
  check('FAC13_GENERAL_LESSONS covers all 16 interactive exercise types', generalExerciseTypes.size === 16, `types=${generalExerciseTypes.size}`);

  assertUniqueIds('FAC13_CIVIL_GLOSSARY', FAC13_CIVIL_GLOSSARY.map((t) => t.id));
  check('FAC13_CIVIL_GLOSSARY has 70 terms across 7 civil domains', FAC13_CIVIL_GLOSSARY.length === 70);
  const glossaryDomains = new Set(FAC13_CIVIL_GLOSSARY.map((t) => t.civilDomain));
  check('FAC13_CIVIL_GLOSSARY covers all 7 Civil ESP domains', glossaryDomains.size === 7);
  for (const term of FAC13_CIVIL_GLOSSARY) {
    const valid = Boolean(
      term.term?.trim() &&
      term.persianEquivalent?.trim() &&
      term.ipaUs?.trim() &&
      term.ipaUk?.trim() &&
      term.collocations.length >= 2 &&
      fac13BibIds.has(term.sourceBibId)
    );
    check(`FAC13 glossary term ${term.id} complete IPA, collocations & verified ref`, valid);
    if (term.formulaLatex) {
      checkKatexStrict(`KaTeX FAC13 glossary term ${term.id}`, term.formulaLatex);
    }
  }

  assertUniqueIds('FAC13_LESSON_KEY_WORDS', Object.keys(FAC13_LESSON_KEY_WORDS));

  assertUniqueIds('FAC13_ESP_LESSONS', FAC13_ESP_LESSONS.map((l) => l.id));
  check('FAC13_ESP_LESSONS covers all 7 Civil ESP domains', FAC13_ESP_LESSONS.length === 7);
  for (const les of FAC13_GENERAL_LESSONS) {
    const refsOk = les.bibliographyIds.length >= 1 && les.bibliographyIds.every((id) => fac13BibIds.has(id));
    const vocabOk = les.keyTermIds.length >= 1 && les.keyTermIds.every((tid) => Boolean(FAC13_LESSON_KEY_WORDS[tid]));
    check(`FAC13 general lesson ${les.id} verified refs & vocab links`, refsOk && vocabOk);
    les.steps.forEach((st, idx) => {
      if (st.formulaLatex) checkKatexStrict(`KaTeX FAC13 lesson ${les.id}.steps[${idx}]`, st.formulaLatex);
    });
  }
  for (const les of FAC13_ESP_LESSONS) {
    const refsOk = les.bibliographyIds.length >= 1 && les.bibliographyIds.every((id) => fac13BibIds.has(id));
    const glossOk = les.keyTermIds.length >= 1 && les.keyTermIds.every((tid) => Boolean(FAC13_GLOSSARY_MAP[tid]));
    check(`FAC13 ESP lesson ${les.id} verified refs & glossary links`, refsOk && glossOk);
    les.steps.forEach((st, idx) => {
      if (st.formulaLatex) checkKatexStrict(`KaTeX FAC13 lesson ${les.id}.steps[${idx}]`, st.formulaLatex);
    });
  }

  const allFac13LessonIds = new Set([...FAC13_GENERAL_LESSONS, ...FAC13_ESP_LESSONS].map((l) => l.id));
  const mscQuestions = FAC13_MSC1264_EXAMS.flatMap((ex) => ex.questions);
  assertUniqueIds('FAC13_MSC1264_EXAMS', FAC13_MSC1264_EXAMS.map((e) => e.id));
  assertUniqueIds('FAC13_MSC_QUESTIONS', mscQuestions.map((q) => q.id));
  check(
    'FAC13_MSC1264_EXAMS has 2 mock exams (32 original items) & 4 strategy guides',
    FAC13_MSC1264_EXAMS.length === 2 && mscQuestions.length === 32 && MSC1264_STRATEGY_MODULES.length === 4
  );
  for (const q of mscQuestions) {
    const valid = q.options.length === 4 && q.correctIndex >= 0 && q.correctIndex < 4 && fac13BibIds.has(q.sourceBibId);
    check(`FAC13 M.Sc. item ${q.id} valid 4-option structure & verified ref`, valid);
  }

  assertUniqueIds('COACH_AWL_LEXICON', COACH_AWL_LEXICON.map((w) => w.word));
  assertUniqueIds('COACH_GRAMMAR_TOPICS', COACH_GRAMMAR_TOPICS.map((g) => g.id));
  assertUniqueIds('COACH_SPEAKING_SCENARIOS', COACH_SPEAKING_SCENARIOS.map((s) => s.id));
  check(
    'FAC13 Offline Smart Coach datasets complete (45 AWL, 12 grammar, 6 speaking, 4 passages, 2 drafts)',
    COACH_AWL_LEXICON.length === 45 &&
      COACH_GRAMMAR_TOPICS.length === 12 &&
      COACH_SPEAKING_SCENARIOS.length === 6 &&
      COACH_SAMPLE_PASSAGES.length === 4 &&
      COACH_SAMPLE_DRAFTS.length === 2
  );
  for (const aw of COACH_AWL_LEXICON) {
    check(`FAC13 Coach AWL ${aw.word} verified bib ref`, fac13BibIds.has(aw.sourceBibId));
  }
  for (const g of COACH_GRAMMAR_TOPICS) {
    check(`FAC13 Coach Grammar ${g.id} verified bib & linked lesson`, fac13BibIds.has(g.sourceBibId) && allFac13LessonIds.has(g.linkedLessonId));
  }
  for (const sc of COACH_SPEAKING_SCENARIOS) {
    check(`FAC13 Coach Speaking ${sc.id} verified bib & 3 moves`, fac13BibIds.has(sc.sourceBibId) && sc.moves.length >= 3);
  }
}

// ============================================================================
// 10. Faculty 10 (CE-950 — Construction Engineering & Management) Integrity
// ============================================================================
{
  const fac10 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac10');
  const fac10LessonIds = new Set(Object.keys(FAC10_CONSTRUCTION_LESSONS));
  const fac10SubtopicIds = new Set((fac10?.subtopics || []).map((s) => s.id));
  const fac10ModuleCodes = new Set(FAC10_MODULES.map((m) => m.code));
  const fac10SkillIds = new Set(FAC10_SKILL_NODES.map((n) => n.id));
  const fac10WorkshopIds = new Set(FAC10_WORKSHOPS.map((w) => w.id));
  const fac10TrackIds = new Set(FAC10_TRACKS.map((tr) => tr.id));

  check(
    'FAC10 core counts complete (13 tracks, 6 competencies, 46 modules, 51 lessons/subtopics incl. 5 MSc, 10 roles, 10 workshops, 18 skills, 43 recall cards, 3 capstones)',
    FAC10_TRACKS.length === 13 &&
      FAC10_COMPETENCIES.length === 6 &&
      FAC10_MODULES.length === 46 &&
      fac10LessonIds.size === 51 &&
      fac10SubtopicIds.size === 51 &&
      FAC10_CAREER_ROLES.length === 10 &&
      FAC10_WORKSHOPS.length === 10 &&
      FAC10_SKILL_NODES.length === 18 &&
      FAC10_RECALL_CARDS.length === 43 &&
      FAC10_PORTFOLIO_CAPSTONES.length === 3 &&
      /^\d{4}-\d{2}-\d{2}$/.test(FAC10_LAST_SCIENTIFIC_REVIEW)
  );

  assertUniqueIds('FAC10_MODULES', FAC10_MODULES.map((m) => m.code));
  assertUniqueIds('FAC10_SKILL_NODES', FAC10_SKILL_NODES.map((n) => n.id));
  assertUniqueIds('FAC10_RECALL_CARDS', FAC10_RECALL_CARDS.map((c) => c.id));
  assertUniqueIds('FAC10_CAREER_ROLES', FAC10_CAREER_ROLES.map((r) => r.id));
  assertUniqueIds('FAC10_WORKSHOPS', FAC10_WORKSHOPS.map((w) => w.id));
  assertUniqueIds('FAC10_VERIFIED_SOURCES', FAC10_VERIFIED_SOURCES.map((s) => s.id));
  assertUniqueIds('FAC10_PORTFOLIO_CAPSTONES', FAC10_PORTFOLIO_CAPSTONES.map((c) => c.id));

  for (const mod of FAC10_MODULES) {
    check(
      `FAC10 module ${mod.code} links active lesson, valid track & prereqs`,
      Boolean(mod.existingLessonId && fac10LessonIds.has(mod.existingLessonId)) &&
        fac10TrackIds.has(mod.trackId) &&
        mod.prereqCodes.every((p) => fac10ModuleCodes.has(p))
    );
  }

  for (const [lid, les] of Object.entries(FAC10_CONSTRUCTION_LESSONS)) {
    check(
      `FAC10 lesson ${lid} mapped to subtopic with bilingual content, mistakes & references`,
      fac10SubtopicIds.has(lid) &&
        Boolean(les.titleFa && les.titleEn && les.introductionFa && les.summaryFa) &&
        les.conceptualExplanationFa.length >= 1 &&
        les.commonMistakesFa.length >= 1 &&
        les.references.length >= 1
    );
    les.formulas.forEach((fm, idx) => {
      checkKatexStrict(`KaTeX FAC10 lesson ${lid}.formulas[${idx}]`, fm.latex);
    });
  }

  for (const role of FAC10_CAREER_ROLES) {
    check(
      `FAC10 career role ${role.id} maps only valid module codes`,
      role.requiredModuleCodes.length >= 4 &&
        role.requiredModuleCodes.every((c) => fac10ModuleCodes.has(c))
    );
  }

  for (const node of FAC10_SKILL_NODES) {
    check(
      `FAC10 skill node ${node.id} has valid prereqs & module codes`,
      node.prereqNodeIds.every((pid) => fac10SkillIds.has(pid)) &&
        node.moduleCodes.length >= 1 &&
        node.moduleCodes.every((c) => fac10ModuleCodes.has(c))
    );
  }

  for (const src of FAC10_VERIFIED_SOURCES) {
    check(
      `FAC10 verified source ${src.id} has HTTPS officialUrl & ISO verifiedDate`,
      src.officialUrl.startsWith('https://') && /^\d{4}-\d{2}-\d{2}$/.test(src.verifiedDate)
    );
  }

  for (const cap of FAC10_PORTFOLIO_CAPSTONES) {
    check(
      `FAC10 capstone ${cap.id} links valid workshops & steps`,
      cap.steps.length >= 3 && cap.linkedWorkshopIds.every((wid) => fac10WorkshopIds.has(wid))
    );
  }
}

// ============================================================================
// 11. Faculty 8 (CE-800 — Water & Environmental Engineering) Phase 3 Integrity
// ============================================================================
{
  const fac08 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac08');
  check('fac08 registered in UNIVERSITY_FACULTIES as active CE-800', Boolean(fac08 && fac08.code === 'CE-800' && fac08.readiness === 'active'));
  const fac08SubtopicIds = new Set((fac08?.subtopics || []).map((s) => s.id));
  const fac08LessonIds = new Set(Object.keys(FAC08_WATER_LESSONS));
  check(
    'fac08 has 27 modular lessons (12 core + 4 FM chapters + 11 MSc) across 7 groups + MSc and 27 mapped subtopics',
    fac08LessonIds.size === 27 && fac08SubtopicIds.size === 27,
    `lessons=${fac08LessonIds.size}, subtopics=${fac08SubtopicIds.size}`
  );

  for (const st of fac08?.subtopics || []) {
    const targetId = st.lessonId ?? st.id;
    check(`fac08 subtopic ${st.id} -> ${targetId} resolves`, fac08LessonIds.has(targetId));
    check(`fac08 subtopic ${st.id} has valid water_group/msc track`, Boolean(st.track && (st.track.startsWith('water_group_') || st.track === 'msc_graduate')));
  }

  for (const [lid, les] of Object.entries(FAC08_WATER_LESSONS)) {
    const notesText = [...les.practicalNotesFa, ...les.practicalNotesEn].join(' ');
    check(`fac08 lesson ${lid} has zero stale Tool #24 references`, !notesText.includes('ابزار ۲۴') && !notesText.includes('Tool #24'));
    check(
      `fac08 lesson ${lid} has CMS reviewStatus, version & waterGroupId`,
      Boolean(les.academicExt?.reviewStatus && les.academicExt?.version && les.academicExt?.waterGroupId)
    );
    const chunkKey = resolveLessonChunkKey('fac08', lid);
    const expectedChunkOk = lid.startsWith('fm_ch')
      ? Boolean(chunkKey && chunkKey.startsWith('fluids_ch'))
      : Boolean(chunkKey && chunkKey === les.academicExt?.waterGroupId);
    check(
      `fac08 lesson ${lid} resolves to modular chunk (${chunkKey})`,
      expectedChunkOk
    );
    les.formulas.forEach((fm, idx) => checkKatexStrict(`KaTeX FAC08 ${lid}.formulas[${idx}]`, fm.latex));
    les.exercises.forEach((ex, idx) => {
      if (ex.solutionLatex) checkKatexStrict(`KaTeX FAC08 ${lid}.exercises[${idx}]`, ex.solutionLatex);
    });
  }

  check(
    'FAC08 core registry populated (7 groups, 4 tracks, >=12 modules, 8 active labs, 5 protocols, 3 capstones, 5 software, >=18 bibs, 12 glossary)',
    FAC08_GROUPS.length === 7 &&
      FAC08_TRACKS.length === 4 &&
      FAC08_CURRICULUM_MODULES.length >= 12 &&
      FAC08_VIRTUAL_LABS_PLAN.length === 8 &&
      FAC08_VIRTUAL_LABS_PLAN.every((l) => l.status === 'active_now') &&
      FAC08_PRACTICAL_LAB_PROTOCOLS.length >= 5 &&
      FAC08_CAPSTONE_CASES.length >= 3 &&
      FAC08_SOFTWARE_ECOSYSTEM.length === 5 &&
      FAC08_BIBLIOGRAPHY.length >= 18 &&
      FAC08_IRAN_STANDARDS_AUDIT.length >= 6 &&
      FAC08_GLOSSARY.length >= 12 &&
      /^\d{4}-\d{2}-\d{2}$/.test(FAC08_LAST_SCIENTIFIC_REVIEW)
  );

  assertUniqueIds('FAC08_CURRICULUM_MODULES', FAC08_CURRICULUM_MODULES.map((m) => m.code));
  assertUniqueIds('FAC08_BIBLIOGRAPHY', FAC08_BIBLIOGRAPHY.map((b) => b.id));
  assertUniqueIds('FAC08_GLOSSARY', FAC08_GLOSSARY.map((g) => g.id));
  assertUniqueIds('FAC08_VIRTUAL_LABS_PLAN', FAC08_VIRTUAL_LABS_PLAN.map((l) => l.id));
  assertUniqueIds('FAC08_PRACTICAL_LAB_PROTOCOLS', FAC08_PRACTICAL_LAB_PROTOCOLS.map((p) => p.id));
  assertUniqueIds('FAC08_CAPSTONE_CASES', FAC08_CAPSTONE_CASES.map((c) => c.id));

  const fac08BibIds = new Set(FAC08_BIBLIOGRAPHY.map((b) => b.id));
  const fac08ModuleCodes = new Set(FAC08_CURRICULUM_MODULES.map((m) => m.code));
  const fac08GroupIds = new Set(FAC08_GROUPS.map((g) => g.id));
  for (const mod of FAC08_CURRICULUM_MODULES) {
    check(
      `FAC08 module ${mod.code} published, valid group, prereqs, bibIds & linked activeLessonId`,
      mod.reviewStatus === 'published' &&
        fac08GroupIds.has(mod.groupId) &&
        mod.prereqCodes.every((p) => fac08ModuleCodes.has(p)) &&
        mod.bibliographyIds.every((bid) => fac08BibIds.has(bid)) &&
        Boolean(mod.activeLessonId && fac08LessonIds.has(mod.activeLessonId))
    );
  }

  for (const bib of FAC08_BIBLIOGRAPHY) {
    check(`FAC08 bib ${bib.id} has valid https URL & verifiedDate`, bib.officialUrl.startsWith('https://') && /^\d{4}-\d{2}-\d{2}$/.test(bib.verifiedDate));
  }
  for (const ref of FAC08_PREREQ_REFRESHERS) {
    checkKatexStrict(`KaTeX FAC08 refresher ${ref.id} formula`, ref.keyFormulaLatex);
    checkKatexStrict(`KaTeX FAC08 refresher ${ref.id} example`, ref.miniExampleLatex);
  }
  for (const term of FAC08_GLOSSARY) {
    if (term.formulaLatex) checkKatexStrict(`KaTeX FAC08 glossary ${term.id}`, term.formulaLatex);
  }
  for (const rq of FAC08_CORE_ORIENTATION.readinessQuestions) {
    check(
      `FAC08 readiness question ${rq.id} valid answer index`,
      rq.optionsFa.length === rq.optionsEn.length && rq.correctIndex >= 0 && rq.correctIndex < rq.optionsFa.length
    );
  }
  for (const br of FAC08_CROSS_FACULTY_BRIDGES) {
    check(`FAC08 bridge ${br.id} targets valid faculty`, UNIVERSITY_FACULTIES.some((f) => f.id === br.targetFacultyId));
  }
  const fac08Nodes = buildFacultyCurriculum('fac08', FAC08_WATER_LESSONS);
  const fac08Groups = new Set(fac08Nodes.map((n) => n.groupFa));
  check(
    'buildFacultyCurriculum(fac08) yields 23 grouped lessons spanning 7 core groups + MSc group',
    fac08Nodes.length === 23 && fac08Groups.size === 8
  );

  // Full 12-lesson published 24-element & cross-faculty link validation
  const validFacultyIds = new Set<string>(UNIVERSITY_FACULTIES.map((f) => f.id));

  for (const br of FAC08_CROSS_FACULTY_BRIDGES) {
    check(`FAC08 bridge ${br.id} avoids deprecated f12_ode_first_order`, br.targetLessonId !== 'f12_ode_first_order');
  }
  for (const ref of FAC08_PREREQ_REFRESHERS) {
    check(`FAC08 refresher ${ref.id} avoids deprecated f12_ode_first_order`, ref.crossFacultyTarget?.lessonId !== 'f12_ode_first_order');
  }

  for (const [pid, les] of Object.entries(FAC08_WATER_LESSONS)) {
    const ext = les?.academicExt;
    check(`FAC08 lesson ${pid} exists & published v2.0`, Boolean(les && ext?.reviewStatus === 'published' && ext?.version?.startsWith('2.0')));
    if (!ext) continue;
    check(`FAC08 ${pid} has >=2 beforeYouStartPrereqs`, (ext.beforeYouStartPrereqs?.length ?? 0) >= 2);
    check(
      `FAC08 ${pid} has beginnerOrientation & >=2 readinessQuestions`,
      Boolean(
        ext.beginnerOrientation?.whatAndWhyFa &&
          ext.beginnerOrientation?.whatAndWhyEn &&
          (ext.beginnerOrientation?.readinessQuestions?.length ?? 0) >= 2
      )
    );
    check(
      `FAC08 ${pid} has physicalInterpretation & methodComparison (bi)`,
      Boolean(ext.physicalInterpretationFa && ext.physicalInterpretationEn && ext.methodComparisonFa && ext.methodComparisonEn)
    );
    check(`FAC08 ${pid} has >=2 formulaDetails`, (ext.formulaDetails?.length ?? 0) >= 2);
    check(
      `FAC08 ${pid} has 3 tieredExamples (basic, intermediate, advanced)`,
      ext.tieredExamples?.length === 3 &&
        ext.tieredExamples.some((t) => t.level === 'basic') &&
        ext.tieredExamples.some((t) => t.level === 'intermediate') &&
        ext.tieredExamples.some((t) => t.level === 'advanced')
    );
    check(
      `FAC08 ${pid} has >=1 hypothetical caseStudy flagged isHypothetical=true`,
      (ext.caseStudies?.length ?? 0) >= 1 && Boolean(ext.caseStudies?.every((c) => c.isHypothetical === true))
    );
    check(`FAC08 ${pid} has >=1 interactiveWalkthrough`, (ext.interactiveWalkthroughs?.length ?? 0) >= 1);
    check(`FAC08 ${pid} has >=4 tieredExercises`, (ext.tieredExercises?.length ?? 0) >= 4);
    check(`FAC08 ${pid} has >=3 glossaryAdditions`, (ext.glossaryAdditions?.length ?? 0) >= 3);
    check(`FAC08 ${pid} has >=3 flashcards`, (ext.flashcards?.length ?? 0) >= 3);
    check(
      `FAC08 ${pid} bibliographyIds resolve cleanly in FAC08_BIBLIOGRAPHY`,
      (ext.bibliographyIds?.length ?? 0) >= 2 && Boolean(ext.bibliographyIds?.every((bid) => fac08BibIds.has(bid)))
    );
    check(
      `FAC08 ${pid} crossFacultyLinks resolve to valid faculties`,
      (ext.crossFacultyLinks?.length ?? 0) >= 2 && Boolean(ext.crossFacultyLinks?.every((lnk) => validFacultyIds.has(lnk.facultyId)))
    );
    const r = ext.qualityRubric;
    const rubricSum = r ? r.depth25 + r.fromZero20 + r.examples15 + r.practical15 + r.refs10 + r.practice10 + r.ux5 : 0;
    check(`FAC08 ${pid} qualityRubric >= 90 (${rubricSum})`, rubricSum >= 90);

    ext.beforeYouStartPrereqs?.forEach((p, idx) => {
      if (p.remedialLatex) checkKatexStrict(`KaTeX FAC08 ${pid}.prereq[${idx}]`, p.remedialLatex);
    });
    ext.tieredExamples?.forEach((ex, exIdx) => {
      ex.steps.forEach((st, stIdx) => {
        if (st.latex) checkKatexStrict(`KaTeX FAC08 ${pid}.tieredEx[${exIdx}].steps[${stIdx}]`, st.latex);
      });
    });
    ext.interactiveWalkthroughs?.forEach((wt, wtIdx) => {
      wt.steps.forEach((st, stIdx) => {
        if (st.solutionLatex) checkKatexStrict(`KaTeX FAC08 ${pid}.walkthrough[${wtIdx}].steps[${stIdx}]`, st.solutionLatex);
      });
    });
    ext.tieredExercises?.forEach((ex, idx) => {
      if (ex.solutionLatex) checkKatexStrict(`KaTeX FAC08 ${pid}.tieredExercise[${idx}]`, ex.solutionLatex);
    });
    ext.flashcards?.forEach((fc, idx) => {
      if (fc.latex) checkKatexStrict(`KaTeX FAC08 ${pid}.flashcard[${idx}]`, fc.latex);
    });
  }
}

console.log('=== 10. Verifying Civil Engineering Fluid Mechanics (CE-801) Phases 1–8 Complete Integrity ===');
{
  check('CE-801 has 14 structured chapters (FM-01..FM-14)', FLUID_CHAPTERS_14.length === 14, `found ${FLUID_CHAPTERS_14.length}`);
  assertUniqueIds('ce801.chapters', FLUID_CHAPTERS_14.map((c) => c.id));
  check('CE-801 has 10 verified textbooks & 7 university syllabi', FLUID_TEXTBOOK_REFERENCES.length === 10 && FLUID_UNIVERSITY_SYLLABI.length === 7);
  check('CE-801 has 12 live SI simulations & 15 virtual labs', FLUID_SIMULATIONS_12.length === 12 && FLUID_VIRTUAL_LABS_15.length === 15);
  check('CE-801 has 20 categorized SI problems & 3 self-assessment exams (24 Qs)', FLUID_PROBLEM_BANK.length === 20 && FLUID_SELF_ASSESSMENT_EXAMS.length === 3);
  check('CE-801 has 9 official competencies, 6 standards/manuals & 5 software exercises', FLUID_COMPETENCY_OUTCOMES_9.length === 9 && FLUID_OFFICIAL_STANDARDS_AND_GUIDES.length === 6 && FLUID_SOFTWARE_EXERCISES.length === 5);

  for (const ch of FLUID_CHAPTERS_14) {
    check(`CE-801 ${ch.code} linkedLessonId "${ch.linkedLessonId}" resolves`, Boolean(FAC08_WATER_LESSONS[ch.linkedLessonId]));
    checkKatexStrict(`KaTeX CE-801 ${ch.code}.preview`, ch.keyFormulaPreviewLatex);
  }
  for (const [cid, lesson] of Object.entries(FLUIDS_CH01_04_LESSONS)) {
    check(`CE-801 Phase 5 chapter ${cid} resolves in FAC08_WATER_LESSONS`, Boolean(FAC08_WATER_LESSONS[cid]));
    lesson.formulas.forEach((f, idx) => checkKatexStrict(`KaTeX CE-801 ${cid}.f[${idx}]`, f.latex));
  }
  for (const lab of FLUID_VIRTUAL_LABS_15) {
    check(`CE-801 ${lab.id} has synthetic SI dataset`, Boolean(FLUID_VIRTUAL_LAB_DATASETS[lab.id]?.rows?.length >= 4));
  }
  for (const prob of FLUID_PROBLEM_BANK) {
    checkKatexStrict(`KaTeX CE-801 ${prob.code}`, prob.formulaLatex);
  }
  for (const bnd of FLUID_DOWNSTREAM_BOUNDARIES) {
    check(`CE-801 boundary ${bnd.id} targetLessonId "${bnd.targetLessonId}" resolves`, Boolean(FAC08_WATER_LESSONS[bnd.targetLessonId]));
  }
}

console.log(`\nSCHEMA & LINKS SUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} assertions)`);
if (failed > 0) {
  process.exit(1);
}
