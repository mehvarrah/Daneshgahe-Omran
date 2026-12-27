/**
 * React SSR DOM & Math Render Verification Suite.
 * Renders every standalone view, all 16 ChapterStudyGuides, all 16 ChapterSandboxes,
 * and ALL 164 NativeModulePlayer modules using renderToStaticMarkup,
 * verifying zero runtime crashes, zero NaN/undefined leaks, and proper KaTeX math rendering.
 * Run with: npx tsx scripts/verify_ui_render.tsx
 */

import React from 'react';
import { Writable } from 'node:stream';
import { renderToPipeableStream, renderToStaticMarkup } from 'react-dom/server';
import { loadFacultyLessons } from '../src/lib/faculty/faculty_lessons_loader';
import data from '../src/data/mecmovies.json';
import { CHAPTERS_RICH } from '../src/data/chapters/chapters_rich';
import { FA_CHAPTERS, FA_MOVIES } from '../src/data/translations_fa';
import { MechanicsIntroView } from '../src/components/mechanics/MechanicsIntroView';
import { ChapterStudyGuide } from '../src/components/views/ChapterStudyGuide';
import { ChapterSandbox } from '../src/components/views/ChapterSandbox';
import { StressStrainLab } from '../src/components/mechanics/StressStrainLab';
import { AppendicesReference } from '../src/components/views/AppendicesReference';
import { EngineeringCalculatorsView, CALCULATORS } from '../src/components/calculators/EngineeringCalculatorsView';
import { AdvancedTopicsView, ADVANCED_TOPICS } from '../src/components/views/AdvancedTopicsView';
import { SolvedProblemsBank } from '../src/components/views/SolvedProblemsBank';
import { SOLVED_PROBLEMS_BANK } from '../src/data/solved_problems_bank';
import { NativeAssignmentsView } from '../src/components/views/NativeAssignmentsView';
import { NativeModulePlayer } from '../src/components/views/NativeModulePlayer';
import { StructuralAnimationStudio } from '../src/components/structural/StructuralAnimationStudio';
import { CantileverVideoReplica } from '../src/components/mechanics/CantileverVideoReplica';
import { TopicAnimationPlayer, TOPIC_ANIM_META, TopicAnimId } from '../src/components/animations/TopicAnimationPlayer';
import { FacultiesPortalView } from '../src/components/faculty/FacultiesPortalView';
import { ConcreteCoreHub } from '../src/components/concrete/ConcreteCoreHub';
import { ConcreteMaterialsLab } from '../src/components/concrete/ConcreteMaterialsLab';
import { ConcreteMixFreshLab } from '../src/components/concrete/ConcreteMixFreshLab';
import { ConcreteHardenedLab } from '../src/components/concrete/ConcreteHardenedLab';
import { ConcreteExecutionQcLab } from '../src/components/concrete/ConcreteExecutionQcLab';
import { ConcreteDurabilitySpecialLab } from '../src/components/concrete/ConcreteDurabilitySpecialLab';
import { ConcreteRcMembersLab } from '../src/components/concrete/ConcreteRcMembersLab';
import { ConcreteRcAdvancedLab } from '../src/components/concrete/ConcreteRcAdvancedLab';
import { ConcreteAdvancedStudio } from '../src/components/concrete/ConcreteAdvancedStudio';
import { GeotechCoreHub } from '../src/components/geotech/GeotechCoreHub';
import { StructuralCoreHub } from '../src/components/structural/StructuralCoreHub';
import { StructuralIntroSandbox } from '../src/components/structural/StructuralIntroSandbox';
import { DeterminateStructuresLab } from '../src/components/structural/DeterminateStructuresLab';
import { IndeterminateStructuresLab } from '../src/components/structural/IndeterminateStructuresLab';
import { EnergyMethodsLab } from '../src/components/structural/EnergyMethodsLab';
import { MatrixStiffnessLab } from '../src/components/structural/MatrixStiffnessLab';
import { MovingLoadSpecialLab } from '../src/components/mechanics/MovingLoadSpecialLab';
import { StabilityNonlinearLab } from '../src/components/structural/StabilityNonlinearLab';
import { DynamicsSeismicLab } from '../src/components/seismic/DynamicsSeismicLab';
import { FemSoftwareLab } from '../src/components/structural/FemSoftwareLab';
import { CapstoneProjectsLab } from '../src/components/structural/CapstoneProjectsLab';
import { FacultySidebarNav } from '../src/components/faculty/FacultySidebarNav';
import { UniversityLessonView } from '../src/components/lesson/UniversityLessonView';
import { CivilIntroView } from '../src/components/civil-intro/CivilIntroView';
import { UniversityHomeView } from '../src/components/home/UniversityHomeView';
import { UniversityFooter } from '../src/components/home/UniversityFooter';
import { FAC01_STATICS_LESSONS } from '../src/data/faculties/fac01/fac01_statics_lessons';
import { FAC02_STRUCTURAL_LESSONS } from '../src/data/faculties/fac02/fac02_structural_lessons';
import { FAC03_GEOTECH_LESSONS } from '../src/data/faculties/fac03/fac03_geotech_lessons';
import { FAC04_HIGHWAY_LESSONS } from '../src/data/faculties/fac04/fac04_highway_lessons';
import { FAC05_CONCRETE_LESSONS } from '../src/data/faculties/fac05/fac05_concrete_lessons';
import { FAC08_WATER_LESSONS } from '../src/data/faculties/fac08/fac08_water_lessons';
import { WaterCoreHub } from '../src/components/water/WaterCoreHub';
import { UNIVERSITY_FACULTIES } from '../src/data/university_faculties';
import { buildFacultyCurriculum } from '../src/lib/learning/study_progress';
import { RichMathText, TextbookMath } from '../src/components/lesson/TextbookMath';

