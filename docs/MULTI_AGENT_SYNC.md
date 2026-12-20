# Multi-Agent Sync & Engineering Handoff Board

> **Purpose:** Single source of truth for coordinating parallel development on **Daneshkade Omran (دانشگاه عمران)** across multiple coding agents (e.g., Platform/Roadmap Agent and 3D Labs/Animations Agent).
>
> **How to use this file:**
> 1. Read **Section 1 (Completed Work)** and **Section 2 (Active Queue)** before making changes.
> 2. Stick to your lane in **Section 3** whenever possible to avoid merge conflicts.
> 3. Follow **Section 4** when adding new 3D labs/animations so all CI guards pass immediately.
> 4. Append a short entry to **Section 5 (Handoff Log)** before pushing to GitHub.

---

## 1. Completed & Locked Work (Platform & Roadmap Lane)

| Roadmap ID | Scope | Key Files Touched | Automated Guard / Test |
|---|---|---|---|
| **Hotfix** | Fixed dynamic import chunk fetch failures (`FacultiesPortalView.tsx` & lazy views) with exponential retry, `vite:preloadError`, and Vite `optimizeDeps` | `src/platform/lazy_import.ts`, `src/platform/lazy_import.test.ts`, `src/main.tsx`, `vite.config.ts`, `src/app/lazy_views.tsx`, `src/components/soil-lab/SoilLabLauncher.tsx` | `lazy_import.test.ts`, `architecture_boundaries.test.ts` |
| **RM-01 & RM-12** | Unified canonical platform statistics (`13` faculties, `164` Mechanics modules, `28` SI solvers, `15` Math labs, `8`-station 3D Soil Lab, `19` 3D Steel Connections) across UI and metadata | `src/data/home_catalog_lite.ts`, `src/data/home_catalog_lite.test.ts`, `src/components/UniversityHomeView.tsx`, `index.html`, `public/llms.txt` | `home_catalog_lite.test.ts` |
| **RM-02** | Added WCAG 2.4.1 hash-safe keyboard **Skip to Main Content** link (`پرش به محتوای اصلی`) with `scroll-mt-24` clearance below sticky header | `src/App.tsx` | Verified in Chromium (`Tab` + `Enter`, zero hash mutation) |
| **RM-11** | Added `renderer.renderLists.dispose()` and local `<ErrorBoundary>` wrapper around `<SoilLab />` | `src/components/soil-lab/scene.ts`, `src/components/soil-lab/SoilLabLauncher.tsx` | `phase3_webgl_lifecycle.test.ts` |
| **RM-03** | Unified Three.js WebGL lifecycle across **all** 3D viewers (`touchAction='none'`, `ResizeObserver`, `renderLists.dispose()`, `prefersReducedMotion()` default playback) | `src/platform/webgl_lifecycle.ts`, `src/components/StructuralAnimationStudio.tsx`, `src/components/Advanced3DViewer.tsx`, `src/components/CantileverVideoReplica.tsx`, `src/components/Chopra3DViewport.tsx`, `src/components/soil-lab/scene.ts` | `phase3_webgl_lifecycle.test.ts` (scans every `WebGLRenderer` in `src/`) |
| **RM-09 & RM-05 (Part 1)** | Added `public/sitemap.xml`, `Sitemap:` in `public/robots.txt`, `<link rel="canonical">` + dynamic `og:url`/`canonical` sync, and removed eager external `fonts.googleapis.com` requests in `index.html` (100% self-hosted `Vazirmatn-Variable.woff2` on boot) | `public/sitemap.xml`, `public/robots.txt`, `index.html`, `src/App.tsx`, `src/platform/seo_crawler_readiness.test.ts` | `seo_crawler_readiness.test.ts` |
| **RM-04** | Refined Home hero CTA focal hierarchy (single primary blue CTA + subtle secondary shortcut bar) and added dedicated 4-card **«از اینجا شروع کنید» (Start Here)** newcomer section wired to Pre-Ch. 0, Frame 2D FEM, 3D Soil Mechanics Lab (`fac03`), and 3D Mechanics/Steel Studio | `src/data/home_start_here.ts`, `src/data/home_catalog_lite.test.ts`, `src/components/UniversityHomeView.tsx` | `home_catalog_lite.test.ts` |
| **RM-06** | Added 5 independent textbook numerical benchmark & boundary-case `node:test` suites (32 tests) for core engineering solvers with explicit SI units, standards, and sign conventions (`frame2d_engine`, `concrete_calculator`, `steel_calculator`, `geotech_calculator`, `seismic_calculator`) | `src/lib/structural/frame2d_engine.benchmark.test.ts`, `src/lib/concrete/concrete_calculator.benchmark.test.ts`, `src/lib/steel/steel_calculator.benchmark.test.ts`, `src/lib/civil_calculators/geotech_calculator.benchmark.test.ts`, `src/lib/chopra/seismic_calculator.benchmark.test.ts` | `npm run test:unit` (all 5 benchmark suites run automatically) |
| **RM-07 & RM-10** | Standardized trilingual display policy (`fa` / `bi` / `en`) via `src/platform/bilingual.ts` and `<BilingualSubtitle />` (`dir="ltr" lang="en"` + deduplication + switcher tooltips), and published comprehensive `docs/ATTRIBUTION_AND_LICENSES.md` | `src/platform/bilingual.ts`, `src/platform/bilingual.test.ts`, `src/components/BilingualSubtitle.tsx`, `src/App.tsx`, `src/app/AppHeader.tsx`, `src/components/UniversityHomeView.tsx`, `src/components/UniversityFooter.tsx`, `src/components/university-glass/UniversityGlassTabs.tsx`, `docs/ATTRIBUTION_AND_LICENSES.md` | `bilingual.test.ts` |
| **RM-05 (Part 2) & RM-08** | Migrated SPA navigation to clean History API URLs (`/`, `/faculties`, `/faculty/fac01?lesson=...`, `/calculators/frame_2d`, `/animations`, `/chapters`, `/ch01`, `/civil-intro`, `/solved`, `/player/...`) with automatic `#hash` backward compatibility & `replaceState` canonicalization, `/sitemap.xml` Express route + full clean-URL sitemap & SSR links, fixed `fac12` readiness (`partial` → `active`), centralized `HOME_FACULTY_CLUSTERS`, and added canonical 13-faculty integrity guards | `src/lib/hash_route.ts`, `src/App.tsx`, `server.ts`, `public/sitemap.xml`, `index.html`, `scripts/verify_browser_e2e.mjs`, `src/data/university_faculties.ts`, `src/data/faculty_foundations.ts`, `src/data/home_catalog_lite.ts`, `src/components/UniversityHomeView.tsx`, `src/lib/phase1_routing_and_loader.test.ts`, `src/data/faculty_consolidation.test.ts` | `phase1_routing_and_loader.test.ts`, `faculty_consolidation.test.ts`, `seo_crawler_readiness.test.ts` |
| **Audit Stage 2 (Ext.)** | Extended analytical solver benchmarks to **Beams/Beam48, Mohr's Circle, Pressure Vessels, Combined Loading, Euler-Johnson Buckling & Pipe/Open-Channel/Hardy-Cross/Streeter-Phelps Hydraulics**, and fixed two real solver defects: (1) interior peak shear & moment extrema in `calcBeamReactions` under opposing-sign `P` & `w`, and (2) path-independent signed head drop `H_A - H_F` in `solveHardyCrossTwoLoop` + exact laminar `64/Re` in `pipe_hydraulics` | `src/lib/mechanics/mechanics_calculators.ts`, `src/lib/fluids/water_env_calculator.ts`, `src/lib/mechanics/mechanics_beam_mohr.benchmark.test.ts`, `src/lib/fluids/water_env_calculator.benchmark.test.ts` | `mechanics_beam_mohr.benchmark.test.ts`, `water_env_calculator.benchmark.test.ts`, `verify_calculators.ts` (990/990) |
| **Audit Stage 3** | Built canonical acyclic 13-faculty prerequisite DAG & 16-chapter bridge registry (`FACULTY_CURRICULUM_GRAPH`, `getNextFaculties`, `hasCurriculumCycle`, `CHAPTER_CURRICULUM_LINKS`), wired clickable **Prerequisites & Next-Step Progression Strip** into `FacultiesPortalView.tsx`, and guarded all 284 full lessons for depth, bilingual prerequisites, textbook citations, exercises, and valid calculator links | `src/data/curriculum_graph.ts`, `src/data/curriculum_graph.test.ts`, `src/components/FacultiesPortalView.tsx` | `curriculum_graph.test.ts` (390/390 unit tests) |
| **Audit Stage 4** | Upgraded Learning UX & mobile readability: added Persian/Arabic/ZWNJ/digit search normalization + category filter tabs + keyboard (`↑↓/Enter/Esc`) navigation & quick suggestions in `GlobalSearchModal.tsx`; unified bookmarked university lessons, study notes & modules in `SavedLibraryView.tsx` with true combined saved counts; expanded JSON backup export/import (`schemaVersion=1`) to preserve full lesson progress, bookmarks, notes, math mastery, reader bookmarks & English state; eliminated all 18 left-edge-clipping `flex justify-center overflow-x-auto` formula containers via `.formula-scroll-box` and hardened mobile unit tables via `.table-scroll-box` | `src/platform/search_normalize.ts`, `src/platform/safe_storage.ts`, `src/data/home_catalog_lite.ts`, `src/components/GlobalSearchModal.tsx`, `src/app/views/SavedLibraryView.tsx`, `src/App.tsx`, `src/index.css`, `src/components/UniversityLessonView.tsx`, `src/components/AdvancedTopicsView.tsx`, `src/components/InteractiveStepTutor.tsx`, `src/components/Frame2DAnalyzer.tsx`, `src/components/NativeAssignmentsView.tsx`, `src/components/HighwayCoreHub.tsx`, `src/components/EngineeringCalculatorsView.tsx`, `src/components/AppendicesReference.tsx`, `src/components/GeotechCoreHub.tsx`, `src/platform/learning_ux_stage4.test.ts` | `learning_ux_stage4.test.ts` (394/394 unit tests) |

