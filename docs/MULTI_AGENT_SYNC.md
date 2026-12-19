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

**Current Baseline Status:** `npm run test:unit` **331/331 passing**, `npm run lint` **0 errors**, `npm run build` **clean**.

---

## 2. Upcoming Queue (Platform & Roadmap Lane)

These are the next planned steps on the Platform/Roadmap lane (in execution order):

1. **Step 3 — `RM-04` (NEXT UP):** Home page newcomer hierarchy polish & focused **"Start Here"** (3–5 instant guided experiences) block inside `src/components/UniversityHomeView.tsx` (without disturbing `soil-lab/` or `steel_connections_3d/`).
2. **Step 4 — `RM-06`:** Independent numerical benchmark & edge-case unit test suites for 5 core engineering solvers (`frame2d_solver`, `chopra`, `soil_lab`, `fluids`, `concrete`/`steel`) with explicit assumptions and sign conventions.
3. **Step 5 — `RM-07` & `RM-10`:** Standardize bilingual (`bi`) display helper/conventions across core components and create `docs/ATTRIBUTION_AND_LICENSES.md`.
4. **Long-Term — `RM-05` (Part 2) & `RM-08`:** History API / clean URL migration strategy (with backward-compatible hash redirects) and canonical faculty data consolidation.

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
