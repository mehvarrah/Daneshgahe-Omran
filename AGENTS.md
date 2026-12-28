# AGENTS.md — Repository Guide for Coding Agents

> **Active Parallel Development Notice:** Multiple coding agents work on this repository concurrently (e.g., platform/roadmap engineering alongside 3D animations & interactive labs). **Always read [`docs/MULTI_AGENT_SYNC.md`](./docs/MULTI_AGENT_SYNC.md) before starting work** to check active lanes, locked contracts, and the latest handoff log, and append a brief handoff entry there when finishing a milestone.

---

## 1. Quick Orientation

- For `/journey` work, follow the shared [Omran Journey skill](.agents/skills/omran-journey/SKILL.md) and its phase handoff checklist.

- **Project:** **دانشگاه عمران (Daneshgahe Omran)** — Trilingual (`fa` RTL, `bi`, `en` LTR) Civil Engineering Digital University (React 19 + TypeScript + Tailwind CSS v4 + Vite + Three.js + KaTeX).
- **Architecture Reference:** [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`docs/architecture/ARCHITECTURE.md`](./docs/architecture/ARCHITECTURE.md).
- **Live Coordination Board:** [`docs/MULTI_AGENT_SYNC.md`](./docs/MULTI_AGENT_SYNC.md).

---

## 2. Non-Negotiable Automated Guards (Must Pass Before Pushing)

Every commit is guarded by `npm run test:unit` (331+ tests), `npm run lint` (`tsc --noEmit`), and `npm run build`. These specific invariants will fail CI if violated:

1. **Layer Boundaries & Zero Circular Dependencies (`src/contracts/architecture_boundaries.test.ts`):**
   - `src/contracts/` → only imports `src/contracts/`.
   - `src/platform/` → only imports `src/contracts/`, `src/platform/`.
   - `src/data/` → pure data only; never imports `src/lib/`, `src/components/`, or `src/app/`.
   - `src/lib/` → pure DOM-free logic; never imports `src/components/` or `src/app/`.
   - `src/components/` → **never imports from `src/app/`** (use `src/platform/lazy_import.ts` for `lazyWithRetry`/`retryDynamicImport`, not `src/app/lazy_views.tsx`).
   - Do not create `src/utils/`.

2. **Three.js / WebGL Unified Lifecycle (`src/platform/webgl_lifecycle.test.ts`):**
   Every module creating `new THREE.WebGLRenderer(...)` or `new T.WebGLRenderer(...)` **MUST** include all three:
   - `touchAction = 'none'` on the canvas (or call `configureInteractiveWebGLCanvas(renderer.domElement)` from `src/platform/webgl_lifecycle.ts`).
   - Container `ResizeObserver` (or call `attachViewportResizeObserver(...)` from `src/platform/webgl_lifecycle.ts`).
   - `renderer.renderLists.dispose()` on teardown (or call `disposeWebGLRenderer(renderer)` from `src/platform/webgl_lifecycle.ts`).
   - Also initialize continuous auto-play using `!prefersReducedMotion()` (`src/platform/motion_preferences.ts`), guard software WebGL (`detectSoftwareWebGL()`), and wrap standalone 3D modals/viewers in `<ErrorBoundary>`.

3. **Canonical Platform Stats Parity (`src/data/home_catalog_lite.test.ts`):**
   If you add/remove Soil Lab 3D stations, Steel 3D connections, faculties, chapters, or SI calculators, keep these synchronized:
   - `src/data/home_catalog_lite.ts` (`HOME_STATS`, `HOME_CALCULATORS_COUNT`, `HOME_SOIL_3D_STATIONS_COUNT`, `HOME_STEEL_3D_CONNECTIONS_COUNT`)
   - `index.html` (`og:description` & `twitter:description`)
   - `public/llms.txt` & `public/openapi.json`

4. **Image, Font & CSS Guards (`assets_and_images.test.ts`, `css_and_motion.test.ts`):**
   - Raster images in `public/images/` and `src/assets/images/` must be valid `.webp` (or `.avif`); never commit `.jpg`/`.jpeg`. If you add new `.webp` images to `public/images/` or `src/assets/images/`, update the expected count in `src/platform/assets_and_images.test.ts`.
   - Follow [university typography](docs/TYPOGRAPHY.md) for Persian and English text. Shared sizes and prose alignment live in `src/platform/design/typography.css`.
   - `public/fonts/` currently ships only self-hosted `Vazirmatn-Variable.woff2`. Do **not** add external `fonts.googleapis.com` links to `index.html` (enforced by `src/platform/seo_crawler_readiness.test.ts`).
   - Never use Tailwind wildcard `transition-all` in `src/` (specify explicit properties like `transition-colors`, `transition-transform`, `transition-opacity`).

5. **Hash Routing Safety:**
   - The SPA routes via `window.location.hash` (`src/lib/hash_route.ts`). Never add raw `<a href="#some-id">` anchors without `e.preventDefault()` if they are meant for in-page focus/scroll rather than route navigation.

---

## 3. Parallel Work Lanes (Avoid Merge Conflicts)

- **3D Labs, Animations & Mascot Lane** (e.g., Soil Mechanics 3D Lab, Steel Connections 3D Lab, new Three.js modules, Omran-C illustrations):
  - Own: `src/components/soil-lab/**`, `src/lib/soil_lab/**`, `src/lib/steel_connections_3d/**`, `src/components/SteelConnections3DLab.tsx`, `public/images/omran-c/**`, and any new self-contained `src/components/<new-lab>/` + `src/lib/<new-lab>/` directories.
- **Core Platform, Shell, Home UX, SEO & Solver Verification Lane**:
  - Own: `src/App.tsx`, `src/main.tsx`, `src/platform/**`, `src/components/UniversityHomeView.tsx`, `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, `src/data/home_catalog_lite.ts`.
- **Shared Integration Points** (keep edits minimal & document in `docs/MULTI_AGENT_SYNC.md`):
  - `src/components/GeotechCoreHub.tsx`, `src/components/SteelCoreHub.tsx`, `src/components/FacultiesPortalView.tsx`, `src/platform/assets_and_images.test.ts`.

---

## 4. Verification Commands

```bash
npm run lint          # tsc --noEmit
npm run test:unit     # All src/**/*.test.ts suites (architecture, WebGL, SEO, catalog parity, solvers)
npm run build         # Production Vite bundle
```