**Current Baseline Status:** `npm run test:unit` **394/394 passing**, `verify_calculators.ts` **990/990 passing**, `npm run lint` **0 errors**, `npm run build` **clean**.

---

## 2. Upcoming Queue (Platform & Roadmap Lane)

Core roadmap items (**RM-01 through RM-12**), **Audit Stage 2**, **Audit Stage 3**, and **Audit Stage 4** are complete. Remaining future stages from Section 7 of the audit prompt (in execution order):

1. **Future Step 4 — Audit Stage 5 (NEXT UP):** Real performance & Three.js profiling pass (actual Chromium LCP/CLS/FPS/memory measurements + chunk-size optimization).
2. **Future Step 5 — Audit Stage 6 & Final:** Full-site keyboard/screen-reader accessibility & Light/Dark/Sepia contrast audit + prioritized long-term execution plan.

---

## 3. Parallel Lane Ownership (Conflict-Avoidance Map)

To let both agents work at full speed with minimal merge conflicts:

| Lane | Primary Directories / Files | Notes |
|---|---|---|
| **Lane A — 3D Labs, Animations & Visual Assets** *(Soil Lab, Steel 3D Connections, new 3D labs, Omran-C)* | `src/components/soil-lab/**`<br>`src/lib/soil_lab/**`<br>`src/lib/steel_connections_3d/**`<br>`src/components/SteelConnections3DLab.tsx`<br>`public/images/omran-c/**`<br>Any new `src/components/<new-3d-lab>/` & `src/lib/<new-3d-lab>/` | Keep new 3D labs self-contained in their own folder + expose a single `<Launcher />` component wired via `lazyWithRetry`. |
| **Lane B — Platform, Shell, Home UX, SEO & Solver Verification** *(Roadmap RM-01..RM-12)* | `src/App.tsx`, `src/main.tsx`<br>`src/platform/**`<br>`src/components/UniversityHomeView.tsx`<br>`index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`<br>`src/data/home_catalog_lite.ts`<br>New benchmark tests `src/lib/**/*.benchmark.test.ts` | Avoid refactoring internals of `soil-lab/` or `steel_connections_3d/` unless fixing a build/lifecycle regression (and log it below if touched). |
| **Shared Touchpoints** *(Coordinate carefully)* | `src/components/GeotechCoreHub.tsx`<br>`src/components/SteelCoreHub.tsx`<br>`src/components/FacultiesPortalView.tsx`<br>`src/platform/phase5_assets_and_images.test.ts` | Keep diffs small and localized; note any changes in Section 5. |

---

## 4. Contract Checklist When Adding or Upgrading 3D Animations / Labs

If Lane A adds a new 3D lab, station, connection, or WebP asset, make sure to check these 5 items so CI stays green:

1. **WebGL Lifecycle Guard (`phase3_webgl_lifecycle.test.ts`):**
   - Set `canvas.style.touchAction = 'none'` (or call `configureInteractiveWebGLCanvas(renderer.domElement)` from `src/platform/webgl_lifecycle.ts`).
   - Observe container resizes with `ResizeObserver` (or `attachViewportResizeObserver`).
   - Call `renderer.renderLists.dispose()` before `renderer.dispose()` on cleanup (or `disposeWebGLRenderer(renderer)`).
   - Respect reduced motion (`!prefersReducedMotion()`) for auto-running loops.
2. **Error & Chunk Resilience:**
   - Lazy-load heavy Three.js components using `lazyWithRetry(() => import('./My3DLab'))` from `src/platform/lazy_import.ts` (never import from `src/app/*`).
   - Wrap interactive 3D modals/canvases inside `<ErrorBoundary>` (`src/components/ErrorBoundary.tsx`).
