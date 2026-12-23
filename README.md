<div align="center">

<img src="public/images/university_crest.webp" alt="Daneshgahe Omran — Civil Engineering Digital University Crest" width="104" height="104" />

# دانشگاه عمران · Daneshgahe Omran

### Civil Engineering Digital University, Interactive 3D Labs & Engineering Simulation Platform

**Trilingual (`FA / FA+EN / EN`) · 13 Academic Faculties · 341 Curriculum Topics · 28 SI Solvers & Virtual Labs · Three.js 3D Studios · Formula Intelligence · Optional PostgreSQL Study Desk**

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions%20(Node%2022)-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![License: GPL v2](https://img.shields.io/badge/License-GPL--2.0--only-blue.svg)](./LICENSE)
![Version](https://img.shields.io/badge/version-4.1.0-0ea5e9)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict%200%20Errors-3178c6?logo=typescript&logoColor=white)
![Unit Tests](https://img.shields.io/badge/unit%20tests-542%20passed-10b981)
![Backend](https://img.shields.io/badge/backend%20tests-15%20passed-059669)
![SSR Views](https://img.shields.io/badge/SSR%20views-841%20passed-16a34a)

[Overview](#overview) · [13 Faculties](#13-academic-faculties) · [Key Systems](#flagship-engineering-systems) · [Architecture](#repository-architecture) · [Quick Start](#quick-start) · [Verification](#testing--verification) · [Contributing](./CONTRIBUTING.md) · [License](#license)

</div>

---

## Overview

**Daneshgahe Omran (دانشگاه عمران)** is an open-source, browser-native digital university and computational laboratory for undergraduate and graduate **Civil Engineering**. It pairs full **Persian (RTL)**, **English (LTR)**, and **Academic Bilingual (`FA+EN`)** reading modes with calibrated **Light / Sepia / Dark** palettes, self-hosted **Vazirmatn** typography, and **KaTeX** math typesetting.

Every computational engine—from 2D $P\text{-}\Delta$ Frame Finite Element Analysis and Hazen–Williams / Open-Channel Hydraulics to Structural Dynamics (Chopra 4e), AISC 360-22 Steel Connections 3D CAD, ACI 318 Concrete Design, and an interactive Formula Explorer—is written as **pure, DOM-independent TypeScript** under `src/lib/` and backed by automated regression, dimensional, SSR, and architecture-boundary checks.

> The core learning platform runs **100% client-side in Guest Mode** with zero API keys or databases required. An optional, independent **Express + PostgreSQL 16 Study Desk backend** (`backend/`) adds accounts, Persian-normalized personal library sync, and consent-gated legacy backup migration.

---

## Flagship Engineering Systems

- **Interactive Formula Intelligence (`src/components/formula_intelligence/`, `src/lib/formula_intelligence/`):**
  Click any KaTeX equation across all 13 faculties to inspect its faculty-scoped symbol meanings, units, physical speech, and SI dimensions—complete with an inline unit converter (141 scales across 29 quantity groups), bracketed inverse bisection solver, arithmetic trace evaluator, numerical calculus/linear-algebra tools (2–6 order systems), and course glossary. Audited across **35,417 static faculty/TeX pairs** with **17 independent reference exercises** ([`docs/FORMULA_VALIDATION.md`](./docs/FORMULA_VALIDATION.md)).
- **8-Station 3D Soil Mechanics Laboratory (`src/components/soil-lab/`):**
  Interactive Three.js geotechnical lab rigs (sieve analysis, Proctor compaction, oven/index tests, oedometer consolidation, and shear strength stations) with unified WebGL lifecycle management, touch controls, reduced-motion defaults, and live readings.
- **19 Interactive 3D Steel Connections (`src/lib/steel_connections_3d/`):**
  Procedural Three.js AISC steel connection assemblies with staggered CAD explosion kinematics, capability detection, and software-WebGL throttling.
- **23 Chopra 4e Persian Audio Podcasts (`src/lib/chopra/`):**
  Full Liquid Glass waveform podcast player across Chapters 1–23 of *Dynamics of Structures* (4th Ed.) streamed from [`mehvarrah/daneshkade-omran-media`](https://github.com/mehvarrah/daneshkade-omran-media) via **jsDelivr CDN** with automatic **GitHub Raw** fallback, local offline fallbacks for Chapters 1–8, playback speed/volume controls, and clickable Chopra 4e section guides. *(Note: Chapters 9–23 section jump markers use proportionally estimated `~mm:ss` timestamps until transcribed timestamps are supplied.)*
- **2D Frame & Truss FEM Analyzer (`src/lib/structural/frame2d_engine.ts`):**
  Direct stiffness solver supporting 6-DOF Euler–Bernoulli beam-columns, end-moment releases with static condensation, rotated elastic springs, prescribed settlements, thermal loads, iterative $P\text{-}\Delta / P\text{-}\delta$ analysis with $LDL^T$ positive-definiteness buckling checks, and XSS-safe calculation reports.
- **Civil Engineering Fluid Mechanics (`CE-801` · `src/data/fluids_course/`):**
  14-chapter SI curriculum featuring 3 study tracks, 15 virtual lab protocols with explicitly labeled synthetic educational datasets, 12 live simulations inside `FluidMechanicsStudio`, 20 auto-graded SI problems (supporting Persian/English digits), and 3 exams ([`docs/FLUID_MECHANICS_COURSE_ARCHITECTURE.md`](./docs/FLUID_MECHANICS_COURSE_ARCHITECTURE.md)).
- **Optional PostgreSQL 16 Study Desk Backend (`backend/`, `docker-compose.yml`):**
  Independent Express + PostgreSQL 16 API (`AUTH_ENABLED=true`) with Argon2id password hashing, `HttpOnly; SameSite=Lax` sessions, CSRF/Origin guards, swappable SMTP (Mailpit in local Docker), Persian-normalized bookmark/note search with optimistic conflict-copy preservation, and a consent-gated Migration Wizard for importing guest `localStorage` or JSON v1 backups ([`docs/backend/STATUS.md`](./docs/backend/STATUS.md)).
- **Adaptive Liquid Glass UI, SEO & Agentic Browsing:**
  Hardware-gated WebGL2 glass controls with CSS fallbacks, WCAG 2.2 AAA Reader Mode, clean History API routing (with `#hash` backward compatibility), Schema.org JSON-LD, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, `public/.well-known/ard.json`, and `public/openapi.json`.

---

## 13 Academic Faculties

> Canonical totals are strictly enforced by `src/data/home_catalog_lite.test.ts` (**13 faculties · 341 curriculum subtopics: 325 active + 16 shared tool subtopics · 164 Mechanics modules · 28 SI calculators**).

| Code | Faculty (`FA / EN`) | Lessons | Core Curriculum, Solvers & Virtual Labs |
|---|---|---:|---|
| `CE-000` | **ریاضیات و محاسبات مهندسی عمران**<br>Math & Computational Civil Eng. | 58 | Calculus I/II, Linear Algebra, ODEs, Fourier/Laplace/PDE, Numerical Methods, Probability, Optimization & Scientific Computing |
| `CE-100` | **استاتیک و مقاومت مصالح**<br>Statics & Mechanics of Materials | 21 | Statics Lab, 16-chapter MecMovies 4.1 core (**164 modules**), **48 standard beams**, Stress–Strain, Mohr's Circle, Torsion & Buckling |
| `CE-200` | **تحلیل سازه**<br>Structural Analysis | 22 | Determinate & indeterminate structures, **2D Frame & Truss FEM** ($P\text{-}\Delta$, springs, thermal), Energy/Virtual Work & Influence Lines |
| `CE-300` | **مکانیک خاک و مهندسی پی**<br>Soil Mechanics & Foundation Eng. | 25 | `GeotechCoreHub`, **8-station 3D Soil Lab**, USCS/Phase Relations, Seepage, Consolidation, Shear Strength, Walls & Foundations |
| `CE-400` | **راهسازی و مهندسی حمل‌ونقل**<br>Highway & Transportation Eng. | 33 | `HighwayCoreHub` & 12-mode Lab: Curves, Sight Distance, AASHTO 93 Pavement, Marshall Mix, Traffic Flow, 4-Step Model & Safety |
| `CE-500` | **مهندسی بتن و بتن‌آرمه**<br>Concrete Tech. & Reinforced Concrete | 36 | Track A: Concrete Tech & ACI 211 Mix Design · Track B: ACI 318 Flexure, Shear/Torsion, $P\text{-}M$ Columns, Slabs, Prestress & Retrofit |
| `CE-600` | **مهندسی فولاد**<br>Structural Steel Design | 22 | `SteelCoreHub`, AISC 360-22 Members & Connections, W-Shape Catalog, Braced/Moment Frames & **19 3D Steel Connections** |
| `CE-700` | **مهندسی زلزله و دینامیک سازه**<br>Earthquake Eng. & Structural Dynamics | 46 | **Chopra 4e Studios & 23 Persian Audio Podcasts**, SDOF/MDOF Modal & SRSS, Newmark-$\beta$, Spectra, Base Isolation & Dampers |
| `CE-800` | **مهندسی آب و محیط‌زیست**<br>Water Resources & Environmental Eng. | 16 | `WaterCoreHub`, **CE-801 Fluid Mechanics** (14 ch., 15 labs, 12 sims), Pipe/Hardy-Cross, Open Channels, Hydrology & Streeter–Phelps |
| `CE-900` | **نقشه‌برداری و ژئوماتیک**<br>Surveying & Geomatics | 10 | Leveling, Closed Traverse, Route & Construction Stakeout, GNSS, Photogrammetry, GIS & Earthwork Volumes |
| `CE-950` | **مدیریت ساخت و اجرا**<br>Construction Management | 34 | CPM/PERT Scheduling, Earned Value (`CPI/SPI/EAC`), Quantity Takeoff, Billing, Site Safety, QA/QC & BIM |
| `CE-990` | **سازه‌های خاص**<br>Special Structures | 9 | Bridges (HL-93), Tunnels & Underground Structures, Tall Buildings, Industrial, Offshore & Coastal Structures |
| `ENG-000` | **زبان انگلیسی عمومی و تخصصی عمران**<br>General & Civil Engineering English | 9 | CEFR Pre-A1 to C2, 7-domain Civil ESP, IPA Glossary, SM-2 Spaced Repetition & Iranian M.Sc. (Code 1264) Prep |

---

## Repository Architecture

Daneshgahe Omran uses a **Hybrid Layered + Domain/Faculty-Oriented Architecture** enforced automatically by `src/contracts/architecture_boundaries.test.ts` (zero circular dependencies, strict unidirectional imports, no `src/utils/`).

```text
.
├── .github/workflows/ci.yml        # GitHub Actions CI (Node 22 + PostgreSQL 16 integration job)
├── AGENTS.md                       # Multi-agent lane rules & automated CI guard checklist
├── CONTRIBUTING.md                 # Architecture & PR contribution guide
├── LICENSE                         # GNU General Public License v2.0 (GPL-2.0-only) notice
├── docker-compose.yml              # Optional local PostgreSQL 16 LTS + Mailpit stack
├── backend/                        # Optional Study Desk API (strictly outside src/)
│   ├── config/ db/ http/ infra/    # Env config, SQL migrations, Express v1 router, SMTP adapter
│   └── modules/                    # auth, profile, learning, library & imports + phase tests
├── infra/                          # PostgreSQL init roles, Caddyfile & systemd service examples
├── docs/
│   ├── ATTRIBUTION_AND_LICENSES.md # Third-party software, font, asset & textbook attributions
│   ├── FORMULA_VALIDATION.md       # 35,417-entry Formula Explorer audit & 17 benchmarks
│   ├── FLUID_MECHANICS_COURSE_ARCHITECTURE.md
│   ├── MULTI_AGENT_SYNC.md         # Live lane ownership & engineering handoff log
│   ├── architecture/               # ARCHITECTURE.md, ADR-0001, ADR-0002
│   └── backend/                    # ARCHITECTURE.md, ROADMAP.md, DEPLOYMENT.md, STATUS.md
├── public/
│   ├── .well-known/ard.json        # Agentic resource discovery manifest
│   ├── assets/aistudio/            # Local offline audio fallbacks (Chopra Ch. 1–8) & docs
│   ├── fonts/                      # Self-hosted Vazirmatn-Variable.woff2 (OFL-1.1)
│   ├── images/                     # WebP university crest, campus, lessons & Omran-C assets
│   ├── _headers                    # Static security & immutable cache headers
│   ├── llms.txt · openapi.json     # AI crawler & OpenAPI 3.1 manifests
│   └── robots.txt · sitemap.xml    # RFC 9309 crawler rules & clean-URL sitemap
├── scripts/
│   ├── run_unit_tests.mjs          # Auto-discovers all src/**/*.test.ts suites
│   ├── verify_calculators.ts       # Solvers, stress-strain, Frame2D & Timoshenko P-Δ
│   ├── verify_all_16_chapters.ts   # 164 MecMovies modules, 34 solved problems & 22 exams
│   ├── verify_formula_coverage.ts  # Formula Explorer static audit & arithmetic review queue
│   ├── verify_ui_render.tsx        # React SSR verification across all 13 faculties
│   ├── verify_schema_links.ts      # Bilingual schema, strict KaTeX, assets & CE-801 gates
│   └── verify_browser_e2e.mjs      # Headless Chromium E2E checks
├── server.ts                       # Express 4 entry (Vite dev middleware, static prod, /api)
└── src/
    ├── App.tsx · main.tsx          # SPA router, state orchestration & Suspense host
    ├── app/                        # Shell, lazy views, AppHeader, MobileNavDock & views
    ├── contracts/                  # Leaf-only shared types & architecture boundary guards
    ├── platform/                   # Media CDN resolver, WebGL lifecycle, storage, bilingual, SEO
    ├── data/                       # Pure catalogs, faculties/fac01..13/, fluids_course/, graph
    ├── lib/                        # Pure DOM-free engines: mechanics, structural, concrete, steel,
    │                               # steel_connections_3d, chopra, fluids, construction, math,
    │                               # english, civil_calculators, formula_intelligence
    └── components/                 # React UI, soil-lab/, formula_intelligence/, dashboard/,
                                    # account/, university-glass/, ChopraCh01AudioPlayer.tsx
```

### Server Endpoints (`server.ts` & `backend/`)

| Endpoint | Description |
|---|---|
| `GET /healthz` · `GET /readyz` | Service health & readiness probes (`src/data/mecmovies.json`) |
| `GET /api/chapters` | Cached chapter catalog (`Cache-Control: public, max-age=300`) |
| `GET /api/v1/health` · `/ready` | Backend API & database connectivity probes |
| `/api/v1/auth/*` · `/api/v1/me*` | Optional Argon2id authentication, sessions & profile (`AUTH_ENABLED=true`) |
| `/api/v1/learning/*` · `/dashboard/summary` | Lesson progress synchronization & Study Desk metrics |
| `/api/v1/library/*` · `/api/v1/imports/*` | Persian-normalized bookmarks/notes, conflict copies & backup Migration Wizard |

---

## Quick Start

### Prerequisites
- **Node.js** `>= 20.0.0` (Node **22 LTS** recommended)
- **npm** `>= 10`
- *(Optional)* **Docker** for the PostgreSQL 16 + Mailpit Study Desk backend

### 1. Guest / Offline Mode (Default)
```bash
git clone https://github.com/mehvarrah/Daneshgahe-Omran.git
cd Daneshgahe-Omran
npm install
npm run dev
```
Open **`http://localhost:3000`**. No API keys or database are needed.

### 2. Optional Full-Stack Study Desk Mode (PostgreSQL 16 + Mailpit)
```bash
cp .env.example .env
# Set AUTH_ENABLED="true", DATABASE_URL, and DATABASE_MIGRATOR_URL in .env
docker compose up -d
npm run backend:migrate
npm run dev
```
See [`docs/backend/DEPLOYMENT.md`](./docs/backend/DEPLOYMENT.md) and [`docs/backend/STATUS.md`](./docs/backend/STATUS.md) for deployment details (Caddy, systemd, least-privilege DB roles).

### 3. Production Build & Serve
```bash
npm run build
NODE_ENV=production npm start
```

### 4. Optional External Media CDN (`.env.example`)
Public podcasts default to [`mehvarrah/daneshkade-omran-media`](https://github.com/mehvarrah/daneshkade-omran-media) via jsDelivr + GitHub Raw. Override only when hosting media on your own domain/bucket (see [`ADR-0002`](./docs/architecture/ADR-0002-external-media-cdn-strategy.md)):
```env
VITE_MEDIA_BASE_URL="https://cdn.jsdelivr.net/gh/mehvarrah/daneshkade-omran-media@main"
VITE_MEDIA_FALLBACK_BASE_URL="https://raw.githubusercontent.com/mehvarrah/daneshkade-omran-media/main"
```

---

## Testing & Verification

Run the complete CI gate locally before opening a pull request:

```bash
npm run check && npm run build
```

| Command | Scope | Status |
|---|---|---|
| `npm run typecheck` | Strict TypeScript check (`tsc --noEmit`) | `0 errors` |
| `npm run test:unit` | Auto-discovered `src/**/*.test.ts` suites (architecture, WebGL, SEO, bilingual, catalog parity, Chopra, Formula Intelligence, solvers) | `542+ passing` |
| `npm run test:backend` | Backend API Phase 2–5 HTTP, auth, library & import rollback tests | `15 passing` |
| `npm run test:backend:pg` | Real PostgreSQL 16 integration suite (requires Docker / CI PG service) | `CI / Docker` |
| `npm run test:calculators` | 28 engineering solvers, `Frame2D` $P\text{-}\Delta$, Timoshenko buckling & capstones | `990 passing` |
| `npm run test:content` | 16 MecMovies chapters, 164 modules, 34 solved problems & 22 exams | `3,313 passing` |
| `npm run test:ui` | React SSR render verification across all 13 faculties | `841 passing` |
| `npm run test:schema` | Bilingual completeness, strict KaTeX (`trust: false`), local assets & CE-801 gates | `3,560 passing` |
| `npm run test:e2e` | Headless Chromium CDP end-to-end verification | Optional |

To reproduce the Formula Explorer static audit across all 13 faculties:
```bash
FACULTY=1 npx tsx --import ./scripts/node_asset_loader.mjs scripts/verify_formula_coverage.ts
```

---

## Tech Stack

`React 19` · `TypeScript` · `Vite 8` · `Tailwind CSS 4` · `Three.js` · `KaTeX` · `Motion` · `Lucide React` · `Express 4` · `PostgreSQL 16` · `Argon2` · `Zod` · `Nodemailer`

---

## Engineering Disclaimer

All equations, solvers, virtual laboratory datasets, and simulations in **Daneshgahe Omran** are developed strictly for **academic instruction, conceptual understanding, and numerical verification**. Synthetic lab tables are explicitly labeled (`داده آموزشی فرضی` / `Synthetic Educational Data`). This software must **never** replace licensed structural, geotechnical, hydraulic, or transportation engineering design or full compliance with governing codes (**ACI 318 · AISC 360 · AASHTO · Eurocode · Iranian National Building Code / Standard 2800**).

---

## License

This project is licensed under the **GNU General Public License v2.0 (`GPL-2.0-only`)**. See [`LICENSE`](./LICENSE) for licensing details and official FSF text instructions.

Third-party libraries, self-hosted fonts (`Vazirmatn` under `OFL-1.1`), vendored components (`bilalgursen/liquid-glass` under `MIT`), and academic references retain their respective upstream licenses—see [`docs/ATTRIBUTION_AND_LICENSES.md`](./docs/ATTRIBUTION_AND_LICENSES.md).

---

<div align="center">

Maintained by **Morteza Abdi (مرتضی عبدی)** · [morteza.abdi@gmail.com](mailto:morteza.abdi@gmail.com)

[Live Website](https://daneshgaheomran.ai.studio/) · [GitHub Repository](https://github.com/mehvarrah/Daneshgahe-Omran) · [Media Repository](https://github.com/mehvarrah/daneshkade-omran-media)

</div>
