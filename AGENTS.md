# AGENTS.md — Repository Guide for Coding Agents

> **Active Parallel Development Notice:** Multiple coding agents work on this repository concurrently (e.g., platform/roadmap engineering alongside 3D animations & interactive labs). **Always read [`docs/MULTI_AGENT_SYNC.md`](./docs/MULTI_AGENT_SYNC.md) before starting work** to check active lanes, locked contracts, and the latest handoff log, and append a brief handoff entry there when finishing a milestone.

---

## 1. Quick Orientation

Start with [omran-university](.agents/skills/omran-university/SKILL.md) for the shared workflow and [university principles](docs/UNIVERSITY_PRINCIPLES.md). Then open only the relevant guides from the [skills index](.agents/skills/README.md).

For any faculty task, read the [shared faculty guide and index](src/data/faculties/AGENTS.md) and the relevant `src/data/faculties/facXX/AGENTS.md` before editing. This applies when the change starts in a UI, calculator, lab, loader or shared course outside the data folder too. Follow the source folder guide as well for cross-listed lessons. Read only the guides relevant to the task.

- The [catalog](src/data/university_faculties.ts) lists 14 faculties. [English](src/data/faculties/fac13/AGENTS.md) has its own hub. [Basic sciences](src/data/faculties/fac14/AGENTS.md) reuses lesson sources in fac01, fac10 and fac12.
- For a full illustrated lesson refactor, see [ST-102, ST-103 and ST-105](src/data/faculties/fac01/AGENTS.md). Reuse the shared reading, worked example, feedback and studio patterns where applicable. Keep existing lesson IDs, progress keys and course-specific workflows.
- When adding a faculty or moving its sources, update the index, affected guides and their example routes. Keep all project-relative links valid.

- For `/journey` work, follow the shared [Omran Journey skill](.agents/skills/omran-journey/SKILL.md) and its phase handoff checklist.

- **Project:** **دانشگاه عمران (Daneshgahe Omran)** — Trilingual (`fa` RTL, `bi`, `en` LTR) Civil Engineering Digital University (React 19 + TypeScript + Tailwind CSS v4 + Vite + Three.js + KaTeX).
- **Architecture Reference:** [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`docs/architecture/ARCHITECTURE.md`](./docs/architecture/ARCHITECTURE.md).
- **Live Coordination Board:** [`docs/MULTI_AGENT_SYNC.md`](./docs/MULTI_AGENT_SYNC.md).

---

## 2. Non-Negotiable Automated Guards (Must Pass Before Pushing)

Every commit is guarded by `npm run test:unit`, `npm run lint` (`tsc --noEmit`), and `npm run build`. These specific invariants will fail CI if violated:

1. **Layer Boundaries & Zero Circular Dependencies (`src/contracts/architecture_boundaries.test.ts`):**
   - `src/contracts/` → only imports `src/contracts/`.
   - `src/platform/` → only imports `src/contracts/`, `src/platform/`.
   - `src/data/` → pure data only; never imports `src/lib/`, `src/components/`, or `src/app/`.
   - `src/lib/` → pure DOM-free logic; never imports `src/components/` or `src/app/`.
   - `src/components/` → **never imports from `src/app/`** (use `src/platform/loading/lazy_import.ts` for `lazyWithRetry`/`retryDynamicImport`, not `src/app/lazy_views.tsx`).
   - Do not create `src/utils/`.

2. **Three.js / WebGL Unified Lifecycle (`src/platform/webgl/webgl_lifecycle.test.ts`):**
   Every module creating `new THREE.WebGLRenderer(...)` or `new T.WebGLRenderer(...)` **MUST** include all three:
   - `touchAction = 'none'` on the canvas (or call `configureInteractiveWebGLCanvas(renderer.domElement)` from `src/platform/webgl/webgl_lifecycle.ts`).
   - Container `ResizeObserver` (or call `attachViewportResizeObserver(...)` from `src/platform/webgl/webgl_lifecycle.ts`).
   - `renderer.renderLists.dispose()` on teardown (or call `disposeWebGLRenderer(renderer)` from `src/platform/webgl/webgl_lifecycle.ts`).
   - Also initialize continuous auto-play using `!prefersReducedMotion()` (`src/platform/webgl/motion_preferences.ts`), guard software WebGL (`detectSoftwareWebGL()`), and wrap standalone 3D modals/viewers in `<ErrorBoundary>`.