3. **Count Parity (`home_catalog_lite.test.ts`):**
   - If `stations.length` in `src/lib/soil_lab/experiments.ts` or `STEEL_CONNECTIONS_CATALOG.length` in `src/lib/steel_connections_3d/catalog.ts` changes, update `HOME_SOIL_3D_STATIONS_COUNT` / `HOME_STEEL_3D_CONNECTIONS_COUNT` in `src/data/home_catalog_lite.ts` and the matching numbers in `index.html` and `public/llms.txt`.
4. **Asset Guard (`phase5_assets_and_images.test.ts`):**
   - Only commit `.webp` / `.avif` raster images (no `.jpg`/`.jpeg`). If adding new `.webp` files under `public/images/` or `src/assets/images/`, update the expected counts in `src/platform/phase5_assets_and_images.test.ts`.
5. **CSS Guard (`phase7_css_and_motion.test.ts`):**
   - Never use `transition-all` in Tailwind classes; use explicit properties (`transition-colors`, `transition-transform`, etc.).

---

## 5. Handoff Log (Newest First)

### 2026-12-20 — Codex, Lane B — Browser checks for Frame 2D
- Updated `scripts/verify_browser_e2e.mjs` to open the calculator picker, pin first-order results, compare all four peaks against P-Δ, inspect convergence and ΣMz, and locate the report in Project.
- Refreshed header selectors and mobile calculator readiness checks. The browser now visits deferred examples and references and waits for lazy figures in the live document before checking them. No changes to the site header, lesson content or image assets. All 79 browser checks passed on a fresh production build in Chromium.

### 2026-12-20 — Codex, Lane B — Frame 2D result comparison and troubleshooting
- Updated `Frame2DAnalyzer.tsx`, `frame-workspace.css` and `frame2d/`. Students can pin a reference in Results, adjust loads (including ×2), sections, supports or analysis mode, and compare displacement and |M|, |V|, |N| peaks. Changes are signed, with percentages omitted for zero references. Restoring is one undoable edit. References stay in memory and clear when resetting, switching or closing a project.
- Added guidance for isolated nodes, disconnected parts, insufficient restraints, parallel reactions and free rotation. The checks run after a failed solve and do not certify internal stability. In fullscreen the first point of a new member no longer resizes the grid. `frame2d_checks.ts` and `frame2d_report.ts` distinguish first-order residual checks from P-Δ convergence and show both force residuals and moment with units. No changes to solver math, routes or storage format. Platform audit queue unchanged.
- Lint, 424 unit tests including eight new regressions, 990 calculator assertions, 841 SSR checks and production build passed. Existing image URL and large chunk warnings remain. Chromium at 320, 390 and 1360 px covered bilingual comparisons, dark mode, restore/undo, P-Δ and model switching. Fullscreen touch tests built a 3 m beam from scratch, followed the support hints and checked a centered 20 kN load (15 kN·m peak moment, 10 kN shear, 1.45 mm displacement).

### 2026-12-20 — Codex, Lane B — Frame 2D component split and workspace cleanup
- Reduced `Frame2DAnalyzer.tsx` from 9,463 to 62 lines. Moved canvas layers, tools, editors, interactions, model history, results and tests into `src/components/frame2d/`. Updated `FrameWorkspace.tsx`, `frame-workspace.css`, `EngineeringCalculatorsView.tsx` and `MobileLabPicker.tsx` to share navigation across mobile, desktop and fullscreen. Diagrams, editing, analysis steps and results open on demand.
- Fixed reset for imported and generated models, grouped drag and number edits for undo, supported Persian and Arabic digits, and corrected keyboard focus, touch navigation, camera fit and save messages. No solver, storage format or route changes. Platform audit queue unchanged.
- Lint, 416 unit tests including five new regressions, 990 calculator assertions, 841 SSR checks and production build passed. Chromium checks at 320–1340 px covered touch drawing, fullscreen, rotation, P-Δ, import/reset, export and draft recovery. A simply supported beam with a centered 20 kN load gave 10 kN at each support. Existing image URL and bundle size warnings remain.

### 2026-12-20 — Codex, Lanes A/B — University UI/UX phase 9 (Frame 2D and mobile 3D labs)
- Updated `EngineeringCalculatorsView.tsx`, `MobileLabPicker.tsx` and `Frame2DAnalyzer.tsx`. New `FrameWorkspace.tsx` and `frame-workspace.css` organize compact layouts into Model, Edit, Results and Project. The canvas stays mounted while switching panels. Added responsive fitting, larger value labels, mobile fullscreen and touch controls. Desktop gets a compact model selector and a height-aware canvas. At 390 × 832 the canvas starts at y=371 instead of 663 and both supports are visible at 100%.
- Enlarged touch targets and made experiment tabs sticky in `soil-lab/soilLab.css`. Updated `SteelConnections3DLab.tsx` and `steel-mobile.css` with a named assembly step selector, a collapsible camera and rendering panel and larger playback controls. No solver, 3D engine, route or storage changes. Platform audit queue unchanged.
- Chromium checks at 320–1320 px covered fa/bi/en, dark mode, all eight frame presets, touch drawing from a blank model, numeric edits, undo/redo, overlays, P-Δ, rotation and fullscreen. Verified the sieve workflow and steel step selection. Lint, 411 unit tests, 990 calculator assertions, 841 SSR checks and production build passed. Existing Chopra image URL and large chunk warnings remain.

### 2026-12-20 — Codex, Lane B — University UI/UX phase 8 (mobile computational labs)
- Added `MobileLabPicker.tsx` for all 28 calculators. Search in `calc_input_utils.ts` now uses the university's shared Persian/English normalization. The picker restores focus, closes across the desktop breakpoint and preserves inputs when reselecting the same tool.
- In `EngineeringCalculatorsView.tsx`, 26 standard labs share mobile inputs, results, schematic and derivation sections. Reused `MobileStudyNav.tsx` and `LessonEquation.tsx`. Added live result previews, validation feedback, wrapping mode labels, diagram zoom and scoped styles in `LabControls.tsx` and `mobile-labs.css`. Desktop and print retain all sections. No changes to solver math, routes, storage, 3D labs, Frame 2D or Chopra studio internals.
- In Chromium at 390 × 820, the first geotech numeric field moved from y=724 to y=416. The input page height including the footer dropped from 3,366 to 1,550 px. Opened all 28 tools at 320 px with no page overflow. Checked fa/bi/en, dark mode, mode-preserving reset, Persian digits, invalid input, zoom, report copy, keyboard focus, short viewports, print and resizing to 1280 px. Lint, 411 unit tests, 990 calculator assertions, 841 SSR checks and production build passed. Existing Chopra image URL and large chunk warnings remain. Platform audit queue unchanged.

