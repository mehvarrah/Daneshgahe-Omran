# System Architecture — Daneshkade Omran (دانشگاه عمران)

This document describes the production software architecture of **Daneshkade Omran**, a browser-native Civil Engineering Digital University, Computational Laboratory, and 3D Interactive Studio built with **React 19, TypeScript, Vite 8, Tailwind CSS 4, Three.js, KaTeX, and Express 4**.

---

## 1. Architectural Pattern: Hybrid Layered + Domain/Faculty-Oriented

The codebase follows a **Hybrid Layered + Domain/Faculty-Oriented Architecture**:

- **Horizontal Layers** enforce strict, acyclic dependency flow from pure types and platform primitives up to domain engines, UI components, and the top-level SPA shell.
- **Vertical Domain / Faculty Slices** organize curriculum datasets (`src/data/faculties/fac01..fac13/`, `src/data/fluids_course/`) and computational engines (`src/lib/<domain>/`) by civil engineering discipline so contributors can scale 13 faculties independently without flat-folder sprawl.

### Layer Dependency Graph (Strict Acyclic DAG)

```text
                    ┌─────────────────────────────────────────┐
                    │       src/app/  &  src/App.tsx          │
                    │  SPA Shell, Router, Lazy Views, Nav     │
                    └────────────────────┬────────────────────┘
                                         │
                    ┌────────────────────▼────────────────────┐
                    │            src/components/              │
                    │  React UI, Labs, SVG/3D/KaTeX Renderers │
                    └──────────┬───────────────────┬──────────┘
                               │                   │
             ┌─────────────────▼────┐         ┌────▼──────────────────┐
             │      src/lib/        │         │       src/data/       │
             │ 12 Domain Engines &  │────────▶│ 13 Faculty Datasets + │
             │ Core App Services    │         │ Core Catalogs         │
             └─────────┬────────────┘         └───────────┬───────────┘
                       │                                  │
                       ├──────────────┬───────────────────┘
                       ▼              ▼
          ┌────────────────────┐ ┌──────────────────────────────┐
          │   src/platform/    │ │        src/contracts/        │
          │ Runtime, Media CDN,│ │  Leaf-Only Shared Types &    │
          │ Storage, WebGL, IO │ │  Architecture Guard Tests    │
          └─────────┬──────────┘ └──────────────▲───────────────┘
                    └───────────────────────────┘
```

---

## 2. Layer Responsibilities

| Layer | Path | Purpose | Allowed Internal Dependencies |
|---|---|---|---|
| **Contracts** | `src/contracts/` | Leaf-only TypeScript interfaces, shared domain types (`app.ts`, `calculator_modes.ts`, `chopra_sim.ts`, `english_msc.ts`, `advanced_topics.ts`), and automated architecture guard tests. | `src/contracts/` only |
| **Platform** | `src/platform/` | Cross-cutting browser, network, storage, WebGL capability/lifecycle, HTTP cache, image delivery, reduced-motion, Liquid Glass policy, KaTeX CSS optimization, and external media CDN URL resolution (`media_resolver.ts`). | `src/contracts/`, `src/platform/` |
| **Data** | `src/data/` | Pure declarative content & curriculum datasets: 17 shared/core catalogs at root, 13 faculty folders under `src/data/faculties/fac01..fac13/`, and the CE-801 Fluid Mechanics curriculum under `src/data/fluids_course/`. Zero DOM or UI imports. | `src/contracts/`, `src/platform/`, `src/data/` |
| **Domain Logic (`lib`)** | `src/lib/` | Pure, DOM-independent TypeScript solvers, physics/FEM engines, parsers, and app-wide services (hash router, dynamic faculty lesson loader, reader mode, study progress, KaTeX LaTeX engine) organized into 12 domain folders. | `src/contracts/`, `src/platform/`, `src/data/`, `src/lib/` |
| **UI Components** | `src/components/` | Modular React presentation, interactive calculators, SVG engineering diagrams, KaTeX formula rendering, Formula Intelligence popovers, Three.js 3D studios, and adaptive Liquid Glass wrappers. | Everything except `src/app/` |
| **App Shell** | `src/app/` & `src/App.tsx` | Top-level SPA composition: hash-route synchronization, lazy-loaded view boundaries (`lazy_views.tsx`), header & mobile navigation dock, and top-level view containers (`ChaptersDirectoryView`, `ChapterStudioView`, `AnimationsStudioView`, `SavedLibraryView`). | Any layer below |

---

## 3. Domain Organization Inside `src/data/` and `src/lib/`

### `src/data/` Layout
- **Root (17 shared files):** `university_faculties.ts`, `university_lessons_types.ts`, `faculty_foundations.ts`, `mecmovies.json`, `chapters_rich.ts`, `chapter_lessons_full.ts`, `calculators_catalog.ts`, `exams_bank.ts`, `solved_problems_bank.ts`, `translations_fa.ts`, etc.
- **`src/data/faculties/fac01/` .. `fac13/` (99 files):** Every `facXX_*` and `chopra_*` (Faculty 7) module lives inside its corresponding faculty folder.
- **`src/data/fluids_course/`:** Dedicated 14-chapter CE-801 Fluid Mechanics curriculum, virtual lab datasets, and assessments (documented in [`../FLUID_MECHANICS_COURSE_ARCHITECTURE.md`](../FLUID_MECHANICS_COURSE_ARCHITECTURE.md)).

