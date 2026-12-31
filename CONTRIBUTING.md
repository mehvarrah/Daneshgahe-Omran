# Contributing to Daneshgahe Omran (دانشگاه عمران)

Thank you for contributing to **Daneshgahe Omran**. This guide summarizes where new code and content belong, our architectural boundaries, and the verification commands required before merging any change.

See the [university principles in Persian](docs/UNIVERSITY_PRINCIPLES.md) for the learning design, scientific review and acceptance criteria. The [general university skill](.agents/skills/omran-university/SKILL.md) maps those principles to code and verification tasks.

---

## 1. Where Should New Files Go?

For faculty work, start with the [14-faculty index](src/data/faculties/AGENTS.md) and the linked guide for the course. Follow the same guidance for its labs, solvers and UI. Resolve the catalog entry and [lesson loader](src/lib/faculty/faculty_lessons_loader.ts) before choosing a data file. [English](src/data/faculties/fac13/AGENTS.md) uses a dedicated hub and [basic sciences](src/data/faculties/fac14/AGENTS.md) draws from three source folders.

Full map: [`docs/REPOSITORY_STRUCTURE.md`](./docs/REPOSITORY_STRUCTURE.md) and [`src/components/README.md`](./src/components/README.md). No folder is a dumping ground: every file lives in its topic folder.

Follow the **Hybrid Layered + Domain/Faculty-Oriented Architecture** (detailed in [`docs/architecture/ARCHITECTURE.md`](./docs/architecture/ARCHITECTURE.md)):

| What You Are Adding | Destination | Rule / Note |
|---|---|---|
| Shared TypeScript interfaces or domain types used across layers | `src/contracts/` | Leaf-only: may only import other files in `src/contracts/`. |
| Browser/runtime/network/storage/WebGL/media utilities | `src/platform/` | May only import `src/contracts/` and `src/platform/`. |
| Faculty-specific lessons, syllabi, or study packs (including `chopra_*`) | `src/data/faculties/facXX/` | Never dump `facXX_*` or `chopra_*` files flat in `src/data/`. |
| CE-801 Fluid Mechanics course modules & labs | `src/data/fluids_course/` | Follow [`docs/FLUID_MECHANICS_COURSE_ARCHITECTURE.md`](./docs/FLUID_MECHANICS_COURSE_ARCHITECTURE.md). |
| Cross-faculty catalogs & shared metadata | `src/data/` | Pure data only — never import `src/components/`, `src/lib/`, or `src/app/`. |
| Pure engineering solver, physics engine, or domain test | `src/lib/<domain>/` | Place inside the matching domain folder (`mechanics`, `structural`, `concrete`, `steel`, `steel_connections_3d`, `chopra`, `fluids`, `construction`, `math`, `english`, `civil_calculators`, `formula_intelligence`). Keep 100% DOM-free. |
| App-wide core service (routing, reader, progress, dynamic loaders) | `src/lib/` | Never import `src/components/` or `src/app/`. |
| Modular React UI, SVG diagram, KaTeX, or 3D studio component | `src/components/<topic>/` | Never flat in `src/components/` root and never import from `src/app/`. See the folder map in [`src/components/README.md`](./src/components/README.md) for where each topic lives. |
| Top-level SPA route view or navigation shell | `src/app/` | Lazy-load heavy views via `src/app/lazy_views.tsx`. |

> **Do not create `src/utils/`.** Place cross-cutting runtime utilities in `src/platform/` and engineering math helpers in `src/lib/<domain>/`.

---

## 2. Adding Heavy Media & Podcasts

To keep the main code repository well under the **250 MB** AI Studio Publish limit (see [`ADR-0002`](./docs/architecture/ADR-0002-external-media-cdn-strategy.md)):

1. Upload large podcasts (`.m4a`/`.mp3`) or videos to the dedicated external media repository / CDN bucket rather than committing large binaries directly into `public/`.
2. Reference logical media paths through `resolveMediaUrls()` from `src/platform/media/media_resolver.ts`.
3. Configure `VITE_MEDIA_BASE_URL` (and optional `VITE_MEDIA_FALLBACK_BASE_URL`) in `.env` following `.env.example`.

---

## 3. Code & Content Quality Rules

- **TypeScript Strictness:** Zero `tsc --noEmit` errors. Prefer `@/` alias (`./src/*`) or clean relative imports.
- **Engineering Accuracy & Honesty:** All equations must use consistent SI (or clearly stated imperial/AISC) units. Synthetic laboratory datasets must be explicitly labeled (`داده آموزشی فرضی` / `Synthetic Educational Data`).
- **KaTeX Safety:** Keep KaTeX rendering HTML-only (`output: 'html'`) and strictly safe (`trust: false`). Every new lesson formula is validated automatically by `npm run test:schema`.
- **Unit Tests:** Colocate `*.test.ts` files next to pure logic modules using `node:test` and `node:assert/strict`. They are auto-discovered by `npm run test:unit`.
- **No Unbounded CSS Transitions:** Never use Tailwind wildcard `transition-all`; specify explicit properties (enforced by `src/platform/design/css_and_motion.test.ts`).

---

## 4. Required Verification Before Opening a PR

Run the local equivalent of the [CI verification job](.github/workflows/ci.yml).

```bash
npm run check && npm run build
```

`npm run check` runs these commands in order.

1. `npm run typecheck` checks TypeScript with the same compiler command as `npm run lint`.
2. `npm run test:unit` checks the source suites, architecture and numerical models.
3. `npm run test:backend` checks the backend.
4. `npm run test:calculators` verifies engineering solvers.
5. `npm run test:content` verifies the mechanics catalog, exercises and exams.
6. `npm run test:ui` checks server-rendered views.
7. `npm run test:schema` checks content structure, bilingual fields, math and assets.

Run `npm run build` separately for the production bundle. The PostgreSQL job has its own database setup. For an interactive lesson change, also test the affected route in the browser, including its mobile practice and review flow.