### 2026-12-19 — Codex, Lane B — University UI/UX phase 7 (academic reader)
- Reorganized `AcademicReaderToolbar.tsx` and extracted `ReaderPreferences.tsx`. The first tab combines a live sample, text size, line spacing and four paper choices. More contains typefaces, custom colors and layout. Improved tap targets, keyboard tabs, focus return and long heading wrapping. Resetting text preserves paper colors.
- `AcademicReaderContext.tsx` loads only the selected optional typeface and applies the chosen pixel size on phones. Reader-only styles in `src/index.css` constrain mobile headings and improve lesson labels and practice readability. `reader_mode_engine.ts` checks unrounded contrast and provides one-click ink correction for custom backgrounds. No changes to routes, storage format, labs or platform audit queue.
- Lint, 410 unit tests (including 260 custom paper samples), 841 SSR checks and production build passed. Chromium covered 320–1260 px, fa/bi/en, dark and sepia paper, maximum type and spacing, persistence across reloads, custom color correction, keyboard navigation and focus return. Google Fonts was unreachable for Literata, so English used fallback fonts. Existing Chopra image URL and large chunk warnings remain.

### 2026-12-19 — Codex, Lane B — University UI/UX phase 6 (lesson practice and feedback)
- Extracted `LessonPractice.tsx` from the standard practice and beginner readiness sections in `UniversityLessonView.tsx`. Written work and quizzes use separate question sets. Students can compare a draft with the worked solution, self-assess and revisit questions. The academic reader keeps all questions together. Drafts and attempts last only for the open lesson. No changes to lesson completion, storage, labs or routes.
- `src/lib/lesson_practice.ts` controls checking, retry and solution visibility. Incorrect choices allow a retry before revealing the key. `RichMathText` in `TextbookMath.tsx` can render noninteractive equations in radio labels. Existing question data and dedicated studios are unchanged.
- Checked both languages across 284 catalog entries (736 written questions, 224 quiz items and 184 readiness checks). Lint, 409 unit tests including three new practice tests, 841 SSR checks and production build passed. Chromium covered 320/390/1260 px, en/fa/bi, keyboard choices, wrong/correct answers, retry, draft retention and reset across lessons. Existing Chopra image URL and large chunk warnings remain. Platform audit queue unchanged.

### 2026-12-19 — Codex, Lane B — Mobile faculty readability before UI/UX phase 6
- Added a compact mobile directory with a card view option. The faculty overview opens on six searchable curriculum items per page with access to the full syllabus. `MobileSyllabus.tsx` uses existing lesson, chapter, advanced topic and English studio targets. The studio control is present only for faculties with a hub. Steel and English shortcuts reveal the appropriate hub.
- `MobileStudyNav.tsx` and `mobile-study.css` provide sticky section buttons, expandable reference material and larger type below 64rem. The course drawer wraps long titles. Lesson panes preserve local input while switching. Desktop and reader mode keep continuous content. No changes to routes, persistence, quizzes or 3D scenes. Phase 6 and the platform audit queue remain pending.
- At 390 px the soil syllabus began at 619 px instead of 10,901 px. Its initial main content measured 1,439 px, down from 15,047 px. All 13 faculty landing pages fit 320 px in Chromium. Checked fa/bi/en, light/dark, 320–1240 px, search, pagination, full syllabus, drawer, steel/English shortcuts, section alignment, zoom retention, lesson reset and reader mode. Lint, 406 unit tests, 841 SSR checks and production build passed. External reader fonts were blocked in the test environment. Existing Chopra image URL and large chunk warnings remain.

### 2026-12-19 — Codex, Lane B — University UI/UX phase 5 (reading a lesson)
- Reorganized the tools and shortcuts in `UniversityLessonView.tsx`. Focusable targets in `ViewportSection.tsx` keep example and practice jumps aligned as earlier content mounts, until the reader interacts. Chopra chapters 3 and 4 retain their dedicated textbooks without links to unavailable sections.
- Added `LessonEquation.tsx` for responsive equations, symbol exploration and conditional scrolling hints. The formula section supports enlargement. `LessonNavigation.tsx` shares compact controls and full destination titles at the end of the lesson. No changes to routes, persistence, the faculty drawer or lab code.
- Lint, 406 unit tests, 841 SSR checks and production build passed. Chromium covered fa/bi/en, light and dark, 320–1250 px, keyboard jumps, manual scrolling, equation zoom and explorer, note/bookmark/completion persistence, reader mode and lesson navigation. The test environment blocked external reader fonts and some Chopra media. Existing Chopra URL and large chunk warnings remain. The platform audit queue is unchanged.

### 2026-12-19 — Codex, Lane B — University UI/UX phase 4 (inside a faculty)
- Extracted `FacultyOverviewHeader.tsx` from the overview branch of `FacultiesPortalView.tsx`. Use the saved unfinished lesson in this faculty, then the first incomplete lesson or a review from the beginning. `src/lib/faculty_study_step.ts` counts lessons only, including English lesson nodes. No changes to saved data or routing.
- Added keyboard-focusable jumps to the textbook, syllabus and tools, plus direct access to the existing soil launcher and steel connections tab. `SteelCoreHub.tsx` accepts a request to show the existing panel. The 3D scenes are unchanged. Prerequisites and related faculties are in the expandable introduction. Long English studio action labels now wrap in `EnglishCoreHub.tsx`.
- Verified the first and next lesson for all 13 catalogs, lint, 406 unit tests and production build. Chromium covered fa/bi/en, widths 320–1310 px, keyboard jumps, resuming consolidation, opening and closing the soil dialog, opening the steel panel, and English overflow at 320 px. Existing Chopra URL and large chunk warnings remain. The platform audit queue is unchanged.

### 2026-12-19 — Codex, Lane B — University UI/UX phase 3 (faculty directory)
- Extracted the directory branch of `FacultiesPortalView.tsx` into `FacultyDirectory.tsx`. Replaced readiness filters with four subject groups. Cards introduce a practical question and show the suggested term from the curriculum graph. Kept the Start from Zero, mechanics chapters, last lesson and faculty overview links.
- `src/lib/faculty_directory.ts` matches bilingual topics and codes, collapses lesson aliases for progress, and suggests a matching lesson or the first unfinished lesson. English keeps its dedicated studio. No changes to routes, persistence, faculty hubs or lab code.
- Checked all 12 lesson catalogs against the registered lesson IDs. Lint, 404 unit tests including three new directory tests, and build passed. Existing Chopra URL and large chunk warnings remain. Local Chromium covered fa/bi/en, light and dark, 320–1330 px, filter counts, empty search recovery, first lesson, consolidation, next lesson and resume. The platform audit queue is unchanged.