### `src/lib/` Layout (12 Domain Folders + Shared Core)
- **Root (shared app-wide services):** `hash_route.ts`, `faculty_lessons_loader.ts`, `route_prefetch.ts`, `study_progress.ts`, `reader_mode_engine.ts`, `katex_latex_engine.ts`, `diagram_subvariant.ts`, `mechanics_3d_mode.ts`, `calc_input_utils.ts`.
- **`src/lib/mechanics/`** — Statics, strength of materials, stress–strain, Beam48, advanced mechanics math.
- **`src/lib/structural/`** — 2D Frame & Truss FEM (`frame2d_*`), matrix stiffness, determinate/indeterminate structures, energy methods, influence lines, stability/nonlinear, FEM mesh, dynamics.
- **`src/lib/concrete/`** — Concrete calculators, ACI 318 RC labs, advanced RC & Phase 10 engines.
- **`src/lib/steel/`** & **`src/lib/steel_connections_3d/`** — AISC 360-22 steel member/connection/seismic engines and 19 Three.js 3D steel connection CAD builders.
- **`src/lib/chopra/`** — Chopra 4e chapters 1–4 physics engines, chapter cards, seismic calculator, and media-CDN-backed audio playlist definitions.
- **`src/lib/fluids/`** — Fluid mechanics lab solvers, assessment engine, and water/environmental calculator.
- **`src/lib/construction/`** — Faculty 10 engineering solvers, CPM/EVM calculators, learning engine, and offline assistant.
- **`src/lib/math/`** — Calculus, linear algebra, ODE/Fourier, numerical methods, optimization, probability/statistics, and civil modeling.
- **`src/lib/english/`** — Placement, SRS, ESP glossary, exercise/coach/analytics/speech/MSc 1264 engines.
- **`src/lib/civil_calculators/`** — Geotechnical, highway/transportation, surveying, and special structures calculators.
- **`src/lib/formula_intelligence/`** — AST parser, dimensional analysis, symbol knowledge bases, and interactive Quick Calculator.

---

## 4. Automated Architecture Guards

Every pull request and local `npm run check` runs **`src/contracts/architecture_boundaries.test.ts`**, which enforces 5 structural invariants automatically:

1. **Zero circular dependencies** anywhere under `src/`.
2. **Strict layer dependency directions**:
   - `src/contracts/` stays leaf-only.
   - `src/platform/` never imports `app`, `components`, `data`, or `lib`.
   - `src/data/` never imports `components`, `lib`, or `app`.
   - `src/lib/` never imports `components` or `app`.
   - `src/components/` never imports `src/app/`.
3. **No catch-all `src/utils/` directory** (pure runtime utilities go in `src/platform/`; domain math goes in `src/lib/<domain>/`).
4. **No flat faculty data dumps** (`facXX_*` or `chopra_*` files must live inside `src/data/faculties/facXX/`).
5. **No flat domain engine dumps** (`chopra_*`, `steel_*`, `concrete_*`, `english_*`, `fac10_*`, `math_*`, `fluid_*`, `frame2d_*` files must live inside `src/lib/<domain>/`).

---

## 5. Performance, Code Splitting & Runtime Delivery

- **Lazy Views & Retry Protection (`src/app/lazy_views.tsx`):** Heavy portals (Faculty Hub, 3D Studio, Calculators, Assignments, Formula Intelligence, Liquid Glass) are lazily loaded behind `React.Suspense` with chunk-retry protection (`lazyWithRetry`).
- **Per-Faculty Chunk Splitting (`vite.config.ts` & `src/lib/faculty_lessons_loader.ts`):** Faculty lesson banks (`fac01`..`fac13`) are split into dedicated JS chunks and loaded on demand (including priority single-chunk hydration for large multi-phase faculties like `fac04`, `fac08`, and `fac10`).
- **External Media CDN Resolution (`src/platform/media_resolver.ts`):** Audio podcasts and heavy media resolve cleanly through `VITE_MEDIA_BASE_URL` with automatic fallback (`VITE_MEDIA_FALLBACK_BASE_URL`) and local `/assets/...` development support. See [`ADR-0002`](./ADR-0002-external-media-cdn-strategy.md).
- **Server (`server.ts`):** Express 4 hosts Vite middleware in development and serves pre-built static assets with weak ETags, Brotli/Gzip negotiation (`src/platform/http_cache_policy.ts`), `/healthz`, `/readyz`, and `/api/chapters` in production.

---

## 6. Architecture Decision Records (ADRs)

- [`ADR-0001: Hybrid Layered + Faculty-Oriented Repository Architecture`](./ADR-0001-hybrid-layered-faculty-architecture.md)
- [`ADR-0002: External Media & Podcast CDN Strategy`](./ADR-0002-external-media-cdn-strategy.md)
- [`CE-801 Civil Engineering Fluid Mechanics Course Architecture`](../FLUID_MECHANICS_COURSE_ARCHITECTURE.md)
