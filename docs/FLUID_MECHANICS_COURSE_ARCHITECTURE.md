# Civil Engineering Fluid Mechanics (`CE-801`) — Architecture & Maintainer Guide

Use the [water and environmental engineering guide](../src/data/faculties/fac08/AGENTS.md) for faculty-wide conventions. Keep the CE-801 chapter template and its assessment model for this course.

This document describes the modular, data-driven architecture of **«مکانیک سیالات — ویژه مهندسی عمران» (`CE-801`)** inside Faculty 8 (`fac08` — مهندسی آب و محیط‌زیست) and provides the exact workflow for authoring, validating, and publishing new chapters (Ch. 5–14) without regressions.

---

## 1. Architectural Overview & File Map

| Layer | Path | Purpose |
|---|---|---|
| **Domain Contracts** | `src/data/fluids_course/types.ts` | Strongly typed schemas for chapters, tracks, simulations, virtual labs, textbooks, syllabi, and downstream boundaries |
| **Curriculum & Blueprints** | `src/data/fluids_course/curriculum_map.ts` | Single source of truth for all 14 chapters (`FM-01`..`FM-14`), 3 learning tracks, 10 textbooks, 7 university syllabi, 12 SI simulations, 15 virtual labs, 6 downstream boundaries, and 5 software guides |
| **7-Part Lesson Validator** | `src/data/fluids_course/lesson_template.ts` | Mandatory 7-part chapter template definition, progress calculation (`computeFluidCourseProgress`), and structural validator (`validateSevenPartFluidLesson`) |
| **Published Full Chapters** | `src/data/fluids_course/chapters_01_02_lessons.ts`, `chapters_03_04_lessons.ts`, `chapters_01_04_lessons.ts` | Reference-grade 7-part `StandardUniversityLesson` chapters (`fm_ch01`..`fm_ch04`) registered inside `src/data/faculties/fac08/fac08_water_lessons.ts` |
| **Physics & SI Solvers** | `src/lib/fluids/fluid_mechanics_lab.ts` | Pure deterministic SI engineering solvers (water properties 0–100 °C, hydrostatic gate, buoyancy GM, Bernoulli/Venturi cavitation, CV momentum, Blasius/drag/Stokes/Froude, Colebrook–White/Haaland, EGL/HGL, SI Manning, specific energy & Belanger jump) |
| **Virtual Lab Datasets** | `src/data/fluids_course/virtual_labs_data.ts` | Synthetic SI datasets (`داده آموزشی فرضی`) and Theory-vs-Experiment curves for all 15 lab protocols (`LAB-01`..`LAB-15`) |
| **Assessment & Resource Bank** | `src/data/fluids_course/assessment_and_resources.ts` | 20 categorized SI problems (`PR-01`..`PR-20`), 3 graded self-assessment exams (`EXAM-00`, `EXAM-01`, `EXAM-02` — 24 questions), 9 official competencies, 6 official standards/manuals (strictly separated from textbooks), and 5 software exercises |
| **Assessment & Persistence Engine** | `src/lib/fluids/fluid_assessment_engine.ts` | Pure Persian/Latin numeric parser, SI tolerance evaluator, exam grader, 9-competency dashboard calculator, defensive `localStorage` sanitizer (`sanitizeFluidAssessmentState`), and `STUDY_PROGRESS_EVENT` emitter |
| **UI Course Hub (Code-Split)** | `src/components/water/FluidMechanicsCourseHub.tsx` | 6-tab academic course hub (`سرفصل ۱۴ فصل`, `تمرین و آزمون`, `مسیر پیشرفت`, `آزمایش و شبیه‌سازی`, `مرزبندی هیدرولیک`, `مراجع و ضوابط`) with `React.lazy` code-splitting for heavy sub-panels |
| **Interactive Sub-Panels** | `FluidMechanicsStudio.tsx`, `FluidVirtualLabDeck.tsx`, `FluidPracticeAndExamCenter.tsx`, `FluidProgressAndPathwayPanel.tsx` | 7-tab live SI simulation workbench, 15 virtual labs deck, problem bank & exam center, and mastery/pathway dashboard |
| **Formula Intelligence (IFI)** | `src/lib/formula_intelligence/symbol_knowledge_base.ts` | Curated `hydraulics_water` canonical overviews and symbol definitions preventing cross-domain leakage from structural/steel/concrete faculties |

---

## 2. Scientific & Pedagogical Guardrails (Mandatory)