### 2026-12-19 — Codex, Lane B — University UI/UX phase 2 (global search)
- Reworked `GlobalSearchModal.tsx` as a keyboard-accessible glass dialog with six searchable suggestions, four responsive filters, bilingual labels, recoverable empty states and more results in batches of 12. Enter acts on the focused control, and closing restores focus. No changes to routes, saved data or 3D labs.
- Added `src/lib/university_search.ts` with precomputed bilingual matches and exact module lookups. Shared the existing chapter labels through `src/lib/chapter_display.ts` with an app re-export. Reused the matching rules in `src/platform/search_normalize.ts`. Added three regression tests in `src/lib/university_search.test.ts`.
- Verified lint, 401 unit tests and production build. Existing Chopra URL and large chunk warnings remain. Local Chromium covered fa/bi/en, light and dark, widths 320–1200 px, keyboard and pointer dismissal, all 66 results for تیر, filter recovery, and navigation to fac03, frame_2d and M12.10. The platform audit queue is unchanged.

### 2026-12-19 — Codex, Lane B — University UI/UX phase 1 (shared navigation)
- Aligned desktop Resources and mobile More in `AppHeader.tsx` and `MobileNavDock.tsx` using `src/app/resourceItems.tsx` and the shared list in `UniversityGlassDropdown.tsx`. Both menus mark the current page and show study progress. The 3D Studio keeps its own desktop tab.
- Added a mobile dialog with safe-area spacing, keyboard focus handling and bounded scrolling. Both menus support Escape and outside dismissal. The search shortcut in `src/App.tsx` closes the mobile sheet. Routes, lab content and global styles are unchanged.
- Lint, all 398 unit tests and the production build passed. Existing Chopra URL and large chunk warnings remain. Local Chromium covered fa/bi/en, light and dark, 320–1440 px, keyboard focus, outside dismissal, resizing, language switching and navigation to `/saved`. A possible next short phase is global search. The platform audit queue is unchanged.

### 2026-12-19 — Codex, Lane B — Start from Zero, phase 1
- Rewrote `/civil-intro` around a fictional first day on campus. Students compare two crossings, consider wheelchair access, move a person across a simply supported span, meet three engineering roles and try a folded-paper bridge at home. Study and career questions, the guide to all 13 faculties, the building exercise and school maths are optional.
- `src/components/CivilIntroView.tsx` now composes the activities in `src/components/civil-intro/`. The introductory card in `src/data/home_start_here.ts` and the story share the new AI-generated `public/images/first_day_bridge.webp`. Updated the WebP count in `src/platform/phase5_assets_and_images.test.ts` and added three SSR cases in `scripts/verify_ui_render.tsx`.
- The story's times and distances are illustrative. Support shares exclude the bridge's own weight. The paper comparison is qualitative. The optional footing estimate uses assumed loads and pressure limits and makes no pile or seismic design recommendations.
- Preserved the existing route, reader document ID, Home entry points and faculty/mechanics callbacks. No router, saved-progress, 3D lab or global stylesheet changes. The guide uses the lightweight faculty catalog, and the formula renderer loads on demand.
- Verified against `49ccae4` with lint, production build and `npm run check` (398 unit tests, 990 calculator checks, 3,313 content assertions, 841 SSR views and 3,560 schema/link assertions). Local Chromium covered fa/bi/en, widths 320–1920 px, keyboard input, both home links, branch navigation, exercises and reader mode. The optional external reader font request failed in this environment. Local typography remained usable. Existing large-chunk and Chopra URL build warnings remain.
- Phase 1 ends at the paper experiment and exploration links. A possible next phase is following a second real-world project outside structures. Leave the existing platform audit queue unchanged.

### 2026-12-19 — Codex, university crest and favicon
- Replaced the crest with an AI-generated blue bridge and open book in `public/images/university_crest.webp` (512 px). Replaced the JPEG previously named `public/favicon.ico` with a real ICO (16/24/32/48/64 px) and added `public/apple-touch-icon.png` (180 px).
- Updated `index.html`, `AppHeader.tsx`, `UniversityFooter.tsx` and `soil-lab/SoilLab.tsx` to refresh cached artwork using `?v=2`. The lab change only updates its logo URL. Routing, 3D behavior and the audit queue are unchanged.
- Extended `src/platform/phase8_liquid_glass.test.ts` to check icon headers and dimensions. Lint, 398 unit tests, production build and 3,560 schema/link checks passed. Local Chromium confirmed the mobile header and HTTP 200 with correct MIME types for all three assets.

### 2026-12-19 — Lane B (Future Step 3: Audit Stage 4 — Learning UX, Bilingual Search, Unified Saved/Backup Hub & Mobile Formula/Table Readability)
- **Completed:**
  - **Bilingual Global Search Upgrade:** Added `src/platform/search_normalize.ts` (Persian/Arabic Yeh/Kaf/Alef/He normalization, diacritic stripping, ZWNJ folding, Persian/Arabic-Indic digit conversion, multi-token matching) and upgraded `src/components/GlobalSearchModal.tsx` with ARIA dialog semantics, category filter tabs (`همه / دروس / آزمایشگاه / ماژول`), quick starter queries, clear button, and full `ArrowDown`/`ArrowUp`/`Enter`/`Escape` keyboard navigation.
  - **Unified Saved Lessons, Study Notes & Full-Fidelity Progress Backup:** Expanded `ProgressBackupPayload` (`schemaVersion: 1`, backward-compatible) in `src/platform/safe_storage.ts` and `src/App.tsx` to export and restore university `completedLessonIds`, `lessonBookmarks`, `lessonNotes` (with prototype-pollution key filtering), `lastLesson`, `mathMastery`, `readerBookmarks`, and `englishState`. Upgraded `src/app/views/SavedLibraryView.tsx` to display bookmarked university lessons and personal study notes alongside interactive modules, with unified `savedCount` badges in `AppHeader`, `UniversityFooter`, and `MobileNavDock`.
  - **Mobile Formula & Table Readability:** Replaced all 18 left-edge-clipping `flex justify-center overflow-x-auto` formula containers across 9 views with `.formula-scroll-box` (safe cross-browser horizontal scroll with auto inline-margin centering and `0.94em` mobile KaTeX scaling), and upgraded SI unit tables in `UniversityLessonView.tsx` with `.table-scroll-box` and non-breaking unit cells.
  - **Automated Regression Guards:** Added `src/platform/learning_ux_stage4.test.ts` testing search normalization, v1/full backup schema sanitization, and scanning `src/` to guarantee zero left-clipping formula containers return.
