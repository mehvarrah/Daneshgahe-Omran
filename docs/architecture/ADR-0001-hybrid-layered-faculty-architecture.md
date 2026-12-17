# ADR-0001: Hybrid Layered + Faculty-Oriented Repository Architecture

- **Status:** Accepted & Implemented
- **Date:** 2026-12-17
- **Scope:** Full `src/` repository layout, dependency boundaries, and CI verification

---

## Context

Daneshkade Omran grew rapidly into a comprehensive Civil Engineering platform spanning **13 academic faculties**, **28+ computational solvers**, **Three.js 3D labs**, and **164 MecMovies modules**. Before standardization, the repository exhibited common scaling bottlenecks:

1. **Flat folder congestion:** Over 115 files sat flat inside `src/data/` and over 100 files sat flat inside `src/lib/`, mixing cross-cutting runtime utilities, shared catalogs, and faculty-specific modules.
2. **God-file shell:** `src/App.tsx` had grown to nearly 2,900 lines combining routing, lazy boundaries, header/mobile navigation, and multiple full-screen studio views.
3. **Circular and inverted dependencies:** Shared types lived inside `src/components/`, forcing `src/lib/` and `src/data/` modules to import from UI components and introducing 3 dependency cycles.
4. **Orphan directory drift:** A single-file `src/utils/` folder existed alongside `src/lib/`, creating ambiguity over where new pure logic belonged.

We evaluated three architectural options:
- **Option A — Keep flat folders and rely on naming prefixes:** Low immediate cost, but cognitive load and accidental cross-layer imports worsen with every new chapter and faculty.
- **Option B — Full multi-package monorepo (Nx/Turborepo) or micro-frontends:** Unnecessary build/deployment complexity for a single-team Vite SPA deployed on AI Studio and static/Express hosts.
- **Option C — Hybrid Layered + Domain/Faculty-Oriented Architecture (Selected):** Keep a single fast Vite SPA, separate horizontal architectural layers (`contracts`, `platform`, `data`, `lib`, `components`, `app`), and group faculty content (`src/data/faculties/fac01..fac13/`) and engines (`src/lib/<domain>/`) vertically inside their layers.

---

## Decision

We adopt **Option C (Hybrid Layered + Domain/Faculty-Oriented Architecture)** with six explicit layers and automated enforcement:

1. **`src/contracts/`** holds leaf-only shared TypeScript types and contracts.
2. **`src/platform/`** holds cross-cutting browser, storage, cache, WebGL, motion, image, and media CDN policies.
3. **`src/data/`** holds shared catalogs at root, per-faculty content under `src/data/faculties/fac01..fac13/`, and `src/data/fluids_course/`.
4. **`src/lib/`** holds app-wide core services at root and 12 discipline-specific domain folders (`mechanics`, `structural`, `concrete`, `steel`, `steel_connections_3d`, `chopra`, `fluids`, `construction`, `math`, `english`, `civil_calculators`, `formula_intelligence`).
5. **`src/components/`** holds modular React UI, SVG diagrams, KaTeX renderers, and 3D views without importing from `src/app/`.
6. **`src/app/`** holds extracted shell views, navigation chrome, and lazy view factories so `src/App.tsx` remains focused on top-level state and routing.
7. **`src/utils/`** is permanently retired.
8. **`src/contracts/architecture_boundaries.test.ts`** enforces zero cycles, strict layer directions, and folder placement on every `npm run check` and CI run.

---

## Consequences

### Positive
- **Zero circular dependencies** across the entire codebase, verified automatically in CI.
- **Pure computational testability:** Every solver in `src/lib/` runs directly under `node:test` + `tsx` without browser mocks or DOM overhead.
- **Predictable onboarding:** Contributors immediately know where a new faculty lesson, solver, runtime policy, or shared type belongs.
- **Preserved bundle splitting:** Vite `manualChunks` in `vite.config.ts` and dynamic loaders in `src/lib/faculty_lessons_loader.ts` split per-faculty datasets into parallel chunks cleanly.

### Trade-offs
- Imports from moved files use slightly deeper relative paths (or the `@/*` alias mapped to `./src/*`).
- Adding a new faculty or domain engine requires following the folder convention enforced by `architecture_boundaries.test.ts`.