let passed = 0;
let failed = 0;

function renderSuspendedToHtml(element: React.ReactElement): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const writable = new Writable({
      write(chunk, _encoding, callback) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        callback();
      },
    });
    writable.on('finish', () => resolve(Buffer.concat(chunks).toString('utf8')));
    writable.on('error', reject);

    const { pipe } = renderToPipeableStream(element, {
      onAllReady() {
        pipe(writable);
      },
      onShellError(err) {
        reject(err);
      },
      onError(err) {
        reject(err);
      },
    });
  });
}

const pendingAsyncChecks: Promise<void>[] = [];

function evaluateHtml(label: string, html: string, requireKatex: boolean) {
  if (!html || html.length < 40) {
    failed++;
    console.error(`❌ FAIL: ${label} produced empty markup`);
    return;
  }
  if (/\bNaN\b/.test(html) || /\bundefined\b/.test(html)) {
    failed++;
    console.error(`❌ FAIL: ${label} leaked NaN or undefined in markup`);
    return;
  }
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<annotation[\s\S]*?<\/annotation>/gi, '');
  if (/\$\\[a-zA-Z]+/.test(cleaned) || /\$[A-Za-z0-9_]+\s*=/.test(cleaned)) {
    failed++;
    console.error(`❌ FAIL: ${label} has unrendered raw KaTeX $...$ math string`);
    return;
  }
  if (html.includes('katex-error')) {
    failed++;
    console.error(`❌ FAIL: ${label} produced a KaTeX parse error (.katex-error)`);
    return;
  }
  if (requireKatex && !html.includes('katex')) {
    failed++;
    console.error(`❌ FAIL: ${label} missing expected KaTeX output`);
    return;
  }
  passed++;
}

function checkRender(label: string, element: React.ReactElement, requireKatex = false) {
  try {
    const html = renderToStaticMarkup(element);
    // If synchronous static markup hit a React.lazy Suspense fallback (spinner or pulse skeleton),
    // resolve all lazy boundaries via renderToPipeableStream (onAllReady) so views like
    // Frame2DAnalyzer, ChopraDynamicsStudio, and UniversityLessonView are verified in full.
    if (requireKatex && !html.includes('katex')) {
      pendingAsyncChecks.push(
        renderSuspendedToHtml(element)
          .then((resolvedHtml) => evaluateHtml(label, resolvedHtml, requireKatex))
          .catch((err) => {
            failed++;
            console.error(`❌ FAIL: ${label} threw async SSR exception:`, err);
          })
      );
      return;
    }
    evaluateHtml(label, html, requireKatex);
  } catch (err) {
    failed++;
    console.error(`❌ FAIL: ${label} threw exception:`, err);
  }
}

// Pre-warm async faculty lesson loaders so synchronous renderToStaticMarkup renders full
// faculty lessons inside FacultiesPortalView (matching hydrated browser state).
await Promise.all(['fac01', 'fac02', 'fac03', 'fac04', 'fac05', 'fac08'].map((id) => loadFacultyLessons(id)));

const noop = () => {};
const chapters = (data as any).chapters as {
  id: string;
  num: number | null;
  title: string;
  movies: { file: string; thumb: string; title: string; category: string; comment: string }[];
}[];