- **Files touched:** `src/platform/search_normalize.ts`, `src/platform/safe_storage.ts`, `src/data/home_catalog_lite.ts`, `src/components/GlobalSearchModal.tsx`, `src/app/views/SavedLibraryView.tsx`, `src/App.tsx`, `src/index.css`, `src/components/UniversityLessonView.tsx`, `src/components/AdvancedTopicsView.tsx`, `src/components/InteractiveStepTutor.tsx`, `src/components/Frame2DAnalyzer.tsx`, `src/components/NativeAssignmentsView.tsx`, `src/components/HighwayCoreHub.tsx`, `src/components/EngineeringCalculatorsView.tsx`, `src/components/AppendicesReference.tsx`, `src/components/GeotechCoreHub.tsx` (1-line formula wrapper class only), `src/platform/learning_ux_stage4.test.ts`, `docs/MULTI_AGENT_SYNC.md`.
- **Important notes for Lane A:** Zero files in `soil-lab/`, `steel_connections_3d/`, or `public/images/omran-c/` were touched. Please use `.formula-scroll-box` (never `flex justify-center overflow-x-auto`) for any new display LaTeX containers so `learning_ux_stage4.test.ts` stays green.
- **Verification:** `npm run test:unit` (394/394 pass), `npm run lint` (0 errors), `npm run build` (clean), Chromium desktop (`1440x900`) & mobile (`390x844`) verification of search, unified saved hub, and formula/table readability.
- **Next planned:** Future Step 4 — Audit Stage 5 (Real Chromium performance & Three.js profiling pass + chunk-size optimization).

### 2026-12-19 — Lane B (Future Step 2: Audit Stage 3 — Curriculum Prerequisite DAG, 16-Chapter Bridge & Lesson Depth Guards)
- **Completed:**
  - Audited all 13 faculties, 341 subtopics, 284 full lessons (`fac01`..`fac12`, shortest lesson 6,419 chars, 0 stubs, 0 missing prerequisites/references/objectives/exercises, 0 invalid `recommendedCalcId`), all 16 MecMovies chapters (`ch01`..`ch16`), and CE-801 Fluid Mechanics chapters (`fm_ch01`..`fm_ch04`).
  - Created `src/data/curriculum_graph.ts` defining the canonical acyclic 13-faculty prerequisite graph (`FACULTY_CURRICULUM_GRAPH`), auto-derived downstream links (`getNextFaculties`), cycle detector (`hasCurriculumCycle`), and 16-chapter cross-faculty bridge (`CHAPTER_CURRICULUM_LINKS`).
  - Wired a compact, accessible **Curriculum Pathway Strip** (recommended term + clickable Prerequisites & Unlocks faculty buttons) directly into the faculty header card of `src/components/FacultiesPortalView.tsx`.
  - Added `src/data/curriculum_graph.test.ts` guarding DAG acyclicity, 16-chapter canonical linkage, CE-801 chapter reachability, and full-lesson pedagogical depth across all 284 lessons.
- **Files touched:** `src/data/curriculum_graph.ts`, `src/data/curriculum_graph.test.ts`, `src/components/FacultiesPortalView.tsx`, `docs/MULTI_AGENT_SYNC.md`.
- **Important notes for Lane A:** Zero files in `soil-lab/`, `steel_connections_3d/`, or `public/images/omran-c/` were touched.
- **Verification:** `npm run test:unit` (390/390 pass), `npm run lint` (0 errors), `npm run build` (clean), Chromium verification of clickable prerequisite/progression navigation on `/faculty/fac05` → `/faculty/fac02` → `/faculty/fac07`.
- **Next planned:** Future Step 3 — Audit Stage 4 (Learning UX, global search, bookmarks, progress backup, and mobile readability of formulas/tables).

### 2026-12-19 — Lane B (Future Step 1: Audit Stage 2 — Beam, Mohr's Circle & Hydraulics Benchmarks + Solver Fixes)
- **Completed:**
  - **Bug Fixes Uncovered During Audit:**
    1. `src/lib/mechanics/mechanics_calculators.ts` (`calcBeamReactions`): fixed peak shear `|V_max|` and peak moment `|M_max|` for `ss_point_udl`, `cantilever_point_udl`, and `overhang_end_load` when point load `P` and UDL `w` have opposite signs (previously missed interior shear jumps at `x = a` and interior zero-shear moment extrema).
    2. `src/lib/fluids/water_env_calculator.ts` (`solveHardyCrossTwoLoop` & `pipe_hydraulics`): fixed `totalPathHeadLossM` to compute the true path-independent signed piezometric head drop `|H_A - H_F|` along `A→B→E→F` (previously summed `Math.abs(hf)` which violated KVL energy conservation when `P6` carried reversed flow `-2.95 L/s` on default inputs), and removed the arbitrary `Re = 1` floor in laminar Hagen-Poiseuille `f = 64/Re`.
  - **Independent Textbook Benchmark Suites:**
    - `src/lib/mechanics/mechanics_beam_mohr.benchmark.test.ts`: closed-form beam reactions/deflection/slope ratios, Jourawski shear, full 48-beam `BEAM_48_CATALOG` equilibrium + hinge `M=0` + `ΔM ≈ ∫Vdx` quadrature check, Hibbeler 3-4-5 Mohr's circle & tensor invariants & 3D shear, Lamé thick-wall check, combined loading spatial field, and Euler-Johnson C1 continuity.
    - `src/lib/fluids/water_env_calculator.benchmark.test.ts`: Hagen-Poiseuille exact laminar & creeping flow, Swamee-Jain vs independent implicit Colebrook-White (`< 1.5%`), bidirectional trapezoidal alternate-depth energy conservation, Chow GVF slope-profile signs, 6-node KCL + 3-path KVL Hardy-Cross closure, Belanger specific-force momentum conservation, and Streeter-Phelps L'Hôpital continuity at `k_r = k_d`.
- **Files touched:** `src/lib/mechanics/mechanics_calculators.ts`, `src/lib/fluids/water_env_calculator.ts`, `src/lib/mechanics/mechanics_beam_mohr.benchmark.test.ts`, `src/lib/fluids/water_env_calculator.benchmark.test.ts`, `docs/MULTI_AGENT_SYNC.md`.
- **Important notes for Lane A:** Zero files in `soil-lab/`, `steel_connections_3d/`, or `public/images/omran-c/` were touched.
- **Verification:** `npm run test:unit` (386/386 pass), `verify_calculators.ts` (990/990 pass), `npm run lint` (0 errors), `npm run build` (clean), Chromium live calculator check on `/calculators/stress_transform`, `/calculators/beam_reactions`, and `/calculators/water_env_lab`.
- **Next planned:** Future Step 2 — Audit Stage 3 (Curriculum structure, prerequisites & chapter-lesson coherence).