1. **Strict SI Units**: Every relation, table, solver, and problem uses SI units ($\text{m}$, $\text{kg}$, $\text{s}$, $\text{N}$, $\text{Pa}$, $\text{m}^3/\text{s}$, $\text{W}$). Whenever US Customary textbooks differ (e.g., Manning $1.486$ factor, $\text{slug}$ vs. $\text{lbm}$), add an explicit SI alert.
2. **Never Mix Energy/Pressure Forms**: Keep pressure ($p$, $\text{Pa}$), head ($p/\gamma$, $\text{m}$), energy per unit mass ($p/\rho$, $\text{J/kg}$), and energy per unit weight ($\text{N}\cdot\text{m}/\text{N} = \text{m}$) explicitly distinguished.
3. **Label All Hypothetical Data**: Any synthetic numerical example, problem, or virtual lab table MUST carry `isHypotheticalData: true` and visible **«داده آموزشی فرضی»** labeling. Never present educational numbers as real laboratory measurements.
4. **Separate Textbooks from Standards**: Textbooks belong in `FLUID_TEXTBOOK_REFERENCES`; engineering standards/agency manuals/Iranian national codes belong strictly in `FLUID_OFFICIAL_STANDARDS_AND_GUIDES` with official HTTPS links only.
5. **Respect Course Boundaries**: Keep `CE-801` focused on foundational Civil Fluid Mechanics. Hand off advanced pipe networks (Hardy-Cross, water hammer), erodible channels, USBR stilling basin structural design, and watershed hydrology to their dedicated Faculty 8 lessons (`f8_pipe_hydraulics`, `f8_open_channel`, `f8_hyd_structures`, `f8_hydrology`, `f8_water_supply`).

---

## 3. How to Add a New Full Chapter (Ch. 5–14)

Follow these 6 steps to promote any chapter (`fm_ch05` .. `fm_ch14`) from blueprint to published full lesson:

1. **Create Lesson Data File**: Add e.g. `src/data/fluids_course/chapters_05_06_lessons.ts` exporting `StandardUniversityLesson` entries that satisfy all 7 mandatory parts checked by `validateSevenPartFluidLesson`:
   - Bilingual identity & syllabus mapping (`code`, `titleFa/En`, `prerequisitesFa/En`, `learningObjectivesFa/En`)
   - Physical intuition & civil motivation (`academicExt.beginnerOrientation`, `summaryFa/En`)
   - Rigorous derivation, assumptions, symbols & SI units (`formulas`, `academicExt.formulaDetails`)
   - 4-level worked examples (`conceptual`, `basic`, `intermediate`, `advanced`) with explicit «داده آموزشی فرضی» tags and sanity checks
   - Common student pitfalls (`commonMistakesFa/En`)
   - Practice & self-assessment (`quiz`, `academicExt.tieredExercises`)
   - Summary, glossary, concept map & bilingual references (`glossary`, `academicExt.flashcards`, `academicExt.bibliographyIds`)
2. Update the [faculty 08 aggregate](../src/data/faculties/fac08/fac08_water_lessons.ts) and register the published lessons in `FAC08_CHUNK_LOADERS` and `FAC08_LESSON_TO_CHUNK` in the [runtime loader](../src/lib/faculty/faculty_lessons_loader.ts). Check direct links and the full faculty view.
3. **Update Curriculum Status**: In `src/data/fluids_course/curriculum_map.ts`, flip the chapter's `deliveryStatus` to `'live_lesson'` and set `linkedLessonId` to the new lesson ID (e.g., `'fm_ch05'`).
4. **Verify Formula Intelligence**: Ensure any new canonical LaTeX equation matches a `hydraulics_water` overview in `src/lib/formula_intelligence/symbol_knowledge_base.ts` with zero cross-domain leakage.
5. **Add Analytical Math Verification**: Add independent SI numerical assertions for the chapter's worked examples to `src/data/fluids_course/curriculum_map.test.ts` (and `fluids_qa_audit.test.ts`).
6. **Run All Automated Quality Gates**:
   ```bash
   npx --yes tsx --test src/data/fluids_course/curriculum_map.test.ts \
     src/lib/fluids/fluid_mechanics_lab.test.ts \
     src/lib/fluids/fluid_assessment_engine.test.ts \
     src/data/fluids_course/fluids_qa_audit.test.ts \
     src/lib/formula_intelligence/formula_intelligence.test.ts
   npm run test:schema
   npm run lint
   npm run build
   ```
