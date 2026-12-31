---
name: omran-lessons
description: Use for faculty lessons, curriculum changes, new exercises, missing deep links and shared lesson loaders (درس، دانشکده، تمرین). Resolves real catalog IDs across faculties.
---

# Locate, edit and verify a lesson

Read the [faculty index](../../../src/data/faculties/AGENTS.md) and the affected faculty guide. From the repository root, pass the exact subtopic or lesson IDs to the [tracer](scripts/trace-lesson.mjs).

```sh
node --import tsx --import ./scripts/node_asset_loader.mjs .agents/skills/omran-lessons/scripts/trace-lesson.mjs f1_moments f12_physics1
```

1. The tracer uses the [catalog](../../../src/data/university_faculties.ts), router and [loaders](../../../src/lib/faculty/faculty_lessons_loader.ts). It prints the route, guide and chunk, and checks standard lessons by direct and full loads. A missing ID exits nonzero. Run each suspect deep link alone in a fresh process to avoid a warm cache.
2. Trace the source bank with `rg -n -F 'f12_physics1' src/data/faculties`, substituting your ID. Read the source guide too. fac14 reuses older identifiers. fac13 has a [separate English hub](../../../src/data/faculties/fac13/AGENTS.md) whose exercises need a browser check. The tracer reports hub and non-lesson entries separately.
3. Keep stable lesson, section, exercise, flashcard and media keys. For new content follow [the lesson type](../../../src/data/university_lessons_types.ts). Teach a concrete problem, a prediction, a worked example with units, and a check that distinguishes a plausible misconception. Pair Persian and English explanations and verify the numerical answer independently.
4. For additions or moves, check the chunk map, full loader, prerequisite graph, [light catalog](../../../src/data/home_catalog_lite.ts) and saved links. Verify a cold deep link, faculty navigation and resume after refresh. Check mobile formulas with [omran-ui](../omran-ui/SKILL.md).

Run `npm run test:schema`, `npm run test:ui` and `node --import tsx --test src/data/faculty_consolidation.test.ts src/data/home_catalog_lite.test.ts`. Record the route, source, answer check and any unverified language or interaction.