### 2026-12-19 — Lane B (Step 6: RM-05 Part 2 Clean History API URLs & RM-08 Canonical Faculty Consolidation)
- **Completed:**
  - **Clean History API URLs (`RM-05` Part 2):** Extended `src/lib/hash_route.ts` with `parseCleanPathRoute`, `parseAppLocation`, `buildCleanPath`, and `canonicalizeRouteUrl` while keeping `parseHashRoute` 100% intact. Wired `src/App.tsx` to navigate with clean paths (`/`, `/faculties`, `/faculty/fac01?lesson=...`, `/calculators/frame_2d`, `/animations`, `/chapters`, `/ch01`, `/civil-intro`, `/solved`, `/player/...`) and automatically canonicalize legacy `#hash` deep links in-place via `history.replaceState` without hijacking in-page anchors (`#main-content`, `#start-here`, `#live-observatory`, `#faculties-directory`, `#campus-faculties`, `#fac03-core-hub`).
  - **Server, Sitemap & Crawlability:** Added `/sitemap.xml` Express handler in `server.ts`, populated `public/sitemap.xml` with all canonical clean routes including `/faculty/fac01`..`/faculty/fac13`, and upgraded `index.html` SSR shell `<nav>` and faculty links to clean paths.
  - **Canonical Faculty Consolidation (`RM-08`):** Fixed `fac12` (`CE-000` Math) metadata drift (`readiness: 'partial'` → `'active'` since all 58 lessons & 15 virtual labs are active), updated stale 11-faculty comments in `university_faculties.ts` & `faculty_foundations.ts`, centralized `FacultyCluster` / `HOME_FACULTY_CLUSTERS` in `src/data/home_catalog_lite.ts` (imported in `UniversityHomeView.tsx`), and added `src/data/faculty_consolidation.test.ts` validating 13-faculty parity, readiness, 100% `hasLesson` loader resolution, `linkedAssetId` integrity, exact 3+4+3+3 cluster partitioning, and `sitemap.xml` clean-route round-trips.
- **Files touched:** `src/lib/hash_route.ts`, `src/App.tsx`, `server.ts`, `public/sitemap.xml`, `index.html`, `scripts/verify_browser_e2e.mjs`, `src/data/university_faculties.ts`, `src/data/faculty_foundations.ts`, `src/data/home_catalog_lite.ts`, `src/components/UniversityHomeView.tsx`, `src/lib/phase1_routing_and_loader.test.ts`, `src/data/faculty_consolidation.test.ts`, `docs/MULTI_AGENT_SYNC.md`.
- **Important notes for Lane A & Codex:** All Home navigation callbacks and non-history-pushing Home scroll controls (`live-observatory`, `faculties-directory`) from Codex's Home UX redesign are preserved verbatim; `TrussPreview` now opens `/faculty/fac01?lesson=f1_trusses` cleanly, and legacy `#faculty/...` bookmarks auto-upgrade seamlessly. Zero files in `soil-lab/`, `steel_connections_3d/`, or `public/images/omran-c/` were touched.
- **Verification:** `npm run test:unit` (377/377 pass), `npm run lint` (0 errors), `npm run build` (clean), Chromium verification of clean navigation, direct deep-link loads, legacy `#hash` auto-canonicalization, `history.back()`, and `/sitemap.xml`.
- **Next planned:** All RM-01..RM-12 roadmap items complete; ready for next user-directed milestone.

### 2026-12-19 — Lane B (Codex — user-requested Home UX redesign)
- **Completed** the Liquid Glass home page with a bridge workshop hero, a keyboard-accessible braced vs. unbraced frame demonstration, four illustrated starting points and study-path filters for the 13 faculties. Returning learners can resume the last lesson from the hero.
- **Files touched** include `src/components/UniversityHomeView.tsx`, `src/components/home/{TrussPreview.tsx,campus.css}`, `src/data/{home_start_here.ts,home_catalog_lite.test.ts}`, `public/images/bridge_workshop.webp`, `index.html`, `src/app/AppHeader.tsx`, `src/platform/phase5_assets_and_images.test.ts` and this log.
- **Integration notes** for Gemini — based on `16949b4`. The new workshop image is AI-generated and used for both initial HTML and React. The public WebP count increased by one. The header retains its crest and hides the wordmark below 360 px. The truss demo opens `fac01/f1_trusses` via the existing callback. Routing, catalog counts, lesson content and 3D lab internals are unchanged.
- **Verification** covered `npm run lint`, `npm run build` and `npm run check` (369 unit tests). Chromium checks covered light and dark themes, fa/bi/en at widths from 320 to 1920 px, all four entry points, directory filters, the truss exercise, lesson navigation and resume. Existing Vite warnings concern large chunks and Chopra asset URLs.
- **Design and delivery** — The initial HTML and React share the workshop image, headline and introduction. The local 1774 × 887 WebP is preloaded at high priority. Entry cards load their covers lazily, and the catalog test checks each file exists. Home styles are scoped to `.campus-home` and use the existing glass components, bilingual subtitle helper and theme tokens. No new dependencies are required.
- **Interaction model** — The slider moves the unbraced frame along circular arcs, preserving bar lengths. The diagonal locks the other frame in place. This illustrates ideal pin-jointed geometry without calculating forces or elastic deflections. The dialog supports arrow keys and Escape. Following the lesson and returning home exposes the saved lesson shortcut.
- **Navigation contracts for Step 6** — Keep the following actions wired through the existing callbacks during the routing migration. The simulation bench and directory controls scroll within Home without adding history entries. The deferred bench reserves space to keep the directory in position on mobile.

  | Home entry | Destination or state |
  |---|---|
  | Primary action / beginner shortcut | Faculties portal / civil engineering primer |
  | Four illustrated cards in reading order | Civil primer, `frame_2d` calculator, `fac03` faculty hub, `tension_comp` studio |
  | Workshop question → lesson | `#faculty/fac01?lesson=f1_trusses` |
  | Study filters | Foundations 3, structures 4, infrastructure 3, management and special structures 3. Clearing the filter restores all 13. |
  | Returning learner | Saved faculty and lesson IDs. With no saved lesson the shortcut opens `fac12`. |

- **Regression checks** — `npm run check` passed 369 unit tests, 990 calculator assertions, 3,313 content assertions, 838 rendered views and 3,560 schema and link checks. Chromium coverage included 17 viewport widths per language mode, keyboard slider input, Escape focus restoration, direct directory scrolling after lazy loading, lesson history and the initial HTML with JavaScript disabled. These browser checks were local. Physical devices and a deployed site were outside this verification.
- **Next planned** — Gemini's Step 6 (`RM-05` Part 2 and `RM-08`) remains unchanged.

### 2026-12-19 — Lane B (Step 5: RM-07 Bilingual Standardization & RM-10 Attribution/Licenses)
- **Completed:**
  - Created `src/platform/bilingual.ts` (canonical `'fa' | 'bi' | 'en'` policy, `getLangModeMeta`, `nextLangMode`, `resolveLocalizedText`, `formatBilingualInline`) and `<BilingualSubtitle />` (`src/components/BilingualSubtitle.tsx`) so Bilingual (`bi`) mode consistently renders LTR English (`dir="ltr" lang="en"`) technical headings & key terms while suppressing duplicates.
  - Wired canonical metadata, tooltips, and `<BilingualSubtitle />` into `src/App.tsx`, `src/app/AppHeader.tsx`, `src/components/UniversityHomeView.tsx`, `src/components/UniversityFooter.tsx`, and `src/components/university-glass/UniversityGlassTabs.tsx`.
  - Created `docs/ATTRIBUTION_AND_LICENSES.md` covering all open-source dependencies, verbatim MIT `liquid-glass` attribution, self-hosted `Vazirmatn` OFL-1.1 font, procedural 3D assets, and educational standards/textbook boundary notices.
