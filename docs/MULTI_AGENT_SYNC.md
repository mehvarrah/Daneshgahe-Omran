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

**Current Baseline Status:** `npm run test:unit` **369/369 passing**, `npm run lint` **0 errors**, `npm run build` **clean**.

---

## 2. Upcoming Queue (Platform & Roadmap Lane)

These are the next planned steps on the Platform/Roadmap lane (in execution order):

1. **Step 6 — `RM-05` (Part 2) & `RM-08` (NEXT UP):** Clean History API URL routing strategy (with full backward-compatible `#hash` redirect support) and canonical faculty data consolidation audit.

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