// 1. Standalone Core Views
checkRender(
  'MechanicsIntroView (bi)',
  <MechanicsIntroView langMode="bi" onOpenChapter={noop} onOpenChapters={noop} onBackHome={noop} />,
  true
);
checkRender(
  'MechanicsIntroView (fa)',
  <MechanicsIntroView langMode="fa" onOpenChapter={noop} onOpenChapters={noop} onBackHome={noop} />,
  true
);
checkRender(
  'MechanicsIntroView (en)',
  <MechanicsIntroView langMode="en" onOpenChapter={noop} onOpenChapters={noop} onBackHome={noop} />,
  true
);
checkRender('StressStrainLab (bi)', <StressStrainLab langMode="bi" />, true);
checkRender('AppendicesReference deflections (bi)', <AppendicesReference langMode="bi" initialTab="deflections" />, true);
checkRender('AppendicesReference steel_shapes (bi)', <AppendicesReference langMode="bi" initialTab="steel_shapes" />, false);
checkRender('AppendicesReference materials (bi)', <AppendicesReference langMode="bi" initialTab="materials" />, false);
checkRender('AppendicesReference equations (bi)', <AppendicesReference langMode="bi" initialTab="equations" />, true);
checkRender('SolvedProblemsBank (bi)', <SolvedProblemsBank langMode="bi" onOpenChapter={noop} />, true);
for (const scene of ['tension_comp', 'cantilever', 'cross_section', 'material_lab'] as const) {
  checkRender(
    `StructuralAnimationStudio (${scene})`,
    <StructuralAnimationStudio langMode="bi" initialScene={scene} />,
    scene === 'tension_comp' || scene === 'cross_section'
  );
}
checkRender('CantileverVideoReplica (bi)', <CantileverVideoReplica langMode="bi" />, false);
for (const topicId of Object.keys(TOPIC_ANIM_META) as TopicAnimId[]) {
  checkRender(
    `TopicAnimationPlayer (${topicId})`,
    <TopicAnimationPlayer topicId={topicId} langMode="bi" compact />,
    false
  );
}

// 1B. All 15 Calculators + Live Schematics + KaTeX Derivations
for (const calc of CALCULATORS) {
  checkRender(
    `EngineeringCalculatorsView ${calc.id}`,
    <EngineeringCalculatorsView langMode="bi" initialCalcId={calc.id} />,
    true
  );
}

// 1C. All 12 Advanced Topics × 3 Comprehensive Study Tabs (3D Buckling, 3D Fracture, Worked KaTeX Examples & Pitfalls)
for (const adv of ADVANCED_TOPICS) {
  for (const tab of ['lesson', 'example', 'pitfalls'] as const) {
    checkRender(
      `AdvancedTopicsView ${adv.id} (${tab})`,
      <AdvancedTopicsView langMode="bi" initialTopicId={adv.id} initialStudyTab={tab} />,
      true
    );
  }
}

// 1D. All 34 Solved Problems in SOLVED_PROBLEMS_BANK (including Problem 5.2 KaTeX title check)
for (const prob of SOLVED_PROBLEMS_BANK) {
  const defaultValues = Object.fromEntries(prob.params.map((p) => [p.key, p.defaultVal]));
  const solved = prob.solve(defaultValues);
  checkRender(
    `SolvedProblem ${prob.id}`,
    <div>
      <h2><RichMathText text={prob.titleFa} /></h2>
      <p><RichMathText text={prob.statementFa} /></p>
      {solved.steps.map((st, idx) => (
        <div key={idx}>
          <span><RichMathText text={st.titleFa} /></span>
          <TextbookMath expr={st.eq} displayMode size="sm" />
        </div>
      ))}
    </div>,
    true
  );
}

checkRender(
  'NativeAssignmentsView (finalexam tab)',
  <NativeAssignmentsView
    chapters={chapters}
    langMode="bi"
    completedIds={[]}
    activeTab="finalexam"
    onChangeTab={noop}
    onOpenModule={noop}
    onOpenChapter={noop}
    onBackHome={noop}
  />,
  true
);
checkRender(
  'NativeAssignmentsView (solved tab)',
  <NativeAssignmentsView
    chapters={chapters}
    langMode="bi"
    completedIds={[]}
    activeTab="solved"
    onChangeTab={noop}
    onOpenModule={noop}
    onOpenChapter={noop}
    onBackHome={noop}
  />,
  true
);