- **Files touched:** `src/platform/bilingual.ts`, `src/platform/bilingual.test.ts`, `src/components/BilingualSubtitle.tsx`, `src/App.tsx`, `src/app/AppHeader.tsx`, `src/components/UniversityHomeView.tsx`, `src/components/UniversityFooter.tsx`, `src/components/university-glass/UniversityGlassTabs.tsx`, `docs/ATTRIBUTION_AND_LICENSES.md`, `docs/MULTI_AGENT_SYNC.md`.
- **Important notes for Lane A:** For any new 3D lab UI titles/headers, import `LangMode` from `src/contracts/app` and optionally render `<BilingualSubtitle />` for `bi` mode consistency. No files in `soil-lab/` or `steel_connections_3d/` were touched.
- **Verification:** `npm run test:unit` (369/369 pass), `npm run lint` (0 errors), `npm run build` (clean), Chromium bilingual (`دوزبانه`) & English (`EN`) UI switch verification.
- **Next planned:** Step 6 (`RM-05` Part 2 clean History API URLs with hash fallback & `RM-08` canonical faculty data audit).

### 2026-12-19 — Lane B (Step 4: RM-06 Core Engineering Solver Benchmarks)
- **Completed:** Added 5 independent analytical benchmark & boundary-guard test suites (`*.benchmark.test.ts`, 32 tests total) integrated directly into `npm run test:unit` covering:
  1. `frame2d_engine` (Slope-Deflection portal frame, thermal expansion & gradient bowing, support settlement `6EIΔ/L²`, elastic spring support, second-order P-Delta amplification + buckling guard, Maxwell-Betti reciprocity `< 1e-6`, global equilibrium across all presets).
  2. `concrete_calculator` (ACI 211 absolute-volume closure, ACI 318-19 flexure & over-reinforced `Cc === Ts` equilibrium, shear spacing tiers + `Vs,max`, column P-M balanced & pure squash asymptote, prestress kern point).
  3. `steel_calculator` (AISC 360-22 tension yielding/fracture/block shear, E3 continuity at `4.71√(E/Fy)`, F2 LTB continuity at `L_p` and `L_r`, G2.1 web shear, J3 bolts / J2-4 welds, I2 composite column).
  4. `geotech_calculator` (3-phase invariants & USCS A-line, Terzaghi effective stress & `i_cr`, NC/OC-1/OC-2 consolidation continuity + 4× drainage scaling, Rankine `K_a K_p === 1` + cohesive tension crack + hydrostatic `P_w`, Prandtl-Vesic `φ=0°` & `φ=30°` bearing capacity).
  5. `seismic_calculator` (Chopra SDOF resonance `DAF = 1/(2ζ)` & undamped rejection, 2-DOF golden-ratio eigenvalues & 100% modal mass completeness, 3-branch spectrum + `C_min` + `F_t`, Newmark-Hall `R_μ`, bilinear LRB continuity across `D_y`).
- **Files touched:** `src/lib/structural/frame2d_engine.benchmark.test.ts`, `src/lib/concrete/concrete_calculator.benchmark.test.ts`, `src/lib/steel/steel_calculator.benchmark.test.ts`, `src/lib/civil_calculators/geotech_calculator.benchmark.test.ts`, `src/lib/chopra/seismic_calculator.benchmark.test.ts`, `docs/MULTI_AGENT_SYNC.md`.
- **Important notes for Lane A:** Zero source files or Lane A 3D lab directories were modified; all new files are pure `*.benchmark.test.ts` suites.
- **Verification:** `npm run test:unit` (364/364 pass), `npm run lint` (0 errors), `npm run build` (clean).
- **Next planned:** Step 5 (`RM-07` bilingual display helper standardization & `RM-10` `docs/ATTRIBUTION_AND_LICENSES.md`).

### 2026-12-19 — Lane B (Step 3: RM-04 Newcomer Onboarding)
- **Completed:** Streamlined Home Hero CTA row to a single primary blue focal action (`ورود به 13 دانشکده`) + one secondary CTA (`شروع از صفر`), demoted the resume/math shortcut bar to subtle secondary glass, and added a dedicated 4-card **«از اینجا شروع کنید» (`#start-here`)** onboarding deck (`src/data/home_start_here.ts` + `src/components/UniversityHomeView.tsx`) linking directly to Pre-Chapter 0, 2D Frame FEM, Geotech 3D Soil Lab (`fac03`), and the 3D Mechanics/Steel Studio.
- **Files touched:** `src/data/home_start_here.ts`, `src/data/home_catalog_lite.test.ts`, `src/components/UniversityHomeView.tsx`, `docs/MULTI_AGENT_SYNC.md`.
- **Important notes for Lane A:** Card 03 in `#start-here` routes directly to `fac03` (Soil Mechanics & 3D Lab) and Card 04 routes to the 3D Studio (where the 19 3D Steel Connections live). No files in `soil-lab/` or `steel_connections_3d/` were touched.
- **Next planned:** Step 4 (`RM-06` — Independent numerical benchmark tests for 5 core engineering solvers).

### 2026-12-19 — Lane B (Platform & Roadmap)
- **Completed:** Batch 1 (`RM-01`, `RM-02`, `RM-11`, `RM-12`) + Batch 2 (`RM-03`, `RM-09`, `RM-05` Part 1).
- **Important note for Lane A:**
  - Added `this.renderer.renderLists.dispose()` and `canvas.style.touchAction = 'none'` in `src/components/soil-lab/scene.ts`, plus `<ErrorBoundary>` around `<SoilLab />` in `src/components/soil-lab/SoilLabLauncher.tsx`. Please preserve those lines if updating `soil-lab/`.
  - Added an automated static test in `src/platform/phase3_webgl_lifecycle.test.ts` requiring every `WebGLRenderer` module in `src/` to include `touchAction`, `ResizeObserver`, and `renderLists.dispose` (or the shared helpers in `src/platform/webgl_lifecycle.ts`).
  - Added `AGENTS.md` (repo root) and this `docs/MULTI_AGENT_SYNC.md` coordination file.
- **Verification:** `npm run test:unit` (331/331 pass), `npm run lint` (0 errors), `npm run build` (clean), Chromium visual checks on `#home`, `#faculty/fac03` (3D Soil Lab), and `#animations`.
- **Next planned:** Step 3 (`RM-04` — Home page "Start Here" hierarchy polish in `UniversityHomeView.tsx`).

<!-- Template for next handoff entry:
### YYYY-MM-DD — Lane A / Lane B (<Agent or Author>)
- **Completed:** ...
- **Files touched:** ...
- **Important notes / contract updates:** ...
- **Verification:** `npm run lint`, `npm run test:unit`, `npm run build`
- **Next planned:** ...
-->