3. **Canonical Platform Stats Parity (`src/data/home_catalog_lite.test.ts`):**
   If you add/remove Soil Lab 3D stations, Steel 3D connections, faculties, chapters, or SI calculators, keep these synchronized:
   - `src/data/home_catalog_lite.ts` (`HOME_STATS`, `HOME_CALCULATORS_COUNT`, `HOME_SOIL_3D_STATIONS_COUNT`, `HOME_STEEL_3D_CONNECTIONS_COUNT`)
   - `index.html` (`og:description` & `twitter:description`)
   - `public/llms.txt` & `public/openapi.json`

4. **Image, Font & CSS Guards (`assets_and_images.test.ts`, `css_and_motion.test.ts`):**
   - Raster images in `public/images/` and `src/assets/images/` must be valid `.webp` (or `.avif`); never commit `.jpg`/`.jpeg`. If you add new `.webp` images to `public/images/` or `src/assets/images/`, update the expected count in `src/platform/media/assets_and_images.test.ts`.
   - Follow [university typography](docs/TYPOGRAPHY.md) for Persian and English text. Shared sizes and prose alignment live in `src/platform/design/typography.css`.
   - Use the self-hosted university fonts in `public/fonts/` and the default Vazirmatn typography. Do **not** add external `fonts.googleapis.com` links to `index.html` (enforced by `src/platform/seo/seo_crawler_readiness.test.ts`).
   - Never use Tailwind wildcard `transition-all` in `src/` (specify explicit properties like `transition-colors`, `transition-transform`, `transition-opacity`).

5. **Routing and deep links**
   - Use the History API routes in [the router](src/lib/routing/hash_route.ts). Preserve legacy hash parsing. A lesson URL looks like `/faculty/fac01?lesson=f1_moments`. For in-page controls, move focus and scroll without replacing the active lesson route.

---

## 3. Parallel Work Lanes (Avoid Merge Conflicts)

- **3D Labs, Animations & Mascot Lane** (e.g., Soil Mechanics 3D Lab, Steel Connections 3D Lab, new Three.js modules, Omran-C illustrations):
  - Own: `src/components/soil-lab/**`, `src/lib/soil_lab/**`, `src/lib/steel_connections_3d/**`, `src/components/steel/SteelConnections3DLab.tsx`, `public/images/omran-c/**`, and any new self-contained `src/components/<new-lab>/` + `src/lib/<new-lab>/` directories.
- **Core Platform, Shell, Home UX, SEO & Solver Verification Lane**:
  - Own: `src/App.tsx`, `src/main.tsx`, `src/platform/**`, `src/components/home/UniversityHomeView.tsx`, `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, `src/data/home_catalog_lite.ts`.
- **Shared Integration Points** (keep edits minimal & document in `docs/MULTI_AGENT_SYNC.md`):
  - `src/components/geotech/GeotechCoreHub.tsx`, `src/components/steel/SteelCoreHub.tsx`, `src/components/faculty/FacultiesPortalView.tsx`, `src/platform/media/assets_and_images.test.ts`.

---

## 4. Verification Commands

```bash
npm run lint          # tsc --noEmit
npm run test:unit     # All src/**/*.test.ts suites (architecture, WebGL, SEO, catalog parity, solvers)
npm run build         # Production Vite bundle
```

The [CI verification job](.github/workflows/ci.yml) runs `npm run check` and `npm run build`. The combined check covers TypeScript, unit and backend tests, calculators, content, SSR views and schema validation. See [Contributing](CONTRIBUTING.md) for the individual commands.