// 2. All 16 Chapter Study Guides + Sandboxes + ALL 164 NativeModulePlayer Views
for (const ch of chapters) {
  const chTitleFa = FA_CHAPTERS[ch.id] || ch.title;
  const rich = CHAPTERS_RICH[ch.id];
  if (rich) {
    checkRender(`ChapterStudyGuide ${ch.id} (bi)`, <ChapterStudyGuide chapterMeta={rich} langMode="bi" />, true);
    checkRender(`ChapterStudyGuide ${ch.id} (fa)`, <ChapterStudyGuide chapterMeta={rich} langMode="fa" />, true);
    checkRender(`ChapterStudyGuide ${ch.id} (en)`, <ChapterStudyGuide chapterMeta={rich} langMode="en" />, true);
  }
  checkRender(`ChapterSandbox ${ch.id}`, <ChapterSandbox chapterId={ch.id} langMode="bi" />, false);

  ch.movies.forEach((m, idx) => {
    const isDup = ch.id === 'ch12' && idx === 13;
    const modKey = isDup ? 'ch12/m12_14_dup' : `${ch.id}/${m.file}`;
    const faMeta = FA_MOVIES[`${ch.id}/${m.file}`];
    checkRender(
      `NativeModulePlayer ${modKey}`,
      <NativeModulePlayer
        chapterTitleFa={chTitleFa}
        chapterTitleEn={ch.title}
        modKey={modKey}
        titleFa={isDup ? 'M12.14: ترسیم المان تبدیل تنش' : faMeta?.title || m.title}
        titleEn={isDup ? 'M12.14: Stress Element Orientation Sketching' : m.title}
        commentFa={faMeta?.comment || m.comment || ''}
        commentEn={m.comment || ''}
        categoryFa={m.category || 'Concept'}
        categoryEn={m.category || 'Concept'}
        langMode="bi"
        onLangModeChange={noop}
        isCompleted={false}
        onToggleCompleted={noop}
        onMarkCompleted={noop}
        isSaved={false}
        onToggleSaved={noop}
        onBackToChapter={noop}
        onOpenChapters={noop}
        facultyTitleFa="دانشکده مهندسی عمران"
        facultyTitleEn="Civil Engineering Faculty"
        onOpenFaculty={noop}
        moduleIndex={idx}
        totalModulesInChapter={ch.movies.length}
        onSelectAdjacentModule={noop}
        hasPrevModule={idx > 0}
        hasNextModule={idx < ch.movies.length - 1}
        onNextChapter={noop}
      />,
      true
    );
  });
}

// 3. Faculty Sidebar, Faculties Portal (Fac01/Fac02/Fac04) & UniversityLessonView Prev/Next Verification
for (const lm of ['bi', 'fa', 'en'] as const) {
  checkRender(
    `FacultiesPortalView all (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId={null}
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    false
  );
  checkRender(
    `FacultiesPortalView fac01 overview (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac01"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
      onOpenChapter={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac01 lesson (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac01"
      selectedLessonId="f1_vectors"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
      onOpenChapter={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac02 overview (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac02"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `StructuralCoreHub (${lm})`,
    <StructuralCoreHub
      langMode={lm}
      lessonsMap={FAC02_STRUCTURAL_LESSONS}
      onOpenLesson={noop}
      onOpenCalculatorMode={noop}
      onNavigateAsset={noop}
    />,
    true
  );
  checkRender(
    `StructuralIntroSandbox (${lm})`,
    <StructuralIntroSandbox langMode={lm} />,
    false
  );
  for (const dTab of ['beam_nvm', 'truss_2d', 'frame_arch'] as const) {
    checkRender(
      `DeterminateStructuresLab (${dTab}, ${lm})`,
      <DeterminateStructuresLab langMode={lm} defaultTab={dTab} />,
      dTab !== 'beam_nvm'
    );
  }
  for (const iTab of ['force_method', 'slope_deflection_sway', 'hardy_cross_table'] as const) {
    checkRender(
      `IndeterminateStructuresLab (${iTab}, ${lm})`,
      <IndeterminateStructuresLab langMode={lm} defaultTab={iTab} />,
      true
    );
  }
  for (const eTab of ['unit_load_beam_frame', 'truss_unit_load_least_work', 'potential_energy_spring_beam'] as const) {
    checkRender(
      `EnergyMethodsLab (${eTab}, ${lm})`,
      <EnergyMethodsLab langMode={lm} defaultTab={eTab} />,
      eTab === 'potential_energy_spring_beam'
    );
  }
  for (const mTab of ['element_transform', 'global_assembly_solve', 'conditioning_ill_diag'] as const) {
    checkRender(
      `MatrixStiffnessLab (${mTab}, ${lm})`,
      <MatrixStiffnessLab langMode={lm} defaultTab={mTab} />,
      false
    );
  }
  for (const msTab of ['moving_load_il', 'truss_bridge_il', 'arch_cable_3d'] as const) {
    checkRender(
      `MovingLoadSpecialLab (${msTab}, ${lm})`,
      <MovingLoadSpecialLab langMode={lm} defaultTab={msTab} />,
      false
    );
  }
  for (const f2Id of [
    'f2_intro_foundations',
    'f2_prereq_review',
    'f2_det_indet',
    'f2_det_beams_nvm',
    'f2_truss_analysis',
    'f2_frame_analysis',
    'f2_force_method',
    'f2_disp_method',
    'f2_slope_deflection',
    'f2_moment_dist',
    'f2_energy_methods',
    'f2_matrix',
    'f2_stiffness',
    'f2_influence_lines',
    'f2_3d_structures',
  ] as const) {
    checkRender(
      `FacultiesPortalView fac02 lesson ${f2Id} (${lm})`,
      <FacultiesPortalView
        langMode={lm}
        selectedFacultyId="fac02"
        selectedLessonId={f2Id}
        onSelectFaculty={noop}
        onNavigateAsset={noop}
        onOpenAllChapters={noop}
      />,
      true
    );
  }
  checkRender(
    `FacultiesPortalView fac03 overview (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_phase (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_phase"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_classification (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_classification"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_compaction (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_compaction"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_permeability (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_permeability"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_effective_stress (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_effective_stress"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_consolidation (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_consolidation"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_shear_strength (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_shear_strength"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_site_investigation (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_site_investigation"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_lateral_pressure (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_lateral_pressure"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_excavation (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_excavation"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_bearing (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_bearing"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_deep_fdn (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_deep_fdn"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_slope_stability (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_slope_stability"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_seismic_liquefaction (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_seismic_liquefaction"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac03 lesson f3_software_capstone (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac03"
      selectedLessonId="f3_software_capstone"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `GeotechCoreHub (${lm})`,
    <GeotechCoreHub
      langMode={lm}
      lessonsMap={FAC03_GEOTECH_LESSONS}
      onOpenLesson={noop}
      onOpenCalculatorMode={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac04 lesson (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac04"
      selectedLessonId="f4_machinery"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  checkRender(
    `ConcreteCoreHub (${lm})`,
    <ConcreteCoreHub
      langMode={lm}
      lessonsMap={FAC05_CONCRETE_LESSONS}
      onOpenLesson={noop}
      onOpenCalculatorMode={noop}
      onNavigateAsset={noop}
    />,
    true
  );
  checkRender(
    `FacultiesPortalView fac05 overview (${lm})`,
    <FacultiesPortalView
      langMode={lm}
      selectedFacultyId="fac05"
      onSelectFaculty={noop}
      onNavigateAsset={noop}
      onOpenAllChapters={noop}
    />,
    true
  );
  for (const tab of ['gradation', 'sg_moisture', 'bogue_hydration'] as const) {
    checkRender(
      `ConcreteMaterialsLab ${tab} (${lm})`,
      <ConcreteMaterialsLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
  for (const tab of ['mix_design_aci211', 'slump_workability', 'admixture_scm'] as const) {
    checkRender(
      `ConcreteMixFreshLab ${tab} (${lm})`,
      <ConcreteMixFreshLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
  for (const tab of ['compression_c39', 'stress_strain', 'creep_ndt'] as const) {
    checkRender(
      `ConcreteHardenedLab ${tab} (${lm})`,
      <ConcreteHardenedLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
  for (const tab of ['weather_evap', 'curing_maturity', 'qc_aci214'] as const) {
    checkRender(
      `ConcreteExecutionQcLab ${tab} (${lm})`,
      <ConcreteExecutionQcLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
  for (const tab of ['durability_service_life', 'scc_flow_lab9', 'special_carbon_mass'] as const) {
    checkRender(
      `ConcreteDurabilitySpecialLab ${tab} (${lm})`,
      <ConcreteDurabilitySpecialLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
  for (const tab of [
    'rc_flexure_lab11',
    'rc_shear_torsion_lab12',
    'rc_column_pm_lab13',
    'rc_slab_punching_lab14',
    'rc_anchorage_lab15',
    'rc_serviceability_lab16',
    'rc_footing_lab17',
  ] as const) {
    checkRender(
      `ConcreteRcMembersLab ${tab} (${lm})`,
      <ConcreteRcMembersLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
  for (const tab of [
    'rc_smf_joint_lab18',
    'rc_wall_boundary_lab18',
    'rc_corbel_precast_lab18',
    'rc_prestress_bridge_lab19',
  ] as const) {
    checkRender(
      `ConcreteRcAdvancedLab ${tab} (${lm})`,
      <ConcreteRcAdvancedLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
  for (const tab of [
    'rc_nonlinear_pushover',
    'rc_retrofit_frp_jacketing',
    'rc_software_audit',
    'rc_capstone_projects',
  ] as const) {
    checkRender(
      `ConcreteAdvancedStudio ${tab} (${lm})`,
      <ConcreteAdvancedStudio langMode={lm} defaultTab={tab} />,
      false
    );
  }
}

for (const lid of [
  'f5_cement_agg',
  'f5_hydration_chem',
  'f5_aggregates_water',
  'f5_admixtures_scms',
  'f5_mix_design',
  'f5_fresh_concrete',
  'f5_microstructure_itz',
  'f5_hardened_mech',
  'f5_concrete_lab_ndt',
  'f5_production_weather',
  'f5_consolidation_curing',
  'f5_qc_statistics',
  'f5_durability_corrosion',
  'f5_cracking_pathology',
  'f5_scc_hpc_frc',
  'f5_special_sustainable_conc',
] as const) {
  checkRender(
    `UniversityLessonView Concrete Track A ${lid} (bi)`,
    <UniversityLessonView
      lesson={FAC05_CONCRETE_LESSONS[lid]}
      langMode="bi"
      onBackToFaculty={noop}
      facultyTitleFa="مهندسی بتن و بتن‌آرمه"
      facultyTitleEn="Concrete Technology & Reinforced Concrete"
    />,
    true
  );
}
for (const lid of ['f5_production_weather', 'f5_consolidation_curing', 'f5_qc_statistics'] as const) {
  for (const lm of ['fa', 'en'] as const) {
    checkRender(
      `UniversityLessonView Concrete Phase 6 ${lid} (${lm})`,
      <UniversityLessonView
        lesson={FAC05_CONCRETE_LESSONS[lid]}
        langMode={lm}
        onBackToFaculty={noop}
        facultyTitleFa="مهندسی بتن و بتن‌آرمه"
        facultyTitleEn="Concrete Technology & Reinforced Concrete"
      />,
      true
    );
  }
}
for (const lid of [
  'f5_rc_behavior',
  'f5_beam_design',
  'f5_shear_torsion',
  'f5_serviceability',
  'f5_anchorage',
  'f5_col_design',
  'f5_slab_design',
  'f5_footing',
] as const) {
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `UniversityLessonView Concrete Phase 8 Track B ${lid} (${lm})`,
      <UniversityLessonView
        lesson={FAC05_CONCRETE_LESSONS[lid]}
        langMode={lm}
        onBackToFaculty={noop}
        facultyTitleFa="مهندسی بتن و بتن‌آرمه"
        facultyTitleEn="Concrete Technology & Reinforced Concrete"
      />,
      true
    );
  }
}
for (const lid of [
  'f5_shear_wall',
  'f5_seismic_smf',
  'f5_precast_tall',
  'f5_prestressed',
] as const) {
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `UniversityLessonView Concrete Phase 9 Track B ${lid} (${lm})`,
      <UniversityLessonView
        lesson={FAC05_CONCRETE_LESSONS[lid]}
        langMode={lm}
        onBackToFaculty={noop}
        facultyTitleFa="مهندسی بتن و بتن‌آرمه"
        facultyTitleEn="Concrete Technology & Reinforced Concrete"
      />,
      true
    );
  }
}
for (const lid of [
  'f5_nonlinear_fem_software',
  'f5_assessment_retrofit_capstone',
] as const) {
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `UniversityLessonView Concrete Phase 10 Track B ${lid} (${lm})`,
      <UniversityLessonView
        lesson={FAC05_CONCRETE_LESSONS[lid]}
        langMode={lm}
        onBackToFaculty={noop}
        facultyTitleFa="مهندسی بتن و بتن‌آرمه"
        facultyTitleEn="Concrete Technology & Reinforced Concrete"
      />,
      true
    );
  }
}

const fac05 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac05')!;
const fac05Nodes = buildFacultyCurriculum('fac05', FAC05_CONCRETE_LESSONS);
checkRender(
  'FacultySidebarNav (fac05 dual-track)',
  <FacultySidebarNav
    langMode="bi"
    activeFaculty={fac05}
    nodes={fac05Nodes}
    activeNodeKey="lesson:f5_cement_agg"
    completedLessonIds={['f5_cement_agg', 'f5_beam_design']}
    completedModuleKeys={[]}
    onSelectFaculty={noop}
    onSelectOverview={noop}
    onSelectNode={noop}
  />,
  false
);

const fac01 = UNIVERSITY_FACULTIES.find((f) => f.id === 'fac01')!;
const fac01Nodes = buildFacultyCurriculum('fac01', { ...FAC01_STATICS_LESSONS, ...FAC04_HIGHWAY_LESSONS });
checkRender(
  'FacultySidebarNav (fac01)',
  <FacultySidebarNav
    langMode="bi"
    activeFaculty={fac01}
    nodes={fac01Nodes}
    activeNodeKey="chapter:ch01"
    completedLessonIds={['f1_vectors']}
    completedModuleKeys={[]}
    onSelectFaculty={noop}
    onSelectOverview={noop}
    onSelectNode={noop}
  />,
  false
);

const firstFac01Lesson = Object.values(FAC01_STATICS_LESSONS)[0];
checkRender(
  'UniversityLessonView with Prev/Next Nodes',
  <UniversityLessonView
    lesson={firstFac01Lesson}
    langMode="bi"
    onBackToFaculty={noop}
    facultyTitleFa={fac01.titleFa}
    facultyTitleEn={fac01.titleEn}
    curriculumPositionLabel="بخش ۱ از ۲۴"
    prevNode={null}
    nextNode={fac01Nodes[1] || null}
    onNavigateNode={noop}
    onOpenMobileOutline={noop}
  />,
  true
);

for (const lm of ['bi', 'fa', 'en'] as const) {
  checkRender(
    `CivilIntroView (${lm})`,
    <CivilIntroView langMode={lm} onBackHome={noop} onOpenFaculty={noop} onOpenMechanicsIntro={noop} />
  );
  checkRender(
    `UniversityHomeView (${lm})`,
    <UniversityHomeView
      onOpenJourney={noop}
      langMode={lm}
      heroAnimPhase={0.35}
      chapters={[
        {
          id: 'ch01',
          num: 1,
          faShort: 'تنش',
          enShort: 'Stress',
          done: 2,
          total: 10,
        },
      ]}
      totalModulesCount={164}
      onOpenFaculties={noop}
      onOpenCivilIntro={noop}
      onOpenIntro={noop}
      onOpenChaptersOverview={noop}
      onOpenChapter={noop}
      onOpenCalculators={noop}
      onOpenAnimations={noop}
      onOpenAppendices={noop}
      onOpenAssignments={noop}
      onOpenAdvanced={noop}
    />,
    true
  );
}

// Phase 9 Verification: StabilityNonlinearLab (3 tabs x bi/fa/en) & SA-310 / SA-320 lessons
for (const tab of ['buckling_euler', 'p_delta_frame', 'nonlinear_pushover'] as const) {
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `StabilityNonlinearLab ${tab} (${lm})`,
      <StabilityNonlinearLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
}

for (const lid of ['f2_stability_buckling', 'f2_nonlinear_analysis'] as const) {
  const lessonObj = FAC02_STRUCTURAL_LESSONS[lid];
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `Phase9 Lesson ${lid} (${lm})`,
      <UniversityLessonView
        lesson={lessonObj}
        langMode={lm}
        onBackToFaculty={noop}
        facultyTitleFa="تحلیل سازه"
        facultyTitleEn="Structural Analysis"
      />,
      true
    );
  }
}

// Phase 10 Verification: DynamicsSeismicLab (3 tabs x bi/fa/en) & SA-401 / SA-402 lessons
for (const tab of ['sdof_freq_damping', 'mdof_modal_rayleigh', 'spectrum_newmark'] as const) {
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `DynamicsSeismicLab ${tab} (${lm})`,
      <DynamicsSeismicLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
}

for (const lid of ['f2_structural_dynamics', 'f2_seismic_analysis'] as const) {
  const lessonObj = FAC02_STRUCTURAL_LESSONS[lid];
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `Phase10 Lesson ${lid} (${lm})`,
      <UniversityLessonView
        lesson={lessonObj}
        langMode={lm}
        onBackToFaculty={noop}
        facultyTitleFa="تحلیل سازه"
        facultyTitleEn="Structural Analysis"
      />,
      true
    );
  }
}

// Phase 11 Verification: FemSoftwareLab (3 tabs x bi/fa/en) & SA-410 / SA-412 lessons
for (const tab of ['fem_bar_shapes', 'fem_beam_convergence', 'software_workflow_audit'] as const) {
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `FemSoftwareLab ${tab} (${lm})`,
      <FemSoftwareLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
}

for (const lid of ['f2_fem_basics', 'f2_software_workflows'] as const) {
  const lessonObj = FAC02_STRUCTURAL_LESSONS[lid];
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `Phase11 Lesson ${lid} (${lm})`,
      <UniversityLessonView
        lesson={lessonObj}
        langMode={lm}
        onBackToFaculty={noop}
        facultyTitleFa="تحلیل سازه"
        facultyTitleEn="Structural Analysis"
      />,
      true
    );
  }
}

// Phase 12 Verification: CapstoneProjectsLab (3 tabs x bi/fa/en) & SA-420 lesson
for (const tab of ['hand_vs_matrix_audit', 'eleven_capstones_studio', 'qa_report_builder'] as const) {
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `CapstoneProjectsLab ${tab} (${lm})`,
      <CapstoneProjectsLab langMode={lm} defaultTab={tab} />,
      false
    );
  }
}

{
  const capstoneLesson = FAC02_STRUCTURAL_LESSONS['f2_capstone_projects'];
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `Phase12 Lesson f2_capstone_projects (${lm})`,
      <UniversityLessonView
        lesson={capstoneLesson}
        langMode={lm}
        onBackToFaculty={noop}
        facultyTitleFa="تحلیل سازه"
        facultyTitleEn="Structural Analysis"
      />,
      true
    );
  }
}

// Concrete Faculty (fac05) Phase 11–12 Verification: ALL 7 ConcreteCoreHub Tabs (bi/fa/en)
for (const tab of ['orientation', 'roadmap', 'bridges', 'labs', 'glossary', 'library', 'study'] as const) {
  const requireKatex = tab === 'orientation' || tab === 'bridges' || tab === 'glossary' || tab === 'library';
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `ConcreteCoreHub ${tab} (${lm})`,
      <ConcreteCoreHub
        langMode={lm}
        lessonsMap={FAC05_CONCRETE_LESSONS}
        onOpenLesson={noop}
        onOpenCalculatorMode={noop}
        onNavigateAsset={noop}
        initialTab={tab}
      />,
      requireKatex
    );
  }
}

// Water & Environmental Faculty (fac08) Phase 2 Verification: ALL 7 WaterCoreHub Tabs (bi/fa/en)
for (const tab of ['orientation', 'roadmap', 'bridges', 'labs', 'glossary', 'library', 'study'] as const) {
  const requireKatex = tab === 'orientation' || tab === 'glossary';
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `WaterCoreHub ${tab} (${lm})`,
      <WaterCoreHub
        langMode={lm}
        lessonsMap={FAC08_WATER_LESSONS}
        onOpenLesson={noop}
        onOpenCrossFacultyLesson={noop}
        onOpenCalculatorMode={noop}
        onNavigateAsset={noop}
        initialTab={tab}
      />,
      requireKatex
    );
  }
}

checkRender(
  'FacultiesPortalView fac08 overview (bi)',
  <FacultiesPortalView
    langMode="bi"
    selectedFacultyId="fac08"
    onSelectFaculty={noop}
    onNavigateAsset={noop}
    onOpenAllChapters={noop}
  />,
  true
);

for (const lid of [
  'f8_water_zero',
  'f8_fluids',
  'f8_hydraulics',
  'f8_open_channel',
  'f8_water_treat',
  'f8_sediment_river',
  'f8_groundwater_iwrm',
  'f8_env_eco',
  'f8_software_capstone',
] as const) {
  for (const lm of ['bi', 'fa', 'en'] as const) {
    checkRender(
      `UniversityLessonView fac08 Phase 4 ${lid} (${lm})`,
      <UniversityLessonView
        lesson={FAC08_WATER_LESSONS[lid]}
        langMode={lm}
        onBackToFaculty={noop}
        onNavigateCrossFacultyLesson={noop}
        facultyTitleFa="مهندسی آب و محیط‌زیست"
        facultyTitleEn="Water Resources & Environmental Engineering"
      />,
      true
    );
  }
}

if (pendingAsyncChecks.length > 0) {
  await Promise.all(pendingAsyncChecks);
}

for (const lm of ['bi', 'fa', 'en'] as const) {
  for (const th of ['light', 'dark'] as const) {
    checkRender(
      `UniversityFooter (${lm}, ${th})`,
      <UniversityFooter
        langMode={lm}
        theme={th}
        activeView="home"
        completedCount={12}
        savedCount={4}
        onLangModeChange={noop}
        onToggleTheme={noop}
        onOpenSearch={noop}
        onOpenHome={noop}
        onOpenFaculties={noop}
        onPrefetchFaculty={noop}
        onOpenCalculators={noop}
        onOpenAnimations={noop}
        onOpenChaptersOverview={noop}
        onOpenCivilIntro={noop}
        onOpenIntro={noop}
        onOpenAppendices={noop}
        onOpenAssignments={noop}
        onOpenAdvanced={noop}
        onOpenSaved={noop}
        onExportProgress={noop}
      />,
      false
    );
  }
}

console.log(`\nREACT DOM/SSR VERIFICATION SUMMARY: ${passed} passed, ${failed} failed (total ${passed + failed} views)`);
if (failed > 0) {
  process.exit(1);
}
